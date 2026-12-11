const { chromium } = require('playwright'), assert = require('node:assert/strict');
const origin = process.env.ATLAS_ORIGIN || 'http://127.0.0.1:5190';
(async () => {
 const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
 try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } }), errors = [];
  page.setDefaultTimeout(300000); page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin+'/#/project-builder/directory-82/workshop');
  await page.waitForFunction(() => window.__recycling82Assembly);
  assert.equal(await page.locator('.rv82-study > header h1').count(), 0);
  assert.equal(await page.locator('.rv82-study > header h2').innerText(), 'Read. Route. Recycle.');
  assert(await page.locator('.rv82-manual-details').isHidden());
  const focus = page.getByRole('button', { name: 'Focus selected part', exact: true });
  if (!await page.evaluate(() => window.__recycling82Assembly.settled)) assert(await focus.isDisabled());
  const finish = page.getByRole('button', { name: 'Finish placement', exact: true });
  if (await finish.isEnabled()) {
   try { await finish.click({ timeout: 3000 }); }
   catch (error) {
    // Natural completion may disable this button between the eligibility read
    // and its click. Admit that case only after observing the completed clock.
    if (error.name !== 'TimeoutError' || !await page.evaluate(() => window.__recycling82Assembly.settled) || !await finish.isDisabled()) throw error;
   }
  }
  await page.waitForFunction(() => window.__recycling82Assembly.settled);
  assert(await focus.isEnabled());
  const details = page.getByRole('article', { name: 'Selected component explanation', exact: true });
  assert(await details.isVisible());
  assert(await page.evaluate(() => !!(document.querySelector('.rv82-part-details').compareDocumentPosition(document.querySelector('.rv82-assembly')) & Node.DOCUMENT_POSITION_FOLLOWING)));
  await page.getByRole('button', { name: 'Zoom to this part', exact: true }).click();
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.textContent === 'Focus selected part' && b.getAttribute('aria-pressed') === 'true'));
  await page.getByRole('button', { name: 'Back to full model', exact: true }).click();
  assert.equal(await details.count(), 0); assert(await focus.isDisabled());
  await page.waitForFunction(() => [...document.querySelectorAll('.rv82-label')].every(label => !label.textContent.trim() || label.hidden || label.getBoundingClientRect().width === 0));
  assert.equal(await page.evaluate(() => window.__recycling82Assembly.stage), 0);
  await page.locator('.rv82-stage').scrollIntoViewIfNeeded(); await page.screenshot({ path: '/tmp/recycling82-presentation-desktop.png' });
  await page.setViewportSize({ width: 390, height: 900 });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert(await page.locator('.rv82-manual-details').isHidden());
  await page.locator('.rv82-stage').scrollIntoViewIfNeeded(); await page.screenshot({ path: '/tmp/recycling82-presentation-phone.png' });
  assert.deepEqual(errors, []);
  console.log('PASS embedded heading hierarchy, first selected-part explanation, placement focus lock, full-model return, no hidden-part overview labels, hidden assembly controls and desktop/phone layout');
 } finally { await browser.close(); console.log('Browser closed'); }
})().catch(error => { console.error(error); process.exitCode = 1; });
