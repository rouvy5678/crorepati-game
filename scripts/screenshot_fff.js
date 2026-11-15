const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Skip intro or enter host
  try {
    const enterHost = await page.$('text=Enter as Host');
    if (enterHost) await enterHost.click();
    await page.waitForTimeout(2000);
  } catch(e) {}

  // Try to start FFF
  try {
    const startFFFBtn = await page.$('button');
    const buttons = await page.$$('button');
    for (const btn of buttons) {
      const txt = await btn.innerText().catch(() => '');
      if (txt.includes('Start FFF') || txt.includes('FFF')) {
        await btn.click();
        break;
      }
    }
    await page.waitForTimeout(1500);
  } catch(e) {}

  await page.screenshot({ path: 'public/screenshots/fff_host_1920.png' });
  console.log('1920x1080 done');

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'public/screenshots/fff_host_1366.png' });
  console.log('1366x768 done');

  await browser.close();
})().catch(console.error);
