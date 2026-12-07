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
        // Resource-load failures carry their URL in location, not in the
        // message text — capture both or the filter below can't see it.
        if (msg.type() === "error")
          errors.push(`${msg.text()} @ ${msg.location().url}`);
      });
      page.on("pageerror", (err) => errors.push(err.message));

      await page.goto(route);
      await page.waitForLoadState("networkidle");

      const real = errors.filter(
        // _vercel/insights only exists behind Vercel's edge — a local prod
        // build 404s it by design, and that is not an application error.
        (e) =>
          !/favicon|ERR_ABORTED|Download the React DevTools|_vercel\/insights/i.test(
            e,
          ),
      );
      expect(real, `console errors on ${route}`).toEqual([]);
    });
  }

  for (const route of ROUTES) {
    test(`${route}: no horizontal overflow at desktop width`, async ({
      page,
    }) => {
      await page.goto(route);
      // Edge-to-edge display type and the dragged Character are the usual
      // suspects for pushing a page sideways.
      const overflow = await page.evaluate(() => {
        const de = document.documentElement;
        return de.scrollWidth - de.clientWidth;
      });
      expect(overflow, `sideways scroll on ${route}`).toBeLessThanOrEqual(0);
    });
  }

  test("the link unfurls: og and twitter share tags are present", async ({
    page,
  }) => {
    await page.goto("/");

    // Without these, pasting the URL into WhatsApp/LinkedIn shows a bare
    // link instead of a preview card — the first impression happens before
    // the click.
    const og = async (prop: string) =>
      page
        .locator(`meta[property="og:${prop}"]`)
        .first()
        .getAttribute("content");

    expect(await og("title")).toContain("Eitan Rafael");
    expect(await og("image")).toMatch(/^https:\/\/eitanrafael\.vercel\.app\/.+/);
    await expect(
      page.locator('meta[name="twitter:card"]').first(),
    ).toHaveAttribute("content", "summary_large_image");

    // The image itself must serve as a real PNG of card dimensions.
    const imgUrl = new URL((await og("image"))!);
    const res = await page.request.get(imgUrl.pathname + imgUrl.search);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  });

  test("text tokens meet WCAG AA on every surface they are used on", async ({
    page,
  }) => {
    // The dark ink ramp now lives on in the demo clones only.
    await page.goto("/demo/command-center");

    // The handoff quoted faint at 4.6:1, which held against the page
    // background but not against cards, where most of those labels live.
    const failures = await page.evaluate(() => {
      const hex = (h: string) => {
        const n = parseInt(h.slice(1), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      };
      const lin = (c: number) => {
        c /= 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      const lum = ([r, g, b]: number[]) =>
        0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const ratio = (a: string, b: string) => {
        const l1 = lum(hex(a));
        const l2 = lum(hex(b));
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };

      const read = (name: string) =>
        getComputedStyle(document.documentElement)
          .getPropertyValue(name)
          .trim();

      const surfaces = ["--color-ink-950", "--color-ink-900", "--color-ink-800"];
      const texts = ["--color-fg", "--color-subtle", "--color-faint"];
      const bad: string[] = [];
      for (const s of surfaces)
        for (const t of texts) {
          const r = ratio(read(t), read(s));
          if (r < 4.5) bad.push(`${t} on ${s} = ${r.toFixed(2)}`);
        }
      return bad;
    });

    expect(failures).toEqual([]);
  });

  test("the poster palette meets WCAG AA wherever it is used", async ({
    page,
  }) => {
    await page.goto("/");

    // Every text-on-surface pair the poster pages actually use. Ink on
    // cobalt (2.4:1) is deliberately absent: it is never used.
    const pairs: [string, string, number][] = [
      ["--color-ink", "--color-paper", 4.5],
      ["--color-ink-soft", "--color-paper", 4.5],
      ["--color-cobalt", "--color-paper", 4.5],
      ["--color-paper", "--color-cobalt", 4.5],
      ["--color-mist", "--color-cobalt", 4.5],
      ["--color-paper", "--color-ink", 4.5],
    ];
    const failures = await page.evaluate((pairs) => {
      const hex = (h: string) => {
        const n = parseInt(h.slice(1), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      };
      const lin = (c: number) => {
        c /= 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      const lum = ([r, g, b]: number[]) =>
        0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const read = (name: string) =>
        getComputedStyle(document.documentElement)
          .getPropertyValue(name)
          .trim();
      const bad: string[] = [];
      for (const [fg, bg, min] of pairs) {
        const a = read(fg);
        const b = read(bg);
        if (!a || !b) {
          bad.push(`${fg} or ${bg} is not defined`);
          continue;
        }
        const l1 = lum(hex(a));
        const l2 = lum(hex(b));
        const r = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (r < min) bad.push(`${fg} on ${bg} = ${r.toFixed(2)}`);
      }
      return bad;
    }, pairs);

    expect(failures).toEqual([]);
  });

  test("analytics is wired and conversion links carry events", async ({
    page,
  }) => {
    await page.goto("/");

    // The component installs window.va as the event queue — wiring proof
    // that doesn't depend on Vercel's backend existing locally.
    await expect
      .poll(() => page.evaluate(() => typeof window.va))
      .toBe("function");

    // Clicking the resume link queues a Resume Download event.
    const queued = await page.evaluate(() => {
      const w = window as unknown as {
        va: (...args: unknown[]) => void;
        vaq?: unknown[];
        __events: string[];
      };
      w.__events = [];
      const original = w.va;
      w.va = (...args: unknown[]) => {
        w.__events.push(JSON.stringify(args));
        original(...args);
      };
      (
        document.querySelector(
          'a[href="/Eitan-Rafael-Resume.pdf"]',
        ) as HTMLAnchorElement
      ).dispatchEvent(new MouseEvent("click", { bubbles: true }));
      return w.__events.join(" | ");
    });
    expect(queued).toContain("Resume Download");
  });

  test("branded favicon and touch icon are served", async ({ page }) => {
    // Regression: the site shipped with create-next-app's default favicon —
    // the generic Next.js mark in every recruiter's browser tab.
    const ico = await page.request.get("/favicon.ico");
    expect(ico.status()).toBe(200);
    // Body bytes, not the content-length header — the server sends chunked.
    expect((await ico.body()).length).toBeGreaterThan(1000);

    await page.goto("/");
    const appleIcon = await page
      .locator('link[rel="apple-touch-icon"]')
      .getAttribute("href");
    expect(appleIcon).toBeTruthy();
    const touch = await page.request.get(appleIcon!);
    expect(touch.status()).toBe(200);
  });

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
