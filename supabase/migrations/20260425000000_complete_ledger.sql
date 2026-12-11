-- Retain one membership per user and group, including on older installations.
delete from public.memberships a using public.memberships b
where a.group_id = b.group_id and a.user_id = b.user_id
  and (a.created_at, a.id) > (b.created_at, b.id);
create unique index bunkie_memberships_group_user on public.memberships (group_id, user_id);
create index bunkie_memberships_user on public.memberships (user_id);
create index bunkie_expenses_group_date on public.expenses (group_id, created_at desc, id desc);
create index bunkie_splits_expense on public.expense_splits (expense_id);
create index bunkie_payments_group_date on public.payments (group_id, created_at desc, id desc);

-- Existing houses retain their invite codes.
alter table public.groups alter column code
  set default upper(left(replace(gen_random_uuid()::text, '-', ''), 8));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  provider_username text := nullif(btrim(new.raw_user_meta_data ->> 'user_name'), '');
  display_name text := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(new.email, '@', 1), '')
  );
  avatar text := new.raw_user_meta_data ->> 'avatar_url';
begin
  if char_length(provider_username) < 3 then
    provider_username := null;
  end if;

  insert into public.profiles (id, email, full_name, username, avatar_url)
    values (new.id, new.email, display_name, provider_username, avatar)
    on conflict (username) do nothing;
  if not found then
    insert into public.profiles (id, email, full_name, avatar_url)
      values (new.id, new.email, display_name, avatar);
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create schema if not exists private;
create function private.is_house_member(house_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memberships where group_id = house_id and user_id = (select auth.uid())
  );
$$;

