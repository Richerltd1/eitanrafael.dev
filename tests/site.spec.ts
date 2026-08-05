import { test, expect } from "@playwright/test";

const SYSTEMS = [
  { slug: "command-center", name: "Automations Command Center" },
  { slug: "agents-hub", name: "Richer AI Agents Hub" },
  { slug: "richertask", name: "RicherTask" },
];

test.describe("home", () => {
  test("lists all three systems, each linking to its case study", async ({
    page,
  }) => {
    await page.goto("/");

    for (const system of SYSTEMS) {
      const link = page.getByRole("link", { name: new RegExp(system.name) });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", `/work/${system.slug}`);
    }
  });

  test("states the positioning and availability", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /production systems/i,
    );
    await expect(page.getByText(/open to roles/i)).toBeVisible();
  });
});

test.describe("case studies", () => {
  for (const system of SYSTEMS) {
    test(`${system.slug}: renders the full narrative`, async ({ page }) => {
      const response = await page.goto(`/work/${system.slug}`);
      expect(response?.status()).toBe(200);

      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        system.name,
      );

      // The spec table — dense factual context a reviewer scans first.
      for (const field of ["Client", "Role", "Period", "Stack"]) {
        await expect(page.getByText(field, { exact: true })).toBeVisible();
      }

      // "The hard part" is the section that demonstrates engineering
      // judgement; losing it would gut the case study.
      for (const heading of [
        "The problem",
        "What I built",
        "The hard part",
        "Outcome",
      ]) {
        await expect(page.getByText(heading, { exact: true })).toBeVisible();
      }
    });

    test(`${system.slug}: demo loads only after clicking, then renders`, async ({
      page,
    }) => {
      await page.goto(`/work/${system.slug}`);

      // Nothing should load until the visitor asks for it — three iframes on
      // page load would mean three cold starts.
      await expect(page.locator("iframe")).toHaveCount(0);

      await page.getByRole("button", { name: /start the demo/i }).click();

      const frame = page.locator("iframe");
      await expect(frame).toHaveCount(1);
      await expect(frame).toHaveAttribute("src", `/demo/${system.slug}`);

      // Assert on real content inside the frame, not just that it exists.
      const inner = page.frameLocator("iframe").locator("body");
      await expect(inner).not.toBeEmpty();
      await expect
        .poll(async () =>
          page.evaluate(() => {
            const f = document.querySelector("iframe");
            return f?.contentDocument?.readyState ?? null;
          }),
        )
        .toBe("complete");
    });
  }

  test("unknown slug 404s", async ({ page }) => {
    const response = await page.goto("/work/does-not-exist");
    expect(response?.status()).toBe(404);
  });
});
