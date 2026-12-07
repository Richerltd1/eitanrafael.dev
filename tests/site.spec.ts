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
    await expect(page.locator("#intro-line")).toBeVisible();
  });

  test("the resume is downloadable from the contact section", async ({
    page,
  }) => {
    await page.goto("/");

    // The hero carries a résumé link too; this test is about the contact one.
    const resume = page
      .locator("#contact")
      .getByRole("link", { name: /résumé/i });
    await expect(resume).toBeVisible();
    await expect(resume).toHaveAttribute("href", "/Eitan-Rafael-Resume.pdf");
    await expect(resume).toHaveAttribute("download", "");

    // The linked file must actually exist and be a PDF.
    const res = await page.request.get("/Eitan-Rafael-Resume.pdf");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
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
      timeout: 6000,
    });
    await expect
      .poll(async () => Math.abs(await dragX()), { timeout: 6000 })
      .toBeLessThan(2);
  });

  test("he can be dragged all the way to the left edge", async ({ page }) => {
    await page.goto("/");
    const img = page.locator("#hero-portrait");
    const box = (await img.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    // Regression: the offset was clamped to ±half a viewport, and since he
    // rests on the right he could never reach the left side of the page.
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(20, cy, { steps: 12 });

    await expect
      .poll(async () => (await img.boundingBox())!.x, { timeout: 3000 })
      .toBeLessThan(120);

    await page.mouse.up();
  });

  test("release glides him home instead of teleporting", async ({ page }) => {
    await page.goto("/");
    const img = page.locator("#hero-portrait");
    const box = (await img.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const dragX = () =>
      page
        .locator("#hero-card")
        .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - 240, cy, { steps: 10 });
    await expect.poll(dragX).toBeLessThan(-120);

    await page.mouse.up();
    // Shortly after release he must still be visibly away from home —
    // a teleport would already read ~0 here.
    await page.waitForTimeout(250);
    expect(Math.abs(await dragX())).toBeGreaterThan(30);
    // …and he still settles home eventually.
    await expect
      .poll(async () => Math.abs(await dragX()), { timeout: 6000 })
      .toBeLessThan(2);
  });

  test("holding him too long makes him worried", async ({ page }) => {
    await page.goto("/");
    const img = page.locator("#hero-portrait");
    const box = (await img.boundingBox())!;

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(img).toHaveAttribute("src", /portrait-6\.webp/);

    // After 3s of being held he switches to the worried face.
    await expect(img).toHaveAttribute("src", /portrait-3\.webp/, {
      timeout: 4500,
    });
    await page.mouse.up();
  });

  test("shaking him brings on the worried face early", async ({ page }) => {
    await page.goto("/");
    const img = page.locator("#hero-portrait");
    const box = (await img.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await expect(img).toHaveAttribute("src", /portrait-6\.webp/);

    // Rapid back-and-forth: direction reversals, not distance, are the signal.
    for (let i = 0; i < 6; i++) {
      await page.mouse.move(cx - 40, cy);
      await page.mouse.move(cx + 40, cy);
    }

    // Worried well before the 3s long-hold could account for it.
    await expect(img).toHaveAttribute("src", /portrait-3\.webp/, {
      timeout: 1500,
    });
    await page.mouse.up();
  });

  test("a long drop lands with a squash-bounce", async ({ page }) => {
    await page.goto("/");
    const img = page.locator("#hero-portrait");
    const box = (await img.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - 320, cy, { steps: 8 });
    await page.mouse.up();

    // When the glide settles, the frame plays a WAAPI squash animation.
    // Constant 100ms probing so the 650ms window can't slip between polls.
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const frame = document.getElementById("hero-portrait")!
              .parentElement!;
            return frame.getAnimations().length;
          }),
        { timeout: 8000, intervals: [100] },
      )
      .toBeGreaterThan(0);
  });

  test("five quick clicks spin the face slot machine", async ({ page }) => {
    await page.goto("/");
    const img = page.locator("#hero-portrait");
    const box = (await img.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    // Record every face the reel shows — polling would race the fast steps.
    await page.evaluate(() => {
      const el = document.getElementById("hero-portrait")!;
      const seen = new Set<string>();
      const w = window as unknown as { __reelFaces: Set<string> };
      w.__reelFaces = seen;
      new MutationObserver(() => {
        const m = el.getAttribute("src")?.match(/portrait-(\d)/);
        if (m) seen.add(m[1]);
      }).observe(el, { attributes: true, attributeFilter: ["src"] });
    });

    await page.mouse.move(cx, cy);
    for (let i = 0; i < 5; i++) {
      await page.mouse.down();
      await page.mouse.up();
    }

    // The reel runs ~2.3s and shows every non-grin face at least twice.
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              (window as unknown as { __reelFaces: Set<string> }).__reelFaces
                .size,
          ),
        { timeout: 6000, intervals: [200] },
      )
      .toBeGreaterThanOrEqual(6);

    // And it pays out on the grin before handing the face back.
    await expect(img).toHaveAttribute("src", /portrait-1\.webp/, {
      timeout: 6000,
    });
  });

  test("double-click earns the wink and OK sign", async ({ page }) => {
    await page.goto("/");
    const img = page.locator("#hero-portrait");
    const box = (await img.boundingBox())!;

    await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
    await expect(img).toHaveAttribute("src", /portrait-4\.webp/, {
      timeout: 2000,
    });
    // And he hands the face back afterwards.
    await expect(img).toHaveAttribute("src", /portrait-1\.webp/, {
      timeout: 4000,
    });
  });
});

test.describe("no JavaScript at all", () => {
  // Recruiters open this site in WhatsApp/LinkedIn in-app webviews — an
  // environment class where hydration work has been observed to freeze
  // silently. The site's contract (ADR 0003): JS failure may cost the
  // animations, but it must NEVER cost the content. This suite is the
  // canonical proof: everything must be visible with scripting disabled.
  test.use({ javaScriptEnabled: false });

  test("the whole home page renders without JS", async ({ page }) => {
    await page.goto("/");

    for (const text of [
      "Systems I built and run",
      "Automations Command Center",
      "Currently",
      "What I work with",
      "Get in touch",
    ]) {
      const el = page.getByText(text, { exact: false }).first();
      await expect(el).toBeVisible();
      // Visible AND actually opaque — opacity-0 elements pass toBeVisible.
      expect(
        await el.evaluate((node) => {
          let n: Element | null = node;
          while (n) {
            if (parseFloat(getComputedStyle(n).opacity) === 0) return 0;
            n = n.parentElement;
          }
          return 1;
        }),
      ).toBe(1);
    }
  });

  test("a case study's full narrative renders without JS", async ({
    page,
  }) => {
    await page.goto("/work/command-center");

    for (const heading of [
      "The problem",
      "What I built",
      "The hard part",
      "Outcome",
    ]) {
      const el = page.getByText(heading, { exact: true });
      await expect(el).toBeVisible();
      expect(
        await el.evaluate((node) => {
          let n: Element | null = node;
          while (n) {
            if (parseFloat(getComputedStyle(n).opacity) === 0) return 0;
            n = n.parentElement;
          }
          return 1;
        }),
      ).toBe(1);
    }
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