create function private.can_read_profile(profile_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select profile_id = (select auth.uid()) or exists (
    select 1 from public.memberships mine
    join public.memberships theirs on theirs.group_id = mine.group_id
    where mine.user_id = (select auth.uid()) and theirs.user_id = profile_id
  );
$$;
revoke execute on function private.is_house_member(uuid), private.can_read_profile(uuid) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_house_member(uuid), private.can_read_profile(uuid) to authenticated;

-- Replace the earlier permissive policies. Permissive policies combine with OR.
do $$
declare policy record;
begin
  for policy in
    select tablename, policyname from pg_policies where schemaname = 'public'
    and tablename in ('profiles', 'groups', 'memberships', 'expenses', 'expense_splits', 'payments')
  loop
    execute format('drop policy %I on public.%I', policy.policyname, policy.tablename);
  end loop;
end;
$$;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.memberships enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.payments enable row level security;

create policy read_house_profiles on public.profiles for select to authenticated
  using (private.can_read_profile(id));
create policy read_member_houses on public.groups for select to authenticated
  using (private.is_house_member(id));
create policy read_house_memberships on public.memberships for select to authenticated
  using (private.is_house_member(group_id));
create policy read_house_expenses on public.expenses for select to authenticated
  using (private.is_house_member(group_id));
create policy update_own_expenses on public.expenses for update to authenticated
  using (user_id = (select auth.uid()) and private.is_house_member(group_id))
  with check (user_id = (select auth.uid()) and private.is_house_member(group_id));
create policy delete_own_expenses on public.expenses for delete to authenticated
  using (user_id = (select auth.uid()) and private.is_house_member(group_id));
create policy read_house_splits on public.expense_splits for select to authenticated
  using (exists (select 1 from public.expenses where id = expense_id));
create policy read_house_payments on public.payments for select to authenticated
  using (private.is_house_member(group_id));

revoke all on public.profiles, public.groups, public.memberships, public.expenses,
  public.expense_splits, public.payments from public, anon, authenticated;
grant select (id, full_name, username, avatar_url) on public.profiles to authenticated;
grant select on public.groups, public.memberships, public.expenses, public.expense_splits, public.payments to authenticated;
grant update (amount, currency, image_url, title), delete on public.expenses to authenticated;

create function public.create_house(house_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  house_id uuid;
begin
  if member_id is null then
    raise insufficient_privilege using message = 'Sign in first.';
  end if;
  if house_name is null or char_length(btrim(house_name)) not between 1 and 100 then
    raise invalid_parameter_value using message = 'Enter a house name between 1 and 100 characters.';
  end if;

  insert into public.groups (name) values (btrim(house_name)) returning id into house_id;
  insert into public.memberships (group_id, user_id) values (house_id, member_id);
  return house_id;
end;
$$;

create function public.join_house(invite_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  house_id uuid;
begin
  if member_id is null then
    raise insufficient_privilege using message = 'Sign in first.';
  end if;

  update public.groups set name = name where code = btrim(invite_code)
    returning id into house_id;
  if house_id is null then
    return null;
  end if;

  insert into public.memberships (group_id, user_id) values (house_id, member_id)
  on conflict (group_id, user_id) do nothing;
  return house_id;
end;
$$;

create function private.valid_money(amount numeric)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(amount > 0 and amount <= 99999999.99 and amount = round(amount, 2), false);
$$;

-- Write a row version as well as taking the lock. A concurrent transaction with
-- a fixed snapshot must retry instead of validating against an older ledger.
create function private.serialize_house_change(house_id uuid)
returns void language sql set search_path = '' as $$
  update public.groups set name = name where id = house_id;
$$;
revoke execute on function private.serialize_house_change(uuid) from public, anon, authenticated;

create table private.ledger_requests (
  house_id uuid not null references public.groups on delete cascade,
  actor_id uuid not null references public.profiles on delete cascade,
  operation text not null check (operation in ('expense', 'payment')),
  request_id uuid not null,
  payload jsonb not null,
  -- Keep the result even if the original expense is subsequently deleted.
  result_id uuid not null,
  primary key (house_id, actor_id, operation, request_id)
);
revoke all on private.ledger_requests from public, anon, authenticated;

-- The caller holds the house write lock and has checked membership.
create function private.find_ledger_request(
  request_house uuid, request_actor uuid, request_operation text,
  request_key uuid, request_payload jsonb
)
returns uuid language plpgsql set search_path = '' as $$
declare
  previous private.ledger_requests%rowtype;
begin
  select * into previous from private.ledger_requests
  where house_id = request_house and actor_id = request_actor
    and operation = request_operation and request_id = request_key;
  if found and previous.payload is distinct from request_payload then
    raise invalid_parameter_value using message = 'This request ID was already used with different details.';
  end if;
  return previous.result_id;
end;
$$;
revoke execute on function private.find_ledger_request(uuid, uuid, text, uuid, jsonb) from public, anon, authenticated;

create function public.create_equal_expense(
  house_id uuid, expense_title text, expense_amount numeric, expense_currency public.currency_enum,
  receipt_url text default null, expected_members uuid[] default null, request_id uuid default null
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  members uuid[];
  request_payload jsonb;
  new_id uuid;
begin
  perform private.serialize_house_change(house_id);
  if not private.is_house_member(house_id) then
    raise insufficient_privilege using message = 'House membership required.';
  end if;
  if expense_title is null or char_length(btrim(expense_title)) not between 1 and 120
     or not private.valid_money(expense_amount) then
    raise invalid_parameter_value using message = 'Invalid expense title or amount.';
  end if;

  if request_id is not null then
    -- A retry may reference a different upload for the same receipt.
    request_payload := jsonb_build_object('title', btrim(expense_title), 'amount', expense_amount,
      'currency', expense_currency, 'members', expected_members);
    new_id := private.find_ledger_request(house_id, member_id, 'expense', request_id, request_payload);
    if new_id is not null then
      return new_id;
    end if;
  end if;

  select array_agg(user_id order by user_id) into members
    from public.memberships where group_id = house_id;
  if members is distinct from expected_members then
    raise exception 'House membership changed. Reload to review the new split.';
  end if;

  insert into public.expenses (group_id, user_id, title, amount, currency, split_type, image_url)
    values (house_id, member_id, btrim(expense_title), expense_amount, expense_currency, 'equal', receipt_url)
    returning id into new_id;
  if request_id is not null then
    insert into private.ledger_requests (house_id, actor_id, operation, request_id, payload, result_id)
    values (house_id, member_id, 'expense', request_id, request_payload, new_id);
  end if;
  return new_id;
end;
$$;

-- Compute shares from integer cents and order by UUID so the preview and ledger agree.
drop trigger if exists insert_expense_splits on public.expenses;
do $$
declare split_trigger text;
begin
  for split_trigger in
    select t.tgname from pg_trigger t join pg_proc p on p.oid = t.tgfoid
    where t.tgrelid = 'public.expenses'::regclass and not t.tgisinternal
      and p.proname = 'insert_expense_splits'
  loop
    execute format('drop trigger %I on public.expenses', split_trigger);
  end loop;
end;
$$;
drop function if exists public.insert_expense_splits();

create function private.write_equal_splits()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.split_type = 'equal' then
      insert into public.expense_splits (expense_id, user_id, amount)
      select new.id, user_id,
        ((new.amount * 100)::bigint / count(*) over () +
          (row_number() over (order by user_id) <= (new.amount * 100)::bigint % count(*) over ())::int) / 100.0
      from public.memberships where group_id = new.group_id;
    end if;
    return new;
  end if;

  if new.title is distinct from old.title and char_length(btrim(new.title)) not between 1 and 120 then
    raise invalid_parameter_value using message = 'Enter an expense title between 1 and 120 characters.';
  end if;
  if new.amount = old.amount and new.currency = old.currency then
    return new;
  end if;
  if old.split_type <> 'equal'
     or not exists (select 1 from public.expense_splits where expense_id = old.id)
     or exists (select 1 from public.expense_splits where expense_id = old.id and is_settled) then
    raise invalid_parameter_value using message = 'The recorded split cannot be changed.';
  end if;
  if not private.valid_money(new.amount::numeric) then
    raise invalid_parameter_value using message = 'Enter a positive amount with at most two decimal places.';
  end if;

  if new.amount <> old.amount then
    with shares as (
      select id, ((new.amount * 100)::bigint / count(*) over () +
          (row_number() over (order by user_id, id) <= (new.amount * 100)::bigint % count(*) over ())::int) / 100.0 as amount
      from public.expense_splits where expense_id = old.id
    )
    update public.expense_splits s set amount = shares.amount
      from shares where s.id = shares.id;
  end if;
  return new;
end;
$$;
revoke execute on function private.valid_money(numeric), private.write_equal_splits() from public, anon, authenticated;

create trigger write_equal_splits after insert or update of amount, currency, title on public.expenses
  for each row execute function private.write_equal_splits();

create view public.group_currency_balances with (security_invoker = true) as
with shares as (
  select e.group_id, e.currency, s.user_id as debtor, e.user_id as creditor, round(s.amount::numeric, 2) as amount
  from public.expenses e join public.expense_splits s on s.expense_id = e.id
  where s.user_id <> e.user_id and not s.is_settled
), entries as (
  select group_id, currency, debtor as user_id, amount from shares
  union all select group_id, currency, creditor, -amount from shares
  union all select group_id, currency, payer_id, -round(amount::numeric, 2) from public.payments
  union all select group_id, currency, receiver_id, round(amount::numeric, 2) from public.payments
)
select group_id, currency, user_id, sum(amount) as balance
from entries group by group_id, currency, user_id;

create function public.record_payment(
  house_id uuid, recipient_id uuid, payment_amount numeric, payment_currency public.currency_enum,
  request_id uuid default null
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  payer_balance numeric;
  recipient_balance numeric;
  request_payload jsonb;
  payment_id uuid;
begin
  perform private.serialize_house_change(house_id);
  if not private.is_house_member(house_id) or member_id = recipient_id
     or not exists (select 1 from public.memberships where group_id = house_id and user_id = recipient_id) then
    raise insufficient_privilege using message = 'Both payment participants must be house members.';
  end if;
  if not private.valid_money(payment_amount) then
    raise invalid_parameter_value using message = 'Invalid payment amount.';
  end if;

  if request_id is not null then
    request_payload := jsonb_build_object('recipient', recipient_id, 'amount', payment_amount,
      'currency', payment_currency);
    payment_id := private.find_ledger_request(house_id, member_id, 'payment', request_id, request_payload);
    if payment_id is not null then
      return payment_id;
    end if;
  end if;

  select balance into payer_balance from public.group_currency_balances
    where group_id = house_id and user_id = member_id and currency = payment_currency;
  select balance into recipient_balance from public.group_currency_balances
    where group_id = house_id and user_id = recipient_id and currency = payment_currency;
  if payment_amount > coalesce(payer_balance, 0) or payment_amount > -coalesce(recipient_balance, 0) then
    raise exception 'That payment exceeds the current outstanding balance.';
  end if;

  insert into public.payments (group_id, payer_id, receiver_id, amount, currency)
    values (house_id, member_id, recipient_id, payment_amount, payment_currency) returning id into payment_id;
  if request_id is not null then
    insert into private.ledger_requests (house_id, actor_id, operation, request_id, payload, result_id)
    values (house_id, member_id, 'payment', request_id, request_payload, payment_id);
  end if;
  return payment_id;
end;
$$;

-- Serialize expense edits and deletes with settlement checks for the same house.
create function private.lock_expense_house()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.serialize_house_change(old.group_id);
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;
revoke execute on function private.lock_expense_house() from public, anon, authenticated;
create trigger lock_expense_house before update or delete on public.expenses
  for each row execute function private.lock_expense_house();

alter view if exists public.group_balances set (security_invoker = true);
alter view if exists public.group_transactions set (security_invoker = true);
alter view if exists public.user_balances set (security_invoker = true);

revoke all on public.group_currency_balances, public.group_transactions, public.user_balances from public, anon, authenticated;
grant select on public.group_currency_balances, public.group_transactions, public.user_balances to authenticated;
do $$
begin
  if to_regclass('public.group_balances') is null then
    execute 'create view public.group_balances with (security_invoker = true) as
      select group_id, user_id, sum(balance) as balance from public.group_currency_balances group by group_id, user_id';
  end if;
end;
$$;
revoke all on public.group_balances from public, anon, authenticated;
grant select on public.group_balances to authenticated;

revoke execute on function public.create_house(text), public.join_house(text),
  public.create_equal_expense(uuid, text, numeric, public.currency_enum, text, uuid[], uuid),
  public.record_payment(uuid, uuid, numeric, public.currency_enum, uuid) from public, anon, authenticated;
grant execute on function public.create_house(text), public.join_house(text),
  public.create_equal_expense(uuid, text, numeric, public.currency_enum, text, uuid[], uuid),
  public.record_payment(uuid, uuid, numeric, public.currency_enum, uuid) to authenticated;
