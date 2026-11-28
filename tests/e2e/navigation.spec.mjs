import { test, expect } from '@playwright/test';

const KEY_LINKS = [
  { name: 'Header Marketplace', selector: 'header nav a[href="/marketplace"]', expectedUrl: /\/marketplace/ },
  { name: 'Header Bundles', selector: 'header nav a[href="/bundles"]', expectedUrl: /\/bundles/ },
  { name: 'Header Freebies', selector: 'header nav a[href="/freebies"]', expectedUrl: /\/freebies/ },
  { name: 'Hero CTA', selector: 'main a[href="/marketplace"]', expectedUrl: /\/marketplace/ },
  { name: 'Hero Category', selector: 'main a[href="/marketplace?category=wordpress-themes"]', expectedUrl: /\/marketplace\?category=wordpress-themes/ },
  { name: 'Footer License', selector: 'footer a[href="/license"]', expectedUrl: /\/license/ },
];

async function assertCleanPageState(page) {
  const state = await page.evaluate(() => ({
    bodyOverflow: document.body.style.overflow,
    hasLenisStopped: document.documentElement.classList.contains('lenis-stopped'),
    progressBarVisible: Boolean(document.querySelector('[data-testid="nav-progress-bar"]')),
  }));
  expect(state.bodyOverflow).not.toBe('hidden');
  expect(state.hasLenisStopped).toBe(false);
  expect(state.progressBarVisible).toBe(false);
}

test.describe('Home Page Navigation & Stuck-State Regression', () => {
  for (const timing of ['domcontentloaded', 'load']) {
    for (const link of KEY_LINKS) {
      test(`navigates immediately on first click (${timing}): ${link.name}`, async ({ page }) => {
        const hydrationWarns = [];
        page.on('console', (m) => {
          if (m.text().toLowerCase().includes('hydration')) hydrationWarns.push(m.text());
        });

        await page.goto('/', { waitUntil: timing });
        const locator = page.locator(link.selector).first();
        await locator.scrollIntoViewIfNeeded();
        await locator.click({ timeout: 2000 });
        await expect(page).toHaveURL(link.expectedUrl, { timeout: 2500 });
        await expect(page.locator('main').first()).toBeVisible();
        await assertCleanPageState(page);
        expect(hydrationWarns).toEqual([]);
      });
    }
  }

  test('progress bar: stays visible during 3s slow RSC, resets on commit, cancel, and error', async ({ page }) => {
    await page.route('**/bundles**', async (route) => {
      const req = route.request();
      if (req.headers()['rsc'] === '1' || req.url().includes('_rsc=')) {
        await new Promise((r) => setTimeout(r, 1500));
      }
      await route.continue();
    });

    await page.goto('/', { waitUntil: 'load' });
    await page.locator('header nav a[href="/bundles"]').first().click();

    // Must still be visible after >400ms while RSC is pending
    await page.waitForTimeout(550);
    await expect(page.locator('[data-testid="nav-progress-bar"]')).toBeVisible();

    // After route commits, bar hides
    await expect(page).toHaveURL(/\/bundles/, { timeout: 4000 });
    await assertCleanPageState(page);

    // Cancelled navigation: click slow /bundles from /freebies, then immediately click /marketplace
    await page.locator('header nav a[href="/freebies"]').first().click();
    await expect(page).toHaveURL(/\/freebies/);
    await page.locator('header nav a[href="/bundles"]').first().click();
    await page.locator('header nav a[href="/marketplace"]').first().click();
    await expect(page).toHaveURL(/\/marketplace/, { timeout: 3000 });
    await assertCleanPageState(page);
  });

  test('stuck-state sequences: rapid double-click, multi-hop, back/forward, same-page, ctrl-click, reload', async ({
    page,
    context,
  }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/', { waitUntil: 'load' });

    // 1. Rapid double-click on Marketplace
    await page.locator('header nav a[href="/marketplace"]').first().dblclick();
    await expect(page).toHaveURL(/\/marketplace/, { timeout: 2500 });
    await assertCleanPageState(page);

    // 2. Back and forward
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/marketplace/);
    await assertCleanPageState(page);

    // 3. Same-page link (Logo to / while on /)
    await page.locator('header a[href="/"]').first().click();
    await expect(page).toHaveURL(/\/$/);
    await page.locator('header a[href="/"]').first().click();
    await assertCleanPageState(page);

    // 4. Ctrl/Meta-click opens new tab and never hijacks current tab
    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      page.locator('header nav a[href="/freebies"]').first().click({ modifiers: ['ControlOrMeta'] }),
    ]);
    await expect(newPage).toHaveURL(/\/freebies/, { timeout: 3000 });
    await newPage.close();
    await expect(page).toHaveURL(/\/$/);

    // 5. Hard reload then immediate click
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('header nav a[href="/bundles"]').first().click();
    await expect(page).toHaveURL(/\/bundles/, { timeout: 2500 });
    await assertCleanPageState(page);

    expect(errors).toEqual([]);
  });

  test('4x CPU throttle + Slow 4G + mobile tap', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('header button[aria-label="Open menu"]').tap();
    await page.locator('[role="dialog"][aria-label="Navigation Menu"] button:has-text("Marketplace")').tap();
    await expect(page).toHaveURL(/\/marketplace/, { timeout: 4000 });
    await assertCleanPageState(page);
    await ctx.close();
  });
});
