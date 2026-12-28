import { test, expect } from '@playwright/test';

test('optional storage starts denied with a first-visit cookie bar, GTM through the first-party gateway', async ({ page }) => {
  await page.route('**/metrics/**', route => route.fulfill({ body: '', contentType: 'text/javascript' }));
  await page.route('**/api/capi', route => route.fulfill({ json: { ok: true } }));
  await page.goto('/kontakt.html');
  await page.goto('/znanje/koliko-kosta-seo-optimizacija-bih/');
  const defaults = await page.evaluate(() => (window.dataLayer || []).map(entry => entry as IArguments)
    .filter(entry => entry[0] === 'consent' && entry[1] === 'default').map(entry => entry[2]));
  expect(defaults).toHaveLength(1);
  expect(defaults[0]).toMatchObject({ analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  await expect(page.locator('.dx-consent, #dx-consent-bar')).toHaveCount(1);
  expect(await page.evaluate(() => (window.dataLayer || []).some(e => 'event' in e && e.event === 'page_view'))).toBe(false);
  await page.locator('.dx-consent [data-consent="analytics"], #dx-consent-bar [data-consent="analytics"]').click();
  await expect.poll(() => page.evaluate(() => (window.dataLayer || []).some(e => 'event' in e && e.event === 'page_view' && typeof e.event_id === 'string'))).toBe(true);
  await page.mouse.wheel(0, 200);
  await expect(page.locator('script[src="/metrics/?id=GTM-MRZ2SZT7"]')).toHaveCount(1);
});

test('one lead event follows confirmed delivery and contains no submitted contact fields', async ({ page }) => {
  await page.route('**/metrics/**', route => route.fulfill({ body: '', contentType: 'text/javascript' }));
  await page.route('**/api/capi', route => route.fulfill({ json: { ok: true } }));
  await page.route('**/api/concierge/session', route => route.fulfill({ json: { leadConfigured: true } }));
  let result = 'received';
  const ids: string[] = [];
  await page.route('**/api/lead', route => {
    ids.push(route.request().postDataJSON().submissionId);
    return route.fulfill({ json: { status: result, message: 'QA ' + result } });
  });
  await page.goto('/kontakt.html');
  await page.locator('#dx-consent-bar [data-consent="analytics"]').click();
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
