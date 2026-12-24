import { test, expect, type Page } from '@playwright/test';

// /api/lead is always mocked here: these tests must never send a real enquiry.
async function open(page: Page, path: string, reply: { status: number; json: unknown }) {
  const posts: Record<string, unknown>[] = [];
  await page.route('**/metrics/**', route => route.fulfill({ body: '', contentType: 'text/javascript' }));
  await page.route('**/api/capi', route => route.fulfill({ json: { ok: true } }));
  await page.route('**/api/lead', route => { posts.push(route.request().postDataJSON()); return route.fulfill(reply); });
  await page.goto(path);
  return posts;
}
async function fill(page: Page) {
  const form = page.locator('form[data-service-form]');
  await form.locator('[name=ime]').fill('Test Visitor');
  await form.locator('[name=email]').fill('qa@example.com');
  await form.locator('[name=vrsta_snimka]').selectOption({ index: 1 });
  await form.locator('[name=poruka]').fill('Two-day conference.');
  return form;
}
const leads = (page: Page) => page.evaluate(() => (window.dataLayer || []).filter(e => 'event' in e && e.event === 'generate_lead').length);

test('service enquiry needs consent, posts once and reports success', async ({ page }) => {
  const posts = await open(page, '/usluge/content-engine/', { status: 200, json: { ok: true } });
  const form = await fill(page);
  await form.locator('[type=submit]').click();
  expect(posts).toHaveLength(0);
  await form.locator('[name=consent]').check();
  await form.locator('[type=submit]').click();
  await expect(form.locator('[data-form-status]')).toHaveText(/upit je primljen/);
  await expect(form.locator('[name=ime]')).toHaveValue('');
  expect(posts).toHaveLength(1);
  expect(posts[0]).toMatchObject({ ime: 'Test Visitor', email: 'qa@example.com', usluga: 'Content Engine', izvor: 'content-engine', locale: 'bs', vrsta_snimka: 'Konferencija', website: '' });
  await expect.poll(() => leads(page)).toBe(1);
});

for (const [path, message] of [['/en/usluge/content-engine/', /was not sent/], ['/de/usluge/content-engine/', /nicht gesendet/]] as const) {
  test(`failed delivery keeps the text and offers e-mail: ${path}`, async ({ page }) => {
    await open(page, path, { status: 503, json: { ok: false, fallback: true } });
    const form = await fill(page);
    await form.locator('[name=consent]').check();
    await form.locator('[type=submit]').click();
    await expect(form.locator('[data-form-error]')).toHaveText(message);
    await expect(form.locator('[data-form-error] a')).toHaveAttribute('href', /^mailto:/);
    await expect(form.locator('[name=ime]')).toHaveValue('Test Visitor');
    await expect(form.locator('[type=submit]')).toBeEnabled();
    expect(await leads(page)).toBe(0);
  });
}
