import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendLogPath = path.resolve(__dirname, '..', '.backend.log');

async function readOtpForPhone(phoneNumber, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  const regex = new RegExp(`Mock OTP for ${phoneNumber} is: (\\d{4})`, 'g');
  while (Date.now() < deadline) {
    if (fs.existsSync(backendLogPath)) {
      const content = fs.readFileSync(backendLogPath, 'utf8');
      let match;
      let latest = null;
      while ((match = regex.exec(content)) !== null) {
        latest = match[1];
      }
      if (latest) return latest;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for mock OTP in ${backendLogPath}`);
}

async function assertAccessible(page, contextName) {
  await page.waitForFunction(() =>
    document.getAnimations().every((anim) => anim.playState !== 'running' || anim.effect?.getComputedTiming()?.iterations === Infinity)
  ).catch(() => {});
  await page.waitForTimeout(350);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const seriousOrCritical = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  expect(
    seriousOrCritical,
    `Accessibility violations on ${contextName}: ${JSON.stringify(seriousOrCritical, null, 2)}`
  ).toEqual([]);
}

test.describe('SFit Full End-to-End User Journey, Auth, Accessibility & Performance', () => {
  test('catalog -> try-on studio -> OTP login -> checkout -> persisted order history + axe & timing checks', async ({
    page
  }) => {
    // 1. Load Catalog and verify performance timing
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Virtually Wear/i })).toBeVisible();
    await expect(page.getByText('HIGHLANDER Men Slim Fit Navy Shirt')).toBeVisible();

    const navTiming = await page.evaluate(() => {
      const [entry] = performance.getEntriesByType('navigation');
      return entry
        ? {
            ttfb: entry.responseStart - entry.requestStart,
            domContentLoaded: entry.domContentLoadedEventEnd
          }
        : null;
    });
    expect(navTiming).not.toBeNull();
    expect(navTiming.ttfb).toBeLessThan(1500);
    expect(navTiming.domContentLoaded).toBeLessThan(10000);

    // Accessibility check on Catalog
    await assertAccessible(page, 'Catalog');

    // Keyboard interaction check: open & close Chatbot via keyboard/Escape
    const chatBtn = page.getByRole('button', { name: /SFit Fashion Assistant/i });
    await chatBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: /SFit AI Stylist/i })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: /SFit AI Stylist/i })).toBeHidden();

    // 2. Security check: unauthenticated /checkout redirects to /login
    await page.goto('/checkout');
    await expect(page).toHaveURL(/\/login$/);
    await assertAccessible(page, 'Login');

    // 3. Return to Catalog, pick a garment, capture sample photo, run Try-On (mock Replicate)
    await page.goto('/');
    await page.getByRole('button', { name: /Try On This Garment/i }).first().click();
    await expect(page).toHaveURL(/\/capture$/);
    await assertAccessible(page, 'BodyCapture');

    await page.getByRole('button', { name: /Sample Photo/i }).click();
    await page.getByRole('button', { name: /Drape Outfit on My Photo/i }).click();

    await expect(page).toHaveURL(/\/result$/, { timeout: 15000 });
    await expect(page.getByRole('heading', { name: /Garment Draped on Your Photo/i })).toBeVisible();
    await assertAccessible(page, 'FitResult');

    // 4. Add to Bag & proceed -> redirected to /login because not yet signed in
    await page.getByRole('button', { name: /Add Size .* to Bag & Checkout/i }).click();
    await expect(page).toHaveURL(/\/login$/, { timeout: 10000 });

    // 5. Complete real OTP authentication against backend-spring
    const testPhone = '9876543210';
    await page.getByLabel(/Mobile Number/i).fill(testPhone);
    await page.getByRole('button', { name: /Send Verification OTP/i }).click();

    const otpInput = page.getByLabel(/4-Digit OTP Code/i);
    await expect(otpInput).toBeVisible();
    const otp = await readOtpForPhone(testPhone);
    await otpInput.fill(otp);
    await page.getByRole('button', { name: /Verify & Continue/i }).click();

    // 6. Redirected back to /checkout -> verify GST & place order -> persisted in H2 DB
    await expect(page).toHaveURL(/\/checkout$/);
    await assertAccessible(page, 'Checkout');

    await page.getByRole('button', { name: /Pay ₹806 & Place Order/i }).click();
    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toBeVisible();
    await expect(confirmDialog).toContainText('Order Confirmed!');
    const orderIdText = await confirmDialog.locator('span.font-mono').textContent();
    expect(orderIdText).toMatch(/^SF-IND-\d{6}$/);

    // 7. Navigate to protected /orders page and confirm the order was persisted in DB
    await page.getByRole('button', { name: /View My Orders/i }).click();
    await expect(page).toHaveURL(/\/orders$/);
    await expect(page.getByText(orderIdText.trim())).toBeVisible();
    await assertAccessible(page, 'Orders');
  });
});
