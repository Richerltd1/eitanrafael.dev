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

  test("overview shows trend tiles and the ops budget", async ({ page }) => {
    await expect(page.getByText("Mean time to detect a failure")).toBeVisible();
    await expect(page.getByText("Make operations this month")).toBeVisible();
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

  test("an inferred edge shows its evidence and can be marked incorrect", async ({
    page,
  }) => {
    await page.getByRole("tab", { name: "Dependencies" }).click();

    const node = page
      .locator(".react-flow__node")
      .filter({ hasText: "Lead Router" });
    await node.click();

    const panel = page.getByRole("complementary", {
      name: "Dependency detail",
    });
    await expect(panel).toContainText("Impact chain");

    const radius = async () =>
      Number(
        (await panel.innerText()).match(/If this fails,\s*(\d+)/)?.[1] ?? "-1",
      );
    const before = await radius();
    expect(before).toBeGreaterThan(0);

    // Reach the edge through the node's outgoing list — this is the route a
    // keyboard user takes, since graph edges are not tabbable.
    await panel.locator("li button").first().click();
    await expect(panel).toContainText("Inferred edge");
    // The evidence, not just the derivation kind.
    await expect(panel).toContainText(/Module \[\d+\]/);

    await panel.getByRole("button", { name: /mark incorrect/i }).click();
    await expect(panel).toContainText("excluded from impact chains");

    // The correction has to change the answer, not just the styling.
    await node.click();
    await expect.poll(radius).toBeLessThan(before);

    // And it must be reversible.
    await panel.locator("li button").first().click();
    await panel.getByRole("button", { name: /^undo$/i }).click();
    await node.click();
    await expect.poll(radius).toBe(before);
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

  test("English notes explain the Hebrew transcript and can be hidden", async ({
    page,
  }) => {
    const toggle = page.getByRole("button", { name: /english notes/i });
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    const notes = page.locator("[data-note]");
    expect(await notes.count()).toBeGreaterThan(0);

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(notes).toHaveCount(0);
  });

  test("metrics tab leads with trend tiles", async ({ page }) => {
    await page.getByRole("tab", { name: "מדדים" }).click();
    await expect(page.getByText("זמן תגובה ראשונה (חציון)")).toBeVisible();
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
    for (const name of ["התראות WhatsApp", "לוח שבועי"]) {
      const tab = page.getByRole("tab", { name });
      await tab.click();
      await expect(tab).toHaveAttribute("aria-selected", "true");
    }
  });

  test("completing a task shows the WhatsApp message going out", async ({
    page,
  }) => {
    await page
      .locator('button[role="checkbox"][aria-checked="false"]:not([disabled])')
      .first()
      .click();
    const toast = page.getByRole("status").filter({ hasText: "WhatsApp" });
    await expect(toast).toBeVisible();
    await expect(toast).toContainText("סטטוס המשימה עודכן");
  });

  test("WhatsApp settings are per project", async ({ page }) => {
    await page.getByRole("tab", { name: "התראות WhatsApp" }).click();
    expect(await page.getByRole("switch").count()).toBeGreaterThanOrEqual(20);
    await expect(page.getByText("richertask_task_status_v3")).toBeVisible();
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

  /** Which day section a task currently sits in, found by its title. */
  const dayOf = (page: import("@playwright/test").Page, title: string) =>
    page.evaluate(
      (t) =>
        [...document.querySelectorAll('[draggable="true"]')]
          .find((el) => el.getAttribute("aria-label")?.startsWith(t))
          ?.closest("section")
          ?.querySelector("header span:nth-of-type(2)")
          ?.textContent?.trim() ?? null,
      title,
    );

  test("a task moves between days with the arrow keys", async ({ page }) => {
    const card = page.locator('[draggable="true"]').first();
    const title = (await card.getAttribute("aria-label"))!.split(".")[0];

    const before = await dayOf(page, title);
    await card.focus();
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => dayOf(page, title)).not.toBe(before);

    // Focus has to survive the move or a second press does nothing — the card
    // re-renders into a different section, which once dropped focus to <body>.
    const moved = await dayOf(page, title);
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => dayOf(page, title)).not.toBe(moved);

    // And it goes back the other way.
    const twice = await dayOf(page, title);
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => dayOf(page, title)).not.toBe(twice);
  });

  test("a focused task card shows a visible focus indicator", async ({
    page,
  }) => {
    const card = page.locator('[draggable="true"]').first();

    // :focus-visible needs keyboard-driven focus, so park focus then arrive
    // back on the card with real key presses.
    await card.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");

    const indicator = await card.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        focusVisible: el.matches(":focus-visible"),
        width: parseFloat(cs.outlineWidth),
        style: cs.outlineStyle,
      };
    });

    // Regression: outline-none once removed the global focus ring here, and
    // the ring utilities meant to replace it never rendered — leaving a
    // keyboard user unable to see which card was selected.
    expect(indicator.focusVisible).toBe(true);
    expect(indicator.style).not.toBe("none");
    expect(indicator.width).toBeGreaterThan(0);
  });

  test("moving a task announces it for screen readers", async ({ page }) => {
    const live = page.locator('[aria-live="polite"]');
    await expect(live).toBeAttached();

    await page.locator('[draggable="true"]').first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(live).toContainText("הועבר ליום");
  });

  test("a task can be dragged onto another day", async ({ page }) => {
    const title = (await page
      .locator('[draggable="true"]')
      .first()
      .getAttribute("aria-label"))!.split(".")[0];
    const before = await dayOf(page, title);

    // locator.dragTo() drives mouse events, which do not trigger native HTML5
    // drag-and-drop in Chromium — so dispatch real DragEvents with a shared
    // DataTransfer instead. This exercises our dragstart/dragover/drop
    // handlers; the browser's own drag machinery is not our code.
    await page.evaluate(() => {
      const card = document.querySelector('[draggable="true"]')!;
      const target = [...document.querySelectorAll("section:has(header)")][3];
      const dataTransfer = new DataTransfer();
      const fire = (el: Element, type: string) =>
        el.dispatchEvent(
          new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }),
        );
      fire(card, "dragstart");
      fire(target, "dragover");
      fire(target, "drop");
    });

    await expect.poll(() => dayOf(page, title)).not.toBe(before);
  });
});
