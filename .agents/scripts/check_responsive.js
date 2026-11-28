const path = require('path');
const fs = require('fs');

let chromium;
try {
  ({ chromium } = require('/home/thnh/.nvm/versions/node/v24.18.0/lib/node_modules/@playwright/mcp/node_modules/playwright'));
} catch (e) {
  ({ chromium } = require('playwright'));
}

const VIEWPORTS = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 }
];

async function checkResponsive(url, outputDir) {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const results = [];

  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height }
    });

    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(500);

      const overflowElements = await page.evaluate(() => {
        const docWidth = document.documentElement.clientWidth;
        const elements = Array.from(document.querySelectorAll('*'));
        const overflowing = [];

        for (const el of elements) {
          const rect = el.getBoundingClientRect();
          if (rect.right > docWidth + 1) {
            overflowing.push({
              tag: el.tagName.toLowerCase(),
              className: typeof el.className === 'string' ? el.className : '',
              id: el.id || '',
              overflowBy: Math.round(rect.right - docWidth),
              rect: {
                width: Math.round(rect.width),
                right: Math.round(rect.right)
              }
            });
          }
        }
        return overflowing.slice(0, 5);
      });

      const screenshotPath = path.join(outputDir, `${vp.name}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });

      results.push({
        viewport: vp.name,
        width: vp.width,
        height: vp.height,
        screenshot: screenshotPath,
        overflowCount: overflowElements.length,
        overflowElements
      });
    } catch (err) {
      results.push({
        viewport: vp.name,
        error: err.message
      });
    } finally {
      await page.close();
    }
  }

  await browser.close();
  return results;
}

const targetUrl = process.argv[2] || 'http://localhost:3100';
const outDir = process.argv[3] || '/tmp/responsive-reports';

checkResponsive(targetUrl, outDir).then(results => {
  console.log(JSON.stringify(results, null, 2));
}).catch(err => {
  console.error(err);
  process.exit(1);
});
