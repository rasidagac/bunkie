begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users (id, email) values
  ('10000000-0000-4000-8000-000000000001', 'retry-owner@example.com'),
  ('10000000-0000-4000-8000-000000000002', 'retry-member@example.com');

set local role authenticated;
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';
select set_config('test.house', public.create_house('Retry House')::text, true);
select set_config('test.invite', (select code from public.groups where id = current_setting('test.house')::uuid), true);
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000002';
select public.join_house(current_setting('test.invite'));

select set_config('test.request', '20000000-0000-4000-8000-000000000001', true);
select set_config('test.new_request', '20000000-0000-4000-8000-000000000002', true);
select set_config('test.members', (
  select array_agg(user_id order by user_id)::text from public.memberships
  where group_id = current_setting('test.house')::uuid
), true);

set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';
select set_config('test.expense', public.create_equal_expense(
  current_setting('test.house')::uuid, 'Groceries', 20, 'USD', 'first-receipt',
  current_setting('test.members')::uuid[], current_setting('test.request')::uuid
)::text, true);
select is(public.create_equal_expense(
  current_setting('test.house')::uuid, ' Groceries ', 20.00, 'USD', 'retry-receipt',
  current_setting('test.members')::uuid[], current_setting('test.request')::uuid
)::text, current_setting('test.expense'), 'matching expense replay returns the original id');
select is((select image_url from public.expenses where id = current_setting('test.expense')::uuid),
  'first-receipt', 'expense replay leaves the original receipt intact');
select is((select count(*) from public.expenses where group_id = current_setting('test.house')::uuid),
  1::bigint, 'expense replay adds no expense');
select throws_ok(
  $$select public.create_equal_expense(current_setting('test.house')::uuid, 'Groceries', 21, 'USD', null,
    current_setting('test.members')::uuid[], current_setting('test.request')::uuid)$$,
  '22023', 'This request ID was already used with different details.', 'expense key rejects a changed amount'
);
select throws_ok(
  $$select public.create_equal_expense(current_setting('test.house')::uuid, 'Groceries', 20, 'USD', null,
    array['10000000-0000-4000-8000-000000000001']::uuid[], current_setting('test.request')::uuid)$$,
  '22023', 'This request ID was already used with different details.', 'expense key rejects a changed participant snapshot'
);
select isnt(public.create_equal_expense(
  current_setting('test.house')::uuid, 'Groceries', 20, 'USD', 'first-receipt',
  current_setting('test.members')::uuid[], current_setting('test.new_request')::uuid
)::text, current_setting('test.expense'), 'a fresh key permits a distinct identical expense');

set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000002';
select isnt(public.create_equal_expense(
  current_setting('test.house')::uuid, 'Groceries', 20, 'USD', 'first-receipt',
  current_setting('test.members')::uuid[], current_setting('test.request')::uuid
)::text, current_setting('test.expense'), 'a different actor gets an independent result for the same key');
select set_config('test.payment', public.record_payment(
  current_setting('test.house')::uuid, '10000000-0000-4000-8000-000000000001', 2, 'USD',
  current_setting('test.request')::uuid
)::text, true);
select is(public.record_payment(
  current_setting('test.house')::uuid, '10000000-0000-4000-8000-000000000001', 2.00, 'USD',
  current_setting('test.request')::uuid
)::text, current_setting('test.payment'), 'partial payment replay returns the original id');
select is((select count(*) from public.payments where group_id = current_setting('test.house')::uuid),
  1::bigint, 'partial payment replay adds no payment');
select throws_ok(
  $$select public.record_payment(current_setting('test.house')::uuid, '10000000-0000-4000-8000-000000000001',
    3, 'USD', current_setting('test.request')::uuid)$$,
  '22023', 'This request ID was already used with different details.', 'payment key rejects a changed amount'
);
select set_config('test.payoff', public.record_payment(
  current_setting('test.house')::uuid, '10000000-0000-4000-8000-000000000001', 8, 'USD',
  current_setting('test.new_request')::uuid
)::text, true);
select is(public.record_payment(
  current_setting('test.house')::uuid, '10000000-0000-4000-8000-000000000001', 8, 'USD',
  current_setting('test.new_request')::uuid
)::text, current_setting('test.payoff'), 'payoff replay succeeds after the balance reaches zero');
select ok(not has_table_privilege('authenticated', 'private.ledger_requests', 'SELECT'),
  'authenticated callers cannot read the retry log');

reset role;
delete from public.memberships where group_id = current_setting('test.house')::uuid
  and user_id = '10000000-0000-4000-8000-000000000002';
set local role authenticated;
select throws_ok(
  $$select public.create_equal_expense(current_setting('test.house')::uuid, 'Groceries', 20, 'USD', null,
    current_setting('test.members')::uuid[], current_setting('test.request')::uuid)$$,
  '42501', 'House membership required.', 'former member cannot replay their expense'
);
select throws_ok(
  $$select public.record_payment(current_setting('test.house')::uuid, '10000000-0000-4000-8000-000000000001',
    2, 'USD', current_setting('test.request')::uuid)$$,
  '42501', 'Both payment participants must be house members.', 'former member cannot replay their payment'
);

set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';
select is(public.create_equal_expense(
  current_setting('test.house')::uuid, 'Groceries', 20, 'USD', null,
  current_setting('test.members')::uuid[], current_setting('test.request')::uuid
)::text, current_setting('test.expense'), 'expense replay uses the original split after membership changes');
delete from public.expenses where id = current_setting('test.expense')::uuid;
select is(public.create_equal_expense(
  current_setting('test.house')::uuid, 'Groceries', 20, 'USD', null,
  current_setting('test.members')::uuid[], current_setting('test.request')::uuid
)::text, current_setting('test.expense'), 'replay remembers a deleted expense');
select is((select count(*) from public.expenses where id = current_setting('test.expense')::uuid),
  0::bigint, 'replay does not resurrect a deleted expense');

select * from finish();
rollback;
