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

  test("leads with the name and states the positioning", async ({ page }) => {
    await page.goto("/");

    // The h1 is the name, split across an outlined and a solid word.
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toContainText("Eitan");
    await expect(h1).toContainText("Rafael");

    // The positioning claim moved out of the h1 into the intro line.
    await expect(page.locator("#intro-line")).toContainText(
      /production systems where CRMs, messaging APIs and AI agents meet/i,
    );

    await expect(
      page.getByRole("link", { name: /get in touch/i }).first(),
    ).toBeVisible();
  });

  test("each work card carries a filled, pressable-looking affordance", async ({
    page,
  }) => {
    await page.goto("/");

    const pills = page.getByText("Open case study");
    await expect(pills).toHaveCount(SYSTEMS.length);

    // Regression: this shipped as an outlined pill, which is this site's badge
    // treatment (the synthetic-data labels use it), so it read as a label
    // rather than a control. It must stay filled.
    const bg = await pills
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).toBe("rgb(201, 241, 88)");
  });

  test("reveal content is visible without relying on animation", async ({
    page,
  }) => {
    await page.goto("/");
    // Reveal stamps data-inview; if it ever failed, the copy must still read.
    await expect(page.locator("#intro-line")).toBeVisible();
  });

  test("the portrait can be grabbed, reacts, and springs back", async ({
    page,
  }) => {
    await page.goto("/");
    const img = page.locator("#hero-portrait");
    await expect(img).toHaveAttribute("src", /portrait-1\.webp/);
    await expect(img).toHaveCSS("cursor", "grab");

    const box = (await img.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    // Grab: he goes wide-eyed and the whole page shows the fist.
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await expect(img).toHaveAttribute("src", /portrait-6\.webp/);

    // Drag: the card follows the pointer. Regression guard — this once
    // silently did nothing because the rAF loop and the handlers lived in
    // different effect closures.
    const dragX = () =>
      page
        .locator("#hero-card")
        .evaluate(
          (el) => new DOMMatrix(getComputedStyle(el).transform).m41,
        );
    await page.mouse.move(cx + 120, cy + 60, { steps: 10 });
    await expect.poll(dragX).toBeGreaterThan(40);

    // Release: springs back to the slot and the face recovers to the grin.
    await page.mouse.up();
    await expect(img).toHaveAttribute("src", /portrait-1\.webp/, {
      timeout: 5000,
    });
    await expect
      .poll(async () => Math.abs(await dragX()), { timeout: 5000 })
      .toBeLessThan(2);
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
