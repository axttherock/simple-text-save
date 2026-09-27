import axeCore from "axe-core";
import { chromium } from "playwright-core";

const baseUrl = process.env.AYI_TEST_BASE_URL ?? "http://127.0.0.1:3013";
const executablePath =
  process.env.CHROME_EXECUTABLE_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const scenarios = [
  {
    slug: "should-i-buy-this",
    complete: async (page) => {
      await page.locator("#ayi-buy-cost").fill("10000");
      await page.locator("#ayi-buy-daily-extra").fill("100");
      await page.locator("#ayi-buy-days").fill("5");
      await page.getByRole("button", { name: "Pretty safe" }).click();
    },
  },
  {
    slug: "can-i-safely-borrow",
    complete: async (page) => {
      await page.locator("#ayi-borrow-slow-week").fill("1000");
      await page.locator("#ayi-borrow-monthly-payment").fill("400");
      await page.locator("#ayi-borrow-asset-picker").selectOption("cooking-equipment");
      await page.locator("#ayi-borrow-loan-years").fill("3");
    },
  },
  {
    slug: "safe-take-home",
    complete: async (page) => {
      await page.locator("#ayi-take-home-cash").fill("5000");
      await page.locator("#ayi-take-home-bills").fill("1000");
      await page.locator("#ayi-take-home-stock").fill("1000");
      await page.locator("#ayi-take-home-loan-payment").fill("0");
    },
  },
  {
    slug: "who-else-does-this-affect",
    complete: async (page) => {
      await page.getByLabel("My employees", { exact: false }).check();
    },
  },
  {
    slug: "eggs-in-one-basket",
    complete: async (page) => {
      await page.locator("#ayi-income-label-1").fill("Main market");
      await page.locator("#ayi-income-days-1").fill("5");
    },
  },
  {
    slug: "was-that-a-lucky-day",
    complete: async (page) => {
      await page.locator("#ayi-lucky-best").fill("200");
      await page.locator("#ayi-lucky-normal").fill("100");
    },
  },
  {
    slug: "sell-or-keep-pushing",
    complete: async (page) => {
      await page.locator("#ayi-sell-monthly-clear").fill("2000");
      await page.getByRole("button", { name: "12 months" }).click();
      await page.locator("#ayi-sell-offer").fill("15000");
      await page.getByRole("button", { name: "Managing" }).click();
    },
  },
  {
    slug: "focus-finder",
    resultSelector: '.ayam-card[aria-live="polite"]',
    disclosureSelector: ".ayam-disclosure__toggle",
    complete: async (page) => {
      await page.locator("#focus-line-1-name").fill("Retail");
      await page.locator("#focus-line-1-revenue").fill("70000");
      await page.locator("#focus-line-2-name").fill("Wholesale");
      await page.locator("#focus-line-2-revenue").fill("20000");
      await page.locator("#focus-line-3-name").fill("Events");
      await page.locator("#focus-line-3-revenue").fill("10000");
    },
  },
  {
    slug: "valuation-estimator",
    resultSelector: '.ayam-card[aria-live="polite"]',
    disclosureSelector: ".ayam-disclosure__toggle",
    complete: async (page) => {
      await page.locator("#ayi-valuation-revenue").fill("250000");
      await page.locator("#ayi-valuation-profit").fill("60000");
      await page.locator("#ayi-valuation-years").fill("4");
    },
  },
];

function formatViolations(violations) {
  return violations
    .map(
      (violation) =>
        `${violation.id} (${violation.impact ?? "unknown"}): ${violation.nodes
          .map((node) => node.target.join(" "))
          .join(", ")}`,
    )
    .join("\n");
}

async function keyboardCheck(page, slug) {
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });

  const focusableCount = await page.locator(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
  ).count();
  const visited = new Set();

  for (let index = 0; index < focusableCount + 2; index += 1) {
    await page.keyboard.press("Tab");
    const signature = await page.evaluate(() => {
      const element = document.activeElement;
      if (!(element instanceof HTMLElement)) return "";
      return [
        element.tagName,
        element.id,
        element.getAttribute("href") ?? "",
        element.getAttribute("aria-label") ?? "",
        element.textContent?.trim().slice(0, 80) ?? "",
      ].join("|");
    });
    if (signature) visited.add(signature);
  }

  if (
    ![...visited].some(
      (entry) => entry.startsWith("SUMMARY|") || entry.includes("|How Ayi worked this out"),
    )
  ) {
    throw new Error(`${slug}: math disclosure was not reachable by keyboard.`);
  }
}

const browser = await chromium.launch({ executablePath, headless: true });
let failed = false;

try {
  for (const scenario of scenarios) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const analyticsStatuses = [];
    page.on("response", (response) => {
      if (response.url().endsWith("/api/ayi-analytics")) analyticsStatuses.push(response.status());
    });

    await page.goto(`${baseUrl}/ayi/${scenario.slug}`, { waitUntil: "networkidle" });
    await scenario.complete(page);
    await page.locator(scenario.resultSelector ?? ".ayi-live-result").waitFor({ state: "visible" });
    await page.locator(scenario.disclosureSelector ?? ".ayi-math-disclosure summary").click();
    const nextStep = page.locator(".ayi-next-step a");
    if ((await nextStep.count()) > 0) await nextStep.focus();
    await page.waitForTimeout(100);

    await page.addScriptTag({ content: axeCore.source });
    const results = await page.evaluate(async () => globalThis.axe.run(document));

    if (results.violations.length > 0) {
      failed = true;
      console.error(`FAIL ${scenario.slug}\n${formatViolations(results.violations)}`);
    } else {
      console.log(`PASS ${scenario.slug}: axe found no violations`);
    }

    try {
      await keyboardCheck(page, scenario.slug);
      console.log(`PASS ${scenario.slug}: keyboard reached the disclosure`);
    } catch (error) {
      failed = true;
      console.error(`FAIL ${error.message}`);
    }

    if (analyticsStatuses.length === 0 || analyticsStatuses.some((status) => status !== 204)) {
      failed = true;
      console.error(
        `FAIL ${scenario.slug}: analytics responses were ${analyticsStatuses.join(", ") || "missing"}`,
      );
    } else {
      console.log(`PASS ${scenario.slug}: anonymous analytics endpoint returned 204`);
    }

    await page.close();
  }
} finally {
  await browser.close();
}

if (failed) process.exitCode = 1;
