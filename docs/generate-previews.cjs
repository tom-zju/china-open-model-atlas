// Render the actual built website for the README.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..', 'dist');
const output = path.join(__dirname, 'images');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml'};

async function main() {
  assert(fs.existsSync(path.join(root, 'index.html')), 'Build the website first.');
  fs.mkdirSync(output, {recursive: true});
  const server = http.createServer((req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
    const filename = path.resolve(root, name);
    if (!filename.startsWith(root + path.sep)) {res.writeHead(403); return res.end();}
    fs.readFile(filename, (error, body) => {
      if (error) {res.writeHead(404); return res.end();}
      res.writeHead(200, {'Content-Type':types[path.extname(filename)] || 'application/octet-stream'});
      res.end(body);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({headless: true, ...(process.env.MODEL_ATLAS_BROWSER_CHANNEL ? {channel: process.env.MODEL_ATLAS_BROWSER_CHANNEL} : {})});
    const page = await browser.newPage({viewport:{width:1680, height:1200}, deviceScaleFactor:1, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const base = `http://127.0.0.1:${server.address().port}/`;
    const captures = [
      {name:'evolution-panorama.png', hash:'#overview?model=ds-v3&scope=key&family=all&branches=1', selector:'.evo-map', columns:6},
      {name:'deepseek-architecture.png', hash:'#architecture?model=ds-v41', selector:'.architecture-panorama', columns:7},
      {name:'qwen-architecture.png', hash:'#architecture?model=qwen4', selector:'.architecture-panorama', columns:7},
      {name:'kimi-architecture.png', hash:'#architecture?model=kimi-k3', selector:'.architecture-panorama', columns:5},
      {name:'glm-architecture.png', hash:'#architecture?model=glm53flash', selector:'.architecture-panorama', columns:6},
      {name:'minimax-architecture.png', hash:'#architecture?model=minimaxm4', selector:'.architecture-panorama', columns:4},
      {name:'mimo-architecture.png', hash:'#architecture?model=mimoflash', selector:'.architecture-panorama', columns:2}
    ];
    const capturesMetadata = [];
    for (const capture of captures) {
      await page.goto(base + capture.hash);
      await page.waitForSelector(capture.selector);
      await page.evaluate(() => document.fonts.ready);
      if (capture.name === 'evolution-panorama.png') {
        assert.equal(await page.locator('.evo-lane').count(), capture.columns);
        assert(await page.locator('.evo-map-scroll').evaluate(e => e.scrollWidth <= e.clientWidth + 1), 'Panorama must show all nodes.');
      } else {
        assert.equal(await page.locator('[data-arch-stage]').count(), capture.columns);
        assert(await page.locator('.architecture-scroll').evaluate(e => e.scrollWidth <= e.clientWidth + 1), 'All architecture columns must be visible.');
      }
      await page.locator(capture.selector).screenshot({path:path.join(output, capture.name)});
      capturesMetadata.push({file:capture.name, route:capture.hash, width:1680, source:'actual built website'});
    }
    assert.deepEqual(errors, []);
    const parameterReview=await page.evaluate(()=>window.ATLAS.parameterReview.updated);
    fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify({edition:'V6.2', snapshot:'2026-12-06', parameterReview, generatedAt:new Date().toISOString(), captures:capturesMetadata}, null, 2) + '\n');
    console.log('Saved seven complete website panoramas to docs/images.');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}
main().catch(error => {console.error(error.stack); process.exitCode = 1;});
