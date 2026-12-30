import { test, expect } from '@playwright/test';

const region = (page: import('@playwright/test').Page, value: 'ask' | 'open') => page.context().addCookies([{ name: 'dx_region', value, url: test.info().project.use.baseURL! }]);

test('a visitor from the EU, or of unknown country, is asked first and measured only after agreeing', async ({ page }) => {
  await page.route('**/metrics/**', route => route.fulfill({ body: '', contentType: 'text/javascript' }));
  const capi: string[] = [];
  await page.route('**/api/capi', route => { capi.push(route.request().postDataJSON().event_name); return route.fulfill({ json: { ok: true } }); });
  await page.route('**/api/concierge/session', route => route.fulfill({ json: { leadConfigured: true } }));
  await page.route('**/empty-test-page', route => route.fulfill({ body: '<title>empty</title>', contentType: 'text/html' }));
  const views = () => page.evaluate(() => (window.dataLayer || []).filter(e => 'event' in e && e.event === 'page_view').length);
  const granted = () => page.evaluate(() => (window.dataLayer || []).map(entry => entry as IArguments).filter(e => e[0] === 'consent' && e[1] === 'update').at(-1)?.[2]);
  for (const known of [false, true]) for (const path of ['/kontakt.html', '/uslovi.html', '/']) {
    // A new visitor: nothing saved from the round before.
    await page.goto('/empty-test-page');
    await page.evaluate(() => localStorage.clear());
    await page.context().clearCookies();
    if (known) await region(page, 'ask');
    capi.length = 0;
    await page.goto(path);
    const bar = page.locator('.dx-consent, #dx-consent-bar');
    await expect(bar, path).toHaveCount(1);
    await page.waitForTimeout(400);
    expect(await views(), path).toBe(0);
    expect(await granted(), path).toBeUndefined();
    expect(capi, path).toEqual([]);
    expect(await page.evaluate(() => [localStorage.getItem('dx_vid'), localStorage.getItem('dx_attribution'), document.cookie.includes('_fbp')]), path).toEqual([null, null, false]);
    await bar.locator('[data-consent="all"]').click();
    await expect(bar).toHaveCount(0);
    await expect.poll(views).toBe(1);
    expect(await granted()).toMatchObject({ analytics_storage: 'granted', ad_storage: 'granted' });
    await expect.poll(() => capi).toEqual(['page_view']);
  }
  // Agreed once: not asked again.
  await page.goto('/uslovi.html');
  await expect.poll(views).toBe(1);
  await expect(page.locator('.dx-consent')).toHaveCount(0);
});

test('a visitor from elsewhere is measured without being asked, and the footer switches it off for good', async ({ page }) => {
  await region(page, 'open');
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
