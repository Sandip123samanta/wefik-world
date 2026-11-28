import { test, expect } from '@playwright/test';

const KEY_LINKS = [
  { name: 'Header Marketplace', selector: 'header nav a[href="/marketplace"]', expectedUrl: /\/marketplace/ },
  { name: 'Header Bundles', selector: 'header nav a[href="/bundles"]', expectedUrl: /\/bundles/ },
  { name: 'Header Freebies', selector: 'header nav a[href="/freebies"]', expectedUrl: /\/freebies/ },
  { name: 'Hero CTA', selector: 'main a[href="/marketplace"]', expectedUrl: /\/marketplace/ },
  { name: 'Hero Category', selector: 'main a[href="/marketplace?category=wordpress-themes"]', expectedUrl: /\/marketplace\?category=wordpress-themes/ },
  { name: 'Footer License', selector: 'footer a[href="/license"]', expectedUrl: /\/license/ },
];

test.describe('Home Page Navigation Regression', () => {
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
        const t0 = Date.now();
        await locator.click({ timeout: 2000 });
        await expect(page).toHaveURL(link.expectedUrl, { timeout: 2500 });
        expect(Date.now() - t0).toBeLessThan(2500);
        await expect(page.locator('main').first()).toBeVisible();
        expect(hydrationWarns).toEqual([]);
      });
    }
  }

  test('navigates under 4x CPU throttle and Slow 4G within 4000ms', async ({ page, context }) => {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
      latency: 150,
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const t0 = Date.now();
    await page.locator('header nav a[href="/marketplace"]').first().click({ timeout: 3000 });
    await expect(page).toHaveURL(/\/marketplace/, { timeout: 4000 });
    expect(Date.now() - t0).toBeLessThan(4000);
  });

  test('navigates with preloader skipped, reduced motion, keyboard Enter, and mobile tap', async ({ browser }) => {
    // 1. Reduced motion + skipped preloader + keyboard Enter
    const ctx1 = await browser.newContext({ reducedMotion: 'reduce' });
    const p1 = await ctx1.newPage();
    await p1.addInitScript(() => sessionStorage.setItem('wfk_intro_seen', 'true'));
    await p1.goto('/', { waitUntil: 'domcontentloaded' });
    const link = p1.locator('header nav a[href="/bundles"]').first();
    await link.focus();
    await p1.keyboard.press('Enter');
    await expect(p1).toHaveURL(/\/bundles/, { timeout: 2000 });
    await ctx1.close();

    // 2. Mobile viewport tap on Menu -> Marketplace
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const p2 = await ctx2.newPage();
    await p2.goto('/', { waitUntil: 'load' });
    await p2.locator('header button[aria-label="Open menu"]').tap();
    await p2.locator('[role="dialog"][aria-label="Navigation Menu"] button:has-text("Marketplace")').tap();
    await expect(p2).toHaveURL(/\/marketplace/, { timeout: 2500 });
    await ctx2.close();
  });
});
