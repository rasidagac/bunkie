begin;
create extension if not exists pgtap with schema extensions;
select plan(30);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'first@example.com'),
  ('00000000-0000-4000-8000-000000000002', 'second@example.com'),
  ('00000000-0000-4000-8000-000000000003', 'third@example.com'),
  ('00000000-0000-4000-8000-000000000004', 'outsider@example.com');

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-000000000005', 'provider@example.com', '{"name":"Provider Name","user_name":"github-user"}'),
  ('00000000-0000-4000-8000-000000000006', 'collision@example.com', '{"user_name":"github-user"}'),
  ('00000000-0000-4000-8000-000000000007', 'short@example.com', '{"user_name":"ab"}');

select is((select full_name from public.profiles where id = '00000000-0000-4000-8000-000000000001'), 'first', 'email signup receives a display name');
select is((select username from public.profiles where id = '00000000-0000-4000-8000-000000000005'), 'github-user', 'valid provider username is retained');
select is((select count(*) from public.profiles where id in ('00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000007') and username is null), 2::bigint, 'short or taken usernames cannot block profile creation');
select ok(not has_function_privilege('authenticated', 'public.handle_new_user()', 'EXECUTE'), 'profile provisioning can only run as a trigger');

create function pg_temp.reject_enrollment() returns trigger language plpgsql as $$
begin
  if exists (select 1 from public.groups where id = new.group_id and name = 'Fail atomically') then
    raise check_violation using message = 'Test refused the membership';
  end if;
  return new;
end;
$$;

create trigger test_refuse_enrollment before insert on public.memberships
for each row execute function pg_temp.reject_enrollment();

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
select throws_ok(
  $$select public.create_house('Fail atomically')$$,
  '23514', 'Test refused the membership', 'membership failure reaches the caller'
);
reset role;
select is((select count(*) from public.groups where name = 'Fail atomically'), 0::bigint, 'failed enrollment rolls back the house');
set local role authenticated;
select set_config('test.group_id', public.create_house('Test House')::text, true);
select set_config('test.code', (select code from public.groups where id = current_setting('test.group_id')::uuid), true);
select is((select count(*) from public.memberships where group_id = current_setting('test.group_id')::uuid), 1::bigint, 'creator joins in the same transaction');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select is((select count(*) from public.groups where id = current_setting('test.group_id')::uuid), 0::bigint, 'outsider cannot see group or invite');
select is(public.join_house(current_setting('test.code'))::text, current_setting('test.group_id'), 'invite code enrolls a member');
select is(public.join_house(current_setting('test.code'))::text, current_setting('test.group_id'), 'repeat join is idempotent');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
select throws_ok(
  $$select public.create_equal_expense(current_setting('test.group_id')::uuid, 'Stale', 1, 'USD', null, array['00000000-0000-4000-8000-000000000001']::uuid[])$$,
  'P0001', 'House membership changed. Reload to review the new split.', 'stale split is rejected'
);
select throws_ok(
  $$select public.create_equal_expense(current_setting('test.group_id')::uuid, 'Zero', 0, 'USD', null, array(select user_id from public.memberships where group_id = current_setting('test.group_id')::uuid order by user_id))$$,
  '22023', 'Invalid expense title or amount.', 'zero expense is rejected'
);
select set_config('test.expense_id', public.create_equal_expense(
  current_setting('test.group_id')::uuid, 'Groceries', 10.01, 'USD', null,
  array(select user_id from public.memberships where group_id = current_setting('test.group_id')::uuid order by user_id)
)::text, true);
select results_eq(
  $$select amount::numeric from public.expense_splits where expense_id = current_setting('test.expense_id')::uuid order by user_id$$,
  $$values (5.01::numeric), (5.00::numeric)$$, 'odd cent allocated deterministically'
);

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000003';
select is(public.join_house(current_setting('test.code'))::text, current_setting('test.group_id'), 'late member joins');
select is((select count(*) from public.expense_splits where expense_id = current_setting('test.expense_id')::uuid), 2::bigint, 'joining leaves recorded shares intact');
with changed as (update public.expenses set amount = 9 where id = current_setting('test.expense_id')::uuid returning id)
select is((select count(*) from changed), 0::bigint, 'member cannot edit another payer’s expense');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
update public.expenses set amount = 12.01 where id = current_setting('test.expense_id')::uuid;
select results_eq(
  $$select amount::numeric from public.expense_splits where expense_id = current_setting('test.expense_id')::uuid order by user_id$$,
  $$values (6.01::numeric), (6.00::numeric)$$, 'edit recalculates shares for original participants'
);
select set_config('test.euro_id', public.create_equal_expense(
  current_setting('test.group_id')::uuid, 'Utilities', 0.02, 'EUR', null,
  array(select user_id from public.memberships where group_id = current_setting('test.group_id')::uuid order by user_id)
)::text, true);
select results_eq(
  $$select currency::text, balance::numeric from public.group_currency_balances where group_id = current_setting('test.group_id')::uuid and user_id = '00000000-0000-4000-8000-000000000002' order by currency$$,
  $$values ('EUR'::text, 0.01::numeric), ('USD'::text, 6.00::numeric)$$, 'currencies have independent balances'
);

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select set_config('test.group_version', (select ctid::text from public.groups where id = current_setting('test.group_id')::uuid), true);
select lives_ok(
  $$select public.record_payment(current_setting('test.group_id')::uuid, '00000000-0000-4000-8000-000000000001', 6.00, 'USD')$$, 'debtor can record a settlement'
);
select isnt((select ctid::text from public.groups where id = current_setting('test.group_id')::uuid),
  current_setting('test.group_version'), 'payment creates a house row version to invalidate stale ledger snapshots');
