import { test, expect } from '@playwright/test';

test('every visitor is measured without being asked, and the footer switches it off for good', async ({ page }) => {
  await page.route('**/metrics/**', route => route.fulfill({ body: '', contentType: 'text/javascript' }));
  const capi: string[] = [];
  await page.route('**/api/capi', route => { capi.push(route.request().postDataJSON().event_name); return route.fulfill({ json: { ok: true } }); });
  await page.route('**/api/concierge/session', route => route.fulfill({ json: { leadConfigured: true } }));
  const last = () => page.evaluate(() => { const rows = (window.dataLayer || []).map(entry => entry as IArguments).filter(e => e[0] === 'consent'); return rows.at(-1)?.[2]; });
  const views = () => page.evaluate(() => (window.dataLayer || []).filter(e => 'event' in e && e.event === 'page_view' && typeof e.event_id === 'string').length);
  const on = { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' };
  const off = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  for (const path of ['/', '/kontakt.html', '/uslovi.html', '/znanje/koliko-kosta-seo-optimizacija-bih/']) {
    capi.length = 0;
    await page.goto(path);
    await expect.poll(views, { message: path }).toBe(1);
    expect(await last(), path).toMatchObject(on);
    await expect.poll(() => capi, { message: path }).toEqual(['page_view']);
    await expect(page.locator('.dx-consent, .dx-consent-bar, #dx-consent-bar')).toHaveCount(0);
  }
  await page.mouse.wheel(0, 200);
  await expect(page.locator('script[src="/metrics/?id=GTM-MRZ2SZT7"]')).toHaveCount(1);
  // Switching it off on a static page holds here, on the next page and on the homepage.
  await page.goto('/uslovi.html');
  await page.locator('.dx-cookie-settings').first().click();
  await page.locator('.dx-consent [data-consent="denied"]').click();
  await expect(page.locator('.dx-consent')).toHaveCount(0);
  expect(await last()).toMatchObject(off);
  for (const path of ['/znanje/koliko-kosta-seo-optimizacija-bih/', '/']) {
    await page.goto(path);
    capi.length = 0;
    await expect.poll(views).toBe(1);
    expect(await last(), path).toMatchObject(off);
    await page.waitForTimeout(400);
    expect(capi, path).toEqual([]);
  }
  // The dialog on site-bundle pages does the same.
  await page.evaluate(() => localStorage.removeItem('dx-consent'));
  await page.goto('/kontakt.html');
  expect(await last()).toMatchObject(on);
  await page.locator('#cookie-preferences').click();
  await page.locator('#consent-dialog [data-consent="denied"]').click();
  expect(await last()).toMatchObject(off);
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
  await expect(page.locator('#dx-consent-bar')).toHaveCount(0);
  await page.locator('#cookie-preferences').click();
  await page.locator('#consent-dialog [data-consent="granted"]').click();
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
