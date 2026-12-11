import type { Browser, Page, Route } from "@playwright/test";

import { expect, test } from "@playwright/test";

const PASSWORD = "local-E2E-password-81";
const INBOX = process.env.PLAYWRIGHT_INBOX_URL ?? "http://127.0.0.1:54324";

async function createAccount(page: Page, email: string) {
  await page.goto("/auth/sign-up");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "confirmation link" }),
  ).toBeVisible();

  let confirmation = "";
  await expect
    .poll(
      async () => {
        const response = await page.request.get(`${INBOX}/api/v1/search`, {
          params: { query: `to:${email}` },
        });
        const { messages } = (await response.json()) as {
          messages: { ID: string }[];
        };
        if (!messages.length) return false;
        const message = await page.request.get(
          `${INBOX}/api/v1/message/${messages[0].ID}`,
        );
        const { HTML } = (await message.json()) as { HTML: string };
        confirmation =
          HTML.match(/href="([^"]+)"/)?.[1].replaceAll("&amp;", "&") ?? "";
        return Boolean(confirmation);
      },
      { timeout: 15_000 },
    )
    .toBe(true);

  await page.goto(confirmation);
  await expect(page).toHaveURL(/\/groups$/);
}

async function exerciseLedger(
  { browser, page }: { browser: Browser; page: Page },
  dropResponses = false,
) {
  const unique = crypto.randomUUID().slice(0, 8);
  const payer = `payer-${unique}`;
  const member = `member-${unique}`;
  const house = `Kitchen ${unique}`;

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Split expenses with your housemates." }),
  ).toBeVisible();
  await page.goto("/groups");
  await expect(page).toHaveURL(/\/auth\/login\?next=%2Fgroups$/);
  await createAccount(page, `${payer}@example.com`);

  await page.getByRole("link", { exact: true, name: "Create" }).click();
  await page.getByLabel("House name").fill(house);
  await page.getByRole("button", { exact: true, name: "Create house" }).click();
  await expect(page.getByRole("heading", { name: house })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "House members" }),
  ).toContainText(payer);
  await expect(page.getByText("No expenses yet")).toBeVisible();
  const groupURL = page.url();
  const code = await page.getByTestId("invite-code").innerText();

  const other = await browser.newPage();
  try {
    await createAccount(other, `${member}@example.com`);
    await other.goto(groupURL);
    await expect(
      other.getByRole("heading", { name: "Group Not Found" }),
    ).toBeVisible();
    await other.getByRole("link", { name: "Return to Dashboard" }).click();
    await other.getByRole("button", { exact: true, name: "Join" }).click();
    await other.getByLabel("Invite code").fill("invalid");
    await other
      .getByRole("button", { exact: true, name: "Join house" })
      .click();
    await expect(
      other.getByText("No house matches that invite code."),
    ).toBeVisible();
    await other.getByLabel("Invite code").fill(code);
    await other
      .getByRole("button", { exact: true, name: "Join house" })
      .click();
    await expect(other.getByRole("heading", { name: house })).toBeVisible();

    await page.reload();
    await page.getByRole("button", { name: "Create expense" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel("Expense title").fill("Groceries");
    await page.getByLabel("Amount", { exact: true }).fill("10.01");
    await page.getByLabel("Currency").selectOption("USD");
    const preview = page.getByRole("region", { name: "Split preview" });
    await expect(preview).toContainText("USD 5.01");
    await expect(preview).toContainText("USD 5.00");
    if (dropResponses) await loseActionResponse(page, '"status":"created"');
    await page
      .getByRole("button", { exact: true, name: "Create expense" })
      .click();
    if (dropResponses) {
      await page.getByRole("button", { name: "Retry save" }).click();
      await expect(
        page.getByText("Expense created", { exact: true }),
      ).toBeVisible();
    }
    await expect(page).toHaveURL(groupURL);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Groceries/ })).toHaveCount(1);
    await page.getByRole("link", { name: /Groceries/ }).click();
    await page.getByRole("button", { name: "Edit expense" }).click();
    await page.getByLabel("Amount", { exact: true }).fill("12.00");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("USD 12.00")).toBeVisible();

    await other.goto(groupURL);
    await other.getByRole("button", { name: "View Debts" }).click();
    await expect(other.getByText(`${member} owes ${payer}`)).toBeVisible();
    await other
      .getByRole("button", { exact: true, name: "Record payment" })
      .click();
    await expect(other.getByRole("alertdialog")).toContainText(
      `${member} paid ${payer} USD 6.00`,
    );
    if (dropResponses) await loseActionResponse(other, '"error":null');
    await other.getByRole("button", { name: "Confirm payment" }).click();
    if (dropResponses) {
      await other.getByRole("button", { name: "Retry payment" }).click();
      await expect(
        other.getByText("Payment recorded", { exact: true }),
      ).toBeVisible();
    }
    await expect(other.getByText("No outstanding debts.")).toBeVisible();
    await expect(
      other.getByText(`${member} paid ${payer}`, { exact: true }),
    ).toHaveCount(1);

    await page.getByRole("button", { name: "Delete Groceries" }).click();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(
      page.getByRole("heading", { name: "Groceries" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Delete Groceries" }).click();
    await page
      .getByRole("button", { exact: true, name: "Delete expense" })
      .click();
    await expect(page).toHaveURL(groupURL);
    await expect(page.getByText("No expenses yet")).toBeVisible();

    await page.getByRole("button", { name: "Account menu" }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/localhost:3100\/$/);
    await page.goto(groupURL);
    await page
      .getByLabel("Email", { exact: true })
      .fill(`${payer}@example.com`);
    await page
      .getByLabel("Password", { exact: true })
      .fill("incorrect-password");
    await page.getByRole("button", { exact: true, name: "Sign in" }).click();
    await expect(page.getByText("Invalid login credentials")).toBeVisible();
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { exact: true, name: "Sign in" }).click();
    await expect(page).toHaveURL(groupURL);
  } finally {
    await other.close();
  }
}

async function loseActionResponse(page: Page, success: string) {
  const url = page.url();
  async function dropResponse(route: Route) {
    if (!route.request().headers()["next-action"]) {
      await route.continue();
      return;
    }
    const response = await route.fetch();
    await route.abort("failed");
    await page.unroute(url, dropResponse);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain(success);
  }
  await page.route(url, dropResponse);
}

test("house membership, expenses and settlements work through the browser", async ({
  browser,
  page,
}) => {
  await exerciseLedger({ browser, page });
});

test("retrying after a lost action response keeps one expense and payment", async ({
  browser,
  page,
}) => {
  await exerciseLedger({ browser, page }, true);
});
