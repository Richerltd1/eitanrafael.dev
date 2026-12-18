import { test, expect, type Page } from "@playwright/test";

const SYSTEMS = [
  { slug: "command-center", name: "Automations Command Center" },
  { slug: "agents-hub", name: "Richer AI Agents Hub" },
  { slug: "richertask", name: "RicherTask" },
];

/** The Character's face, read from the attribute the component keeps current. */
const face = (page: Page) =>
  page.locator("#character").getAttribute("data-face");

/** Horizontal offset of the part of him that moves when dragged. */
const dragX = (page: Page) =>
  page
    .locator("#character > div")
    .first()
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

/** The middle of his body, where a visitor would grab him. */
async function grabPoint(page: Page) {
  const box = (await page.locator("#character").boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height * 0.45 };
}

test.describe("home", () => {
  test("lists all three systems, each linking to its case study", async ({
    page,
  }) => {
    await page.goto("/");

    for (const system of SYSTEMS) {
      // Twice each: in the first screen's strip and as a full row below.
      const links = page.locator(`a[href="/work/${system.slug}"]`);
      await expect(links).toHaveCount(2);
      await expect(links.first()).toBeVisible();
      await expect(links.first()).toContainText(system.name);
    }
  });

  test("leads with the name, the role and both actions above the fold", async ({
    page,
  }) => {
    await page.goto("/");

    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toContainText("Eitan");
    await expect(h1).toContainText("Rafael");
    await expect(page.locator("#role-line")).toHaveText(
      "Forward Deployed & GTM engineer",
    );

    // Recruiters first: the two conversions are on the first screen.
    const viewport = page.viewportSize()!;
    for (const name of [/^email me$/i, /^download résumé$/i]) {
      const action = page.getByRole("link", { name }).first();
      await expect(action).toBeVisible();
      const box = (await action.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
  });

  test("each system row says where it leads", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Open the case study")).toHaveCount(
      SYSTEMS.length,
    );
  });

  test("reveal content is visible without relying on animation", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#role-line")).toBeVisible();
  });

  test("the resume is downloadable from the contact section", async ({
    page,
  }) => {
    await page.goto("/");

    // The first screen carries a résumé link too; this test is about the
    // contact one.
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
});

test.describe("the Character", () => {
  test("stands still at rest, grins on hover, and stays put", async ({
    page,
  }) => {
    await page.goto("/");
    const him = page.locator("#character");
    await expect(him).toHaveAttribute("data-face", "0");
    await expect(him).toHaveAttribute("data-state", "idle");
    await expect(him).toHaveCSS("cursor", "grab");

    // He breathes: a running animation, not a static figure.
    await expect
      .poll(() =>
        him
          .locator(".k-breathe")
          .evaluate((el) => getComputedStyle(el).animationName),
      )
      .toBe("k-breathe");

    const p = await grabPoint(page);
    await page.mouse.move(p.x, p.y);
    await expect(him).toHaveAttribute("data-face", "1");
    await page.mouse.move(5, 5);
    await expect(him).toHaveAttribute("data-face", "0");

    // Anchored: scrolling the page never moves him out of the first screen.
    await page.evaluate(() => window.scrollTo(0, 1500));
    await page.waitForTimeout(400);
    expect(await dragX(page)).toBe(0);
  });

  test("blinks on his own", async ({ page }) => {
    await page.goto("/");
    // The closed lids are separate images, mounted only while he blinks.
    await expect
      .poll(
        () => page.locator('#character img[src*="blink-"]').count(),
        { timeout: 9000, intervals: [50] },
      )
      .toBeGreaterThan(0);
  });

  test("his eyes follow the cursor", async ({ page }) => {
    await page.goto("/");
    const p = await grabPoint(page);
    // Far to the left of him, level with his face.
    await page.mouse.move(10, p.y - 200);
    await expect(page.locator('#character img[src*="eyes-"]')).toHaveCount(2);
  });

  test("can be grabbed, reacts, and springs back", async ({ page }) => {
    await page.goto("/");
    const him = page.locator("#character");
    const p = await grabPoint(page);

    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await expect(him).toHaveAttribute("data-face", "6");
    await expect(him).toHaveAttribute("data-state", "held");

    // Drag: he follows the pointer.
    await page.mouse.move(p.x + 160, p.y + 60, { steps: 10 });
    await expect.poll(() => dragX(page)).toBeGreaterThan(60);

    // Release: relief, then home.
    await page.mouse.up();
    await expect(him).toHaveAttribute("data-face", "1");
    await expect(him).toHaveAttribute("data-state", "idle", { timeout: 4000 });
    expect(Math.abs(await dragX(page))).toBeLessThan(1);
  });

  test("can be dragged all the way to the left edge", async ({ page }) => {
    await page.goto("/");
    const p = await grabPoint(page);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.mouse.move(20, p.y, { steps: 12 });
    await expect
      .poll(
        async () =>
          (await page.locator("#character > div").first().boundingBox())!.x,
        { timeout: 3000 },
      )
      .toBeLessThan(120);
    await page.mouse.up();
  });

  test("glides home on release instead of teleporting", async ({ page }) => {
    await page.goto("/");
    const p = await grabPoint(page);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.mouse.move(p.x - 240, p.y, { steps: 10 });
    await expect.poll(() => dragX(page)).toBeLessThan(-150);

    await page.mouse.up();
    // A few frames after release he is still well away from home.
    expect(Math.abs(await dragX(page))).toBeGreaterThan(30);
    await expect(page.locator("#character")).toHaveAttribute(
      "data-state",
      "idle",
      { timeout: 4000 },
    );
  });

  test("holding him too long makes him worried", async ({ page }) => {
    await page.goto("/");
    const p = await grabPoint(page);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await expect.poll(() => face(page)).toBe("6");
    await expect
      .poll(() => face(page), { timeout: 4500 })
      .toBe("3");
    await page.mouse.up();
  });

  test("shaking him brings on the worried face early", async ({ page }) => {
    await page.goto("/");
    const p = await grabPoint(page);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    for (let i = 0; i < 6; i++) {
      await page.mouse.move(p.x - 40, p.y);
      await page.mouse.move(p.x + 40, p.y);
    }
    // Well before the 3 s long hold could account for it.
    await expect.poll(() => face(page), { timeout: 1500 }).toBe("3");
    await page.mouse.up();
  });

  test("a long drop lands with a squash", async ({ page }) => {
    await page.goto("/");
    const p = await grabPoint(page);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.mouse.move(p.x - 320, p.y, { steps: 8 });
    await expect.poll(() => dragX(page)).toBeLessThan(-200);
    await page.mouse.up();

    await expect
      .poll(
        () => page.locator("#character .k-lander[data-land]").count(),
        { timeout: 5000, intervals: [50] },
      )
      .toBe(1);
  });

  test("five quick clicks spin his face like a slot reel", async ({
    page,
  }) => {
    await page.goto("/");
    // Record every face the reel shows; polling would race the fast steps.
    await page.evaluate(() => {
      const el = document.getElementById("character")!;
      const w = window as unknown as { __faces: Set<string> };
      w.__faces = new Set();
      new MutationObserver(() => {
        w.__faces.add(el.getAttribute("data-face") ?? "");
      }).observe(el, { attributes: true, attributeFilter: ["data-face"] });
    });

    const p = await grabPoint(page);
    await page.mouse.move(p.x, p.y);
    for (let i = 0; i < 5; i++) {
      await page.mouse.down();
      await page.mouse.up();
    }

    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              (window as unknown as { __faces: Set<string> }).__faces.size,
          ),
        { timeout: 6000, intervals: [200] },
      )
      .toBeGreaterThanOrEqual(6);
    // It pays out on the grin.
    await expect.poll(() => face(page), { timeout: 6000 }).toBe("1");
  });

  test("double-click earns the wink and OK sign", async ({ page }) => {
    await page.goto("/");
    const p = await grabPoint(page);
    await page.mouse.dblclick(p.x, p.y);
    await expect.poll(() => face(page), { timeout: 2000 }).toBe("4");
    // He hands the face back afterwards (grin, since the cursor is on him).
    await expect.poll(() => face(page), { timeout: 4000 }).toBe("1");
  });

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("he is still: no breathing, no blinking, no grab", async ({
      page,
    }) => {
      await page.goto("/");
      const him = page.locator("#character");
      expect(
        await him
          .locator(".k-breathe")
          .evaluate((el) => getComputedStyle(el).animationName),
      ).toBe("none");

      const p = await grabPoint(page);
      await page.mouse.move(p.x, p.y);
      await page.mouse.down();
      await page.mouse.move(p.x + 150, p.y, { steps: 6 });
      await expect(him).toHaveAttribute("data-state", "idle");
      expect(await dragX(page)).toBe(0);
      await page.mouse.up();
      await expect(page.locator('#character img[src*="blink-"]')).toHaveCount(
        0,
      );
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
      "Systems I built",
      "Automations Command Center",
      "Also in production",
      "Currently",
      "What I work with",
      "Email me",
    ]) {
      const el = page.getByText(text, { exact: false }).first();
      await expect(el).toBeVisible();
      // Visible AND actually opaque: opacity-0 elements pass toBeVisible.
      // Polled, because the first screen's load animation still plays
      // without JS (it is pure CSS) and must simply finish visible.
      await expect
        .poll(() =>
          el.evaluate((node) => {
            let n: Element | null = node;
            while (n) {
              if (parseFloat(getComputedStyle(n).opacity) === 0) return 0;
              n = n.parentElement;
            }
            return 1;
          }),
        )
        .toBe(1);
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

  test("richertask: the guide's steps drive the demo and check off", async ({
    page,
  }) => {
    await page.goto("/work/richertask");
    const guide = page.getByRole("list", { name: "What this demo shows" });
    const steps = guide.getByRole("listitem");
    await expect(steps).toHaveCount(2);

    // "Show me" boots the demo by itself; no separate start click needed.
    await steps.nth(0).getByRole("button", { name: "Show me" }).click();
    const demo = page.frameLocator("iframe");
    const toast = demo
      .getByRole("status")
      .filter({ hasText: "סטטוס המשימה עודכן" });
    await expect(toast).toBeVisible({ timeout: 15_000 });
    await expect(
      steps.nth(0).getByRole("button", { name: "Show again" }),
    ).toBeVisible();

    await steps.nth(1).getByRole("button", { name: "Show me" }).click();
    await expect(demo.getByText("richertask_task_status_v3")).toBeVisible();
    await expect(
      steps.nth(1).getByRole("button", { name: "Show again" }),
    ).toBeVisible();

    // Replaying a step scrolls inside the demo, never the page around it.
    const before = await page.evaluate(() => window.scrollY);
    await steps.nth(0).getByRole("button", { name: "Show again" }).click();
    await expect(toast).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });

  test("unknown slug 404s", async ({ page }) => {
    const response = await page.goto("/work/does-not-exist");
    expect(response?.status()).toBe(404);
  });
});
