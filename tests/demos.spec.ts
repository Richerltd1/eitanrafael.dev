import { test, expect } from "@playwright/test";

test.describe("command-center demo", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/demo/command-center");
  });

  test("all three tabs switch", async ({ page }) => {
    for (const name of ["Overview", "Automations", "Dependencies"]) {
      const tab = page.getByRole("tab", { name });
      await tab.click();
      await expect(tab).toHaveAttribute("aria-selected", "true");
    }
  });

  test("platform filter narrows the table", async ({ page }) => {
    await page.getByRole("tab", { name: "Automations" }).click();

    const rows = page.locator("tbody tr");
    const total = await rows.count();
    expect(total).toBeGreaterThan(0);

    await page.locator("[data-slot=select-trigger]").first().click();
    await page.getByRole("option", { name: "n8n" }).click();

    await expect.poll(async () => rows.count()).toBeLessThan(total);
    await expect.poll(async () => rows.count()).toBeGreaterThan(0);
  });

  test("search narrows the table, and a row opens its detail panel", async ({
    page,
  }) => {
    await page.getByRole("tab", { name: "Automations" }).click();

    const rows = page.locator("tbody tr");
    const total = await rows.count();

    await page.getByPlaceholder(/search by name or id/i).fill("Dispatcher");
    await expect.poll(async () => rows.count()).toBeLessThan(total);

    await rows.first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Owner", { exact: true })).toBeVisible();
  });

  test("dependency graph renders its nodes", async ({ page }) => {
    await page.getByRole("tab", { name: "Dependencies" }).click();
    await expect(page.locator(".react-flow__node").first()).toBeVisible();
    expect(await page.locator(".react-flow__node").count()).toBeGreaterThan(5);
  });
});

test.describe("agents-hub demo", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/demo/agents-hub");
  });

  test("renders every agent and each one has conversations", async ({
    page,
  }) => {
    const agents = [
      "שיווק שותפים",
      "הרשמה",
      "ליווי מנטורים",
      "שימור לקוחות",
    ];

    for (const agent of agents) {
      await page.getByRole("button", { name: new RegExp(agent) }).click();

      // Regression: mentors and retention shipped with no conversations,
      // so selecting them landed on an empty state.
      await expect(
        page.getByText(/אין שיחות בסטטוס הזה/),
      ).toHaveCount(0);
    }
  });

  test("pause control toggles its label", async ({ page }) => {
    const toggle = page.getByRole("button", { name: "השהה" }).first();
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(page.getByRole("button", { name: "הפעל" }).first()).toBeVisible();
  });

  test("metrics tab shows the funnel", async ({ page }) => {
    await page.getByRole("tab", { name: "מדדים" }).click();
    // Each stage name appears twice — once on its KPI tile and once as a
    // chart axis label — so scope to the first match.
    await expect(page.getByText("לידים שנכנסו").first()).toBeVisible();
    await expect(page.getByText("נסגרה עסקה").first()).toBeVisible();
  });

  test("is right-to-left", async ({ page }) => {
    await expect(page.locator("[dir=rtl]").first()).toBeAttached();
  });
});

test.describe("richertask demo", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/demo/richertask");
  });

  test("renders the weekly board", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "תכנון שבועי",
    );
    expect(await page.getByRole("checkbox").count()).toBeGreaterThan(5);
  });

  test("both views switch", async ({ page }) => {
    for (const name of ["לוח שבועי", "כל המשימות"]) {
      const tab = page.getByRole("tab", { name });
      await tab.click();
      await expect(tab).toHaveAttribute("aria-selected", "true");
    }
  });

  test("a task can be checked off", async ({ page }) => {
    const box = page.getByRole("checkbox").filter({ hasNot: page.locator("[data-checked]") }).first();
    const target = (await box.count()) ? box : page.getByRole("checkbox").first();
    const before = await target.getAttribute("aria-checked");
    await target.click();
    await expect
      .poll(async () => target.getAttribute("aria-checked"))
      .not.toBe(before);
  });

  test("filters show Hebrew labels, not raw ids", async ({ page }) => {
    // Regression: Base UI's Select.Value renders the raw value, so these
    // triggers showed ids like "ws-1" instead of workspace names.
    const triggers = page.locator("[data-slot=select-trigger]");
    const count = await triggers.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const text = (await triggers.nth(i).innerText()).trim();
      expect(text.length).toBeGreaterThan(0);
      expect(text).not.toMatch(/^(all|ws-|proj-|p-)[\w-]*$/i);
      expect(text).toMatch(/[֐-׿]/); // contains Hebrew
    }
  });

  test("is right-to-left", async ({ page }) => {
    await expect(page.locator("[dir=rtl]").first()).toBeAttached();
  });
});
