import { test, expect } from "@playwright/test";

const TIMER_URL = "/timer.html";
// Config: Work 0:03, Rest 0:02, 1 round
const ENCODED_CONFIG =
  "eyJpbnRlcnZhbHMiOlt7Im5hbWUiOiJXb3JrIiwibWludXRlcyI6MCwic2Vjb25kcyI6M30seyJuYW1lIjoiUmVzdCIsIm1pbnV0ZXMiOjAsInNlY29uZHMiOjJ9XSwicm91bmRzIjoxfQ";

// Rows = header + data rows
const HEADER_ROWS = 1;

test.describe("Timer Page", () => {
  test("loads with default pre-filled configuration", async ({ page }) => {
    await page.goto(TIMER_URL);
    await expect(page.locator(".timer-tab.active")).toHaveText("Configure");
    await expect(page.locator('a[href="timer.html"]')).toHaveClass(/active/);
    await expect(page.locator(".interval-row")).toHaveCount(3 + HEADER_ROWS);
    await expect(page.locator("input.interval-input-name").first()).toHaveValue(
      "Interval 1",
    );
    await expect(page.locator(".interval-header")).toHaveCount(1);
  });

  test("add and remove intervals", async ({ page }) => {
    await page.goto(TIMER_URL);
    await page.click("#add-interval");
    await expect(page.locator(".interval-row")).toHaveCount(4 + HEADER_ROWS);

    await page.locator(".interval-remove-btn").first().click();
    await expect(page.locator(".interval-row")).toHaveCount(3 + HEADER_ROWS);
  });

  test("shows validation errors for zero-duration intervals", async ({
    page,
  }) => {
    await page.goto(TIMER_URL);
    // Clear seconds on first interval to make it zero-duration
    const secInput = page.locator("input.interval-input-number").nth(1);
    await secInput.fill("0");
    await page.click("#start-timer");
    await expect(page.locator("#timer-errors")).toContainText(
      "at least 1 second",
    );
  });

  test("starts timer with valid configuration", async ({ page }) => {
    await page.goto(`${TIMER_URL}?config=${ENCODED_CONFIG}`);
    await page.click("#start-timer");
    await expect(page.locator("#tab-running")).toHaveClass(/active/);
    await expect(page.locator("#current-interval-name")).toHaveText("Work");
    await expect(page.locator("#countdown-display")).toContainText("00:0");
  });

  test("pause toggles to resume", async ({ page }) => {
    await page.goto(`${TIMER_URL}?config=${ENCODED_CONFIG}`);
    await page.click("#start-timer");

    await page.click("#btn-pause");
    await expect(page.locator("#btn-pause")).toHaveText("Resume");

    await page.click("#btn-pause");
    await expect(page.locator("#btn-pause")).toHaveText("Pause");
  });

  test("skip advances to next interval", async ({ page }) => {
    await page.goto(`${TIMER_URL}?config=${ENCODED_CONFIG}`);
    await page.click("#start-timer");
    await expect(page.locator("#current-interval-name")).toHaveText("Work");

    await page.click("#btn-skip");
    await expect(page.locator("#current-interval-name")).toHaveText("Rest");
  });

  test("restart resets countdown", async ({ page }) => {
    await page.goto(`${TIMER_URL}?config=${ENCODED_CONFIG}`);
    await page.click("#start-timer");
    await page.waitForTimeout(1500);
    await page.click("#btn-restart");
    await expect(page.locator("#countdown-display")).toHaveText("00:03");
  });

  test("stop returns to configure tab", async ({ page }) => {
    await page.goto(`${TIMER_URL}?config=${ENCODED_CONFIG}`);
    await page.click("#start-timer");

    page.on("dialog", (d) => d.accept());
    await page.click("#btn-stop");
    await expect(page.locator("#tab-configure")).toHaveClass(/active/);
  });

  test("loads configuration from URL", async ({ page }) => {
    await page.goto(`${TIMER_URL}?config=${ENCODED_CONFIG}`);
    const names = page.locator("input.interval-input-name");
    await expect(names).toHaveCount(2);
    await expect(names.first()).toHaveValue("Work");
    await expect(names.nth(1)).toHaveValue("Rest");
  });

  test("copy link shows confirmation", async ({ page, browserName }) => {
    test.skip(
      browserName !== "chromium",
      "Clipboard permissions only supported in Chromium",
    );
    const context = page.context();
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`${TIMER_URL}?config=${ENCODED_CONFIG}`);
    await page.click("#copy-link");
    await expect(page.locator("#copy-confirmation")).toHaveText("Copied!");
  });

  test("presentation mode shows overlay with upcoming intervals", async ({
    page,
  }) => {
    await page.goto(`${TIMER_URL}?config=${ENCODED_CONFIG}`);
    await page.click("#start-timer");

    await page.click("#btn-presentation");
    await expect(page.locator("#presentation-overlay")).toHaveClass(/active/);
    await expect(page.locator("#presentation-interval-name")).not.toBeEmpty();
    await expect(page.locator("#presentation-countdown")).not.toBeEmpty();
    await expect(page.locator("#presentation-upcoming")).toBeVisible();

    await page.click("#presentation-exit");
    await expect(page.locator("#presentation-overlay")).not.toHaveClass(
      /active/,
    );
  });

  test("dark mode toggle works on timer page", async ({ page }) => {
    await page.goto(TIMER_URL);
    const toggle = page.locator("#theme-toggle");
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await toggle.click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  });

  test("timer completes and shows complete message", async ({ page }) => {
    const shortConfig = {
      intervals: [{ name: "Quick", minutes: 0, seconds: 2 }],
      rounds: 1,
    };
    const encoded = Buffer.from(JSON.stringify(shortConfig))
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    await page.goto(`${TIMER_URL}?config=${encoded}`);
    await page.click("#start-timer");
    await expect(page.locator("#current-interval-name")).toHaveText(
      "Complete!",
      { timeout: 5000 },
    );
  });

  test("typing in interval name preserves focus", async ({ page }) => {
    await page.goto(TIMER_URL);
    const nameInput = page.locator("input.interval-input-name").first();
    await nameInput.click();
    await nameInput.fill("");
    await nameInput.type("My Workout");
    await expect(nameInput).toHaveValue("My Workout");
    await expect(nameInput).toBeFocused();
  });
});
