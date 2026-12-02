import { test, expect } from '@playwright/test';

test('analytics-only consent survives navigation to a knowledge page', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/**', route => route.fulfill({ body: '' }));
  await page.goto('/kontakt.html');
  await page.locator('#dx-consent-bar [data-consent="analytics"]').click();
  await page.goto('/znanje/koliko-kosta-seo-optimizacija-bih/');
  expect(await page.evaluate(() => localStorage.getItem('dx-consent'))).toBe('analytics');
  const updates = await page.evaluate(() => (window.dataLayer || []).map(entry => entry as IArguments)
    .filter(entry => entry[0] === 'consent' && entry[1] === 'update').map(entry => entry[2]));
  expect(updates.length).toBeGreaterThan(0);
  for (const update of updates) {
    expect(update.analytics_storage).toBe('granted');
    expect(update.ad_storage).not.toBe('granted');
    expect(update.ad_personalization).not.toBe('granted');
    expect(update.ad_user_data).not.toBe('granted');
  }
  await expect(page.locator('.dx-consent')).toHaveCount(0);
});

test('one lead event follows confirmed delivery and contains no submitted contact fields', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('dx-consent', 'analytics'));
  await page.route('https://www.googletagmanager.com/**', route => route.fulfill({ body: '' }));
  await page.route('**/api/concierge/session', route => route.fulfill({ json: { leadConfigured: true } }));
  let result = 'received';
  const ids: string[] = [];
  await page.route('**/api/lead', route => {
    ids.push(route.request().postDataJSON().submissionId);
    return route.fulfill({ json: { status: result, message: 'QA ' + result } });
  });
  await page.goto('/kontakt.html');
  await page.locator('[data-strategy]:visible').first().click();
  const form = page.locator('#lead-form');
  await form.locator('[name=name]').fill('Test Visitor');
  await form.locator('[name=email]').fill('qa@example.com');
  await form.locator('[name=summary]').fill('A test proposal for our website.');
  await form.locator('[name=consent]').check();
  const submit = form.locator('[type=submit]');
  const events = () => page.evaluate(() => (window.dataLayer || []).filter(e => 'event' in e && e.event === 'generate_lead'));
  await submit.click();
  await expect(page.locator('#lead-status')).toHaveText('QA received');
  expect(await events()).toHaveLength(0);
  result = 'webhook_accepted';
  await submit.click();
  await expect(page.locator('#lead-status')).toHaveText('QA webhook_accepted');
  await submit.click();
  await expect.poll(() => ids.length).toBe(3);
  await expect(submit).toBeEnabled();
  expect(new Set(ids).size).toBe(1);
  const leads = await events();
  expect(leads).toHaveLength(1);
  expect(JSON.stringify(leads)).not.toMatch(/qa@example|Test Visitor|test proposal/);
});

test('service pricing table scrolls inside the mobile viewport', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/usluge/izrada-web-stranica/');
  await expect(page.locator('.dx-service-answer table')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
