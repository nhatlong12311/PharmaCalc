// node scripts/check-portfolio.cjs <staging root containing pharmacalc/>
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {createReadStream} = require('node:fs');
const {createServer} = require('node:http');
const {extname, join} = require('node:path');
const {chromium} = require('playwright-core');

const types = {'.html':'text/html; charset=utf-8', '.json':'application/json',
  '.webmanifest':'application/manifest+json', '.png':'image/png', '.js':'text/javascript'};
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (!/^\/pharmacalc\/[\w.-]+$/.test(path) || !types[extname(path)]) {
    return response.writeHead(404).end();
  }
  response.setHeader('Content-Type', types[extname(path)]);
  createReadStream(join(process.argv[2], path))
    .on('error', () => response.writeHead(404).end()).pipe(response);
});

async function check(browser, full) {
  const lang = full ? 'vi' : 'en';
  const file = full ? 'day-du.html' : 'index.html';
  const page = await browser.newPage({reducedMotion:'reduce', serviceWorkers:'block',
    viewport:{width:full ? 390 : 1280, height:900}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/\/(?:ibcc\.bin|handbook\.pack)(?:\?|$)/, route => {
    errors.push('Unexpected pack request ' + route.request().url());
    return route.abort();
  });
  if (full) await page.route(/\.json(?:\?|$)/, route => {
    errors.push('Unexpected library request ' + route.request().url());
    return route.abort();
  });
  const origin = 'http://127.0.0.1:' + server.address().port;
  const result = await page.goto(origin + '/pharmacalc/' + file + '?lang=' + lang);
  assert.equal(result.status(), 200);
  await page.getByText(full ? '1.825' : '1,825', {exact:true}).waitFor();
  assert.equal(await page.getAttribute('html', 'lang'), lang);
  await page.fill('.library-search input', 'Vancocin');
  await page.getByRole('option', {name:/Vancomycin/i}).first().click();
  await page.waitForSelector('.mg-quick');
  assert.match(await page.innerText('.rx-title h2'), /Vancomycin/i);

  // The learning app is linked externally. Dosing and IBCC remain readable here.
  await page.click('.lab-dock a[href="#icu"]');
  const study = page.locator('.guide-heading a.guide-link');
  assert.equal(await study.getAttribute('href'), 'https://so-tay-icu.kh-ng-gian-l-8982.chatgpt.site/');
  assert.equal(await page.getAttribute('#ibcc-pack', 'data-mode'), 'inline');
  await page.click('.guide-tabs [data-tool="ibcc"]');
  await page.fill('.ib-filters input', 'dka');
  await page.locator('button[data-topic="47"]').first().click();
  await page.locator('.ib-section').first().waitFor({timeout:18000});
  assert.equal(await page.getAttribute('.ib-chapter-top .ib-source', 'href'), 'https://emcrit.org/ibcc/dka/');
  assert.deepEqual(errors, []);
  await page.close();
  console.log(file, lang, 'passed: 1825 monographs, Vancocin lookup, ICU link and embedded IBCC');
}

(async () => {
  assert(process.argv[2], 'Specify the staged portfolio directory');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  try {
    await once(server.listen(0, '127.0.0.1'), 'listening');
    await check(browser, true);
    await check(browser, false);
  } finally {
    server.close();
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
