import { test, expect } from "@playwright/test";

const ROUTES = [
  "/",
  "/work/command-center",
  "/work/agents-hub",
  "/work/richertask",
  "/demo/command-center",
  "/demo/agents-hub",
  "/demo/richertask",
];

/** Next's dev overlay lives in its own element and isn't our markup. */
const IGNORE_HOST = "nextjs-portal";

test.describe("regressions", () => {
  for (const route of ROUTES) {
    test(`${route}: no button nested inside a button`, async ({ page }) => {
      await page.goto(route);

      // A <button> inside a <button> is invalid HTML and caused a real
      // hydration failure in the agents-hub agent cards.
      const nested = await page.evaluate((ignoreHost) => {
        return Array.from(document.querySelectorAll("button button")).filter(
          (el) => !el.closest(ignoreHost),
        ).length;
      }, IGNORE_HOST);

      expect(nested).toBe(0);
    });

    test(`${route}: no console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("pageerror", (err) => errors.push(err.message));

      await page.goto(route);
      await page.waitForLoadState("networkidle");

      const real = errors.filter(
        (e) => !/favicon|ERR_ABORTED|Download the React DevTools/i.test(e),
      );
      expect(real, `console errors on ${route}`).toEqual([]);
    });
  }

  for (const route of ROUTES) {
    test(`${route}: no horizontal overflow at desktop width`, async ({
      page,
    }) => {
      await page.goto(route);
      // The hero portrait parks itself in the right gutter with a negative
      // margin, which once pushed the whole page sideways.
      const overflow = await page.evaluate(() => {
        const de = document.documentElement;
        return de.scrollWidth - de.clientWidth;
      });
      expect(overflow, `sideways scroll on ${route}`).toBeLessThanOrEqual(0);
    });
  }

  for (const slug of ["command-center", "agents-hub", "richertask"]) {
    test(`${slug}: demo declares synthetic data`, async ({ page }) => {
      await page.goto(`/demo/${slug}`);

      // Non-negotiable: the numbers are invented and the UI must say so.
      const body = await page.locator("body").innerText();
      expect(body).toMatch(/synthetic data|נתונים סינתטיים/i);
    });

    test(`${slug}: the synthetic-data badge is not shaped like a button`, async ({
      page,
    }) => {
      await page.goto(`/demo/${slug}`);

      // A fully-rounded pill means "action" on this site. Labels must not wear
      // that shape, or they read as pressable — which is what happened on the
      // home page cards.
      const radius = await page
        .getByText(/^(Synthetic data|נתונים סינתטיים)$/)
        .first()
        .evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius));

      expect(radius).toBeLessThan(9999);
      expect(radius).toBeLessThanOrEqual(6);
    });
  }
});
