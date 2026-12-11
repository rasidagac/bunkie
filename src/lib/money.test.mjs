import assert from "node:assert/strict";
import test from "node:test";

import { safeGroupDestination } from "./auth-redirect.ts";
import { isMoney, MAX_AMOUNT, splitEvenly, toCents } from "./money.ts";
import { suggestSettlements } from "./settlements.ts";

test("money accepts positive cents within the supported range", () => {
  for (const amount of [0.01, 1.01, 19.99, MAX_AMOUNT]) {
    assert.equal(isMoney(amount), true);
  }
  for (const amount of [0, -1, 1.001, MAX_AMOUNT + 0.01, Infinity, NaN]) {
    assert.equal(isMoney(amount), false);
  }
});

test("equal shares preserve every cent", () => {
  assert.deepEqual(splitEvenly(0, 3), [0, 0, 0]);
  assert.deepEqual(splitEvenly(1, 1), [1]);
  assert.deepEqual(splitEvenly(1001, 3), [334, 334, 333]);
  assert.deepEqual(splitEvenly(2, 3), [1, 1, 0]);
  assert.deepEqual(splitEvenly(100, 0), []);
  const shares = splitEvenly(toCents(MAX_AMOUNT), 10_000);
  assert.equal(
    shares.reduce((sum, share) => sum + share, 0),
    toCents(MAX_AMOUNT),
  );
  assert.equal(Math.max(...shares) - Math.min(...shares), 1);
});

test("settlements preserve currencies, balances and cent precision", () => {
  const balances = [
    { cents: 120, currency: "EUR", id: "one" },
    { cents: -100, currency: "EUR", id: "two" },
    { cents: -20, currency: "EUR", id: "three" },
    { cents: 10, currency: "USD", id: "two" },
    { cents: -10, currency: "USD", id: "one" },
  ];
  const expected = [
    { cents: 100, currency: "EUR", from: "one", to: "two" },
    { cents: 20, currency: "EUR", from: "one", to: "three" },
    { cents: 10, currency: "USD", from: "two", to: "one" },
  ];
  assert.deepEqual(suggestSettlements(balances), expected);
  assert.deepEqual(suggestSettlements(balances), expected);
  assert.deepEqual(suggestSettlements([]), []);
});

test("sign-in returns to an internal house route", () => {
  assert.equal(
    safeGroupDestination("/groups/id/expenses?page=2"),
    "/groups/id/expenses?page=2",
  );
  for (const path of [
    null,
    "https://bunkie.invalid/groups",
    "//elsewhere.invalid/groups",
    "/auth/login",
    "/groups/../auth/login",
  ]) {
    assert.equal(safeGroupDestination(path), "/groups");
  }
});
