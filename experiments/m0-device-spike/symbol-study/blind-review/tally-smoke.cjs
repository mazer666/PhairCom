const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined, args: ['--no-sandbox']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 680 }, offline: true });
    const unexpected = [];
    page.on('pageerror', error => unexpected.push(error.message));
    page.on('request', request => { if (/^https?:/.test(request.url())) unexpected.push(request.url()); });
    await page.goto(pathToFileURL(process.argv[2]).href);
    const grid = page.locator('#tile-grid');
    const tally = page.locator('#tally');
    const confirm = page.locator('#count-round');
    const place = () => grid.locator('.tile').filter({ hasText: 'Erwartete Bedeutung: Toilette als Ort' });
    const counts = format => tally.locator(`[data-format="${format}"] tr`)
      .filter({ hasText: 'Toilette als Ort' }).locator('td').allTextContents();
    const blind = async () => {
      assert(!await tally.isVisible());
      assert.equal(await grid.locator('select').count(), 0);
      assert(!/Toilette als Ort|Hilfe|Stopp/.test(await page.locator('body').innerText()));
    };
    await page.locator('[value=color]').check();
    await page.locator('#file-input').setInputFiles(process.argv[3]);
    await grid.locator('canvas').last().waitFor();
    await blind();
    await grid.locator('textarea').first().fill('SYNTHETIC_ANSWER');
    await page.locator('#reveal-button').click();
    assert(await confirm.isDisabled());
    await place().locator('select').selectOption('understood');
    await confirm.click();
    assert(await confirm.isDisabled());
    await confirm.dispatchEvent('click');
    assert.deepEqual(await counts('color'), ['1', '0']);
    assert.deepEqual(await counts('grayscale'), ['0', '0']);
    assert(!/SYNTHETIC_ANSWER/.test(await tally.innerText()));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await page.locator('#next-round').click();
    assert.equal(await grid.locator('textarea').count(), 0);
    assert(!/SYNTHETIC_ANSWER/.test(await page.locator('body').innerText()));
    await page.locator('[value=grayscale]').check();
    assert(await page.locator('#file-input').isDisabled());
    await page.locator('#start-round').click();
    await blind();
    await page.locator('#reveal-button').click();
    await place().locator('select').selectOption('confused');
    await confirm.click();
    assert.deepEqual(await counts('color'), ['1', '0']);
    assert.deepEqual(await counts('grayscale'), ['0', '1']);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);

    await page.locator('#restart-button').click();
    assert(!await tally.isVisible());
    await page.locator('[value=color]').check();
    await page.locator('#file-input').setInputFiles(process.argv[3]);
    await grid.locator('canvas').last().waitFor();
    await page.locator('#reveal-button').click();
    assert.deepEqual(await counts('color'), ['0', '0']);
    assert.deepEqual(await counts('grayscale'), ['0', '0']);
    await page.reload();
    assert(!await tally.isVisible());
    assert.equal(await grid.locator('textarea').count(), 0);
    assert.deepEqual(unexpected, []);
    console.log('PASS: offline color/grayscale tallies, human judgment, one count per round, sheet lock, no answer carry-over or persistence');
  } finally { await browser.close(); }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
