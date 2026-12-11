-- Legacy schema used to reproduce a fresh install and test the ledger upgrade.
create type public.currency_enum as enum ('TRY', 'USD', 'EUR');
create type public.split_type_enum as enum ('equal', 'custom', 'percentage');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text unique,
  username text unique check (char_length(username) >= 3),
  full_name text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique default upper(left(replace(gen_random_uuid()::text, '-', ''), 8)),
  created_at timestamptz not null default now()
);

create table public.memberships (
  id text primary key default gen_random_uuid(),
  group_id uuid not null default gen_random_uuid() constraint house_users_group_id_fkey references public.groups on delete cascade,
  user_id uuid not null default gen_random_uuid() constraint house_users_user_id_fkey references public.profiles on delete cascade,
  created_at timestamp not null default current_timestamp
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null default gen_random_uuid() references public.groups on delete cascade,
  user_id uuid not null default gen_random_uuid() references public.profiles on delete cascade,
  title text not null,
  amount numeric(10, 2) not null,
  currency public.currency_enum not null default 'TRY',
  split_type public.split_type_enum not null default 'equal',
  image_url text,
  created_at timestamp not null default now()
);

create table public.expense_splits (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null default gen_random_uuid() references public.expenses on delete cascade,
  user_id uuid not null default gen_random_uuid() references public.profiles on delete cascade,
  amount numeric(10, 2) not null,
  percentage numeric,
  is_settled boolean not null default false
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null default gen_random_uuid() references public.groups on delete cascade,
  payer_id uuid not null default gen_random_uuid() references public.profiles on delete cascade,
  receiver_id uuid not null default gen_random_uuid() references public.profiles on delete cascade,
  amount numeric(10, 2) not null,
  currency public.currency_enum not null default 'TRY',
  created_at timestamp not null default now()
);

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users for each row execute function public.handle_new_user();

create function public.insert_expense_splits()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.split_type = 'equal' then
    insert into public.expense_splits (expense_id, user_id, amount)
    select new.id, user_id, new.amount / count(*) over ()
    from public.memberships where group_id = new.group_id;
  end if;
  return new;
end;
$$;

create trigger after_expense_insert
after insert on public.expenses for each row execute function public.insert_expense_splits();

create view public.user_balances with (security_invoker = true) as
select row_number() over (order by e.id, s.id) as id, e.group_id, s.user_id as debtor,
       e.user_id as creditor, s.amount
from public.expenses e join public.expense_splits s on s.expense_id = e.id
where s.user_id <> e.user_id and not s.is_settled;

create view public.group_transactions with (security_invoker = true) as
select e.id, e.group_id, e.created_at, e.currency, e.image_url, e.user_id as payer_id,
       payer.full_name as payer_name, s.user_id as participant_id, participant.full_name as participant_name,
       s.amount as participant_amount, e.amount as total_amount, e.id as transaction_id, e.title,
       'expense'::text as type, case when s.user_id = e.user_id then 'payer' else 'debtor' end as role
from public.expenses e join public.expense_splits s on s.expense_id = e.id
join public.profiles payer on payer.id = e.user_id
join public.profiles participant on participant.id = s.user_id
union all
select p.id, p.group_id, p.created_at, p.currency, null, p.payer_id, payer.full_name,
       p.receiver_id, receiver.full_name, p.amount, p.amount, p.id, 'Settlement', 'payment', 'payment'
from public.payments p join public.profiles payer on payer.id = p.payer_id
join public.profiles receiver on receiver.id = p.receiver_id;