select throws_ok(
  $$select public.record_payment(current_setting('test.group_id')::uuid, '00000000-0000-4000-8000-000000000001', 6.00, 'USD')$$,
  'P0001', 'That payment exceeds the current outstanding balance.', 'retry cannot settle the same debt twice'
);
select is((select balance::numeric from public.group_currency_balances where group_id = current_setting('test.group_id')::uuid and user_id = auth.uid() and currency = 'USD'), 0.00::numeric, 'recorded payment clears the USD balance');
select is((select balance::numeric from public.group_currency_balances where group_id = current_setting('test.group_id')::uuid and user_id = auth.uid() and currency = 'EUR'), 0.01::numeric, 'USD settlement leaves EUR outstanding');
select ok(not has_table_privilege('authenticated', 'public.payments', 'INSERT'), 'payments must pass settlement validation');
select is((select count(*) from public.group_transactions where group_id = current_setting('test.group_id')::uuid and type = 'payment'), 1::bigint, 'transaction history includes settlement');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000004';
select is((select count(*) from public.group_currency_balances where group_id = current_setting('test.group_id')::uuid), 0::bigint, 'outsider cannot read the balance view');
select is((select count(*) from public.group_transactions where group_id = current_setting('test.group_id')::uuid), 0::bigint, 'outsider cannot read the transaction view');
select throws_ok(
  $$select public.record_payment(current_setting('test.group_id')::uuid, '00000000-0000-4000-8000-000000000001', 0.01, 'EUR')$$,
  '42501', 'Both payment participants must be house members.', 'outsider cannot record a settlement'
);

reset role;
update public.expense_splits set is_settled = true
where expense_id = current_setting('test.expense_id')::uuid
  and user_id = '00000000-0000-4000-8000-000000000002';
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
select lives_ok(
  $$update public.expenses set title = 'Renamed groceries' where id = current_setting('test.expense_id')::uuid$$,
  'title edits are allowed for legacy settled splits'
);
select throws_ok(
  $$update public.expenses set currency = 'EUR' where id = current_setting('test.expense_id')::uuid$$,
  '22023', 'The recorded split cannot be changed.', 'legacy settled splits cannot move to another currency'
);
select * from finish();
rollback;
