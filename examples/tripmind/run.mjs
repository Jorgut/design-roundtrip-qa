import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const [checkout, outputArg, phase] = process.argv.slice(2);
assert(checkout && outputArg, 'Usage: node run.mjs ALTN_SNAPSHOT OUTPUT');
const root = resolve(checkout);
const output = resolve(outputArg);
await mkdir(output, { recursive: true });
const source = await readFile(resolve(root, 'projects/tripmind.html'), 'utf8');
const sourceHash = createHash('sha256').update(source).digest('hex');
assert.equal(sourceHash, 'd228c3129e15ceccf129264818e9d6bd1f18f8d962cd1cff917050429b82cab5');
const update = 'if (prototype) prototype.src = prototypeSources[currentDevice()];';
assert(source.includes(update) && source.includes('</head>'));
// Serve local CSS/JS variations of the real, editable page markup.
const preview = (gap, focalPoint, changeDevice) => source.replace(update, changeDevice).replace('</head>', `<style>
@media (max-width: 600px) {
  .tm-v5-hero-grid { gap: ${gap}px; }
  .tm-v5-photo { object-position: ${focalPoint}; }
}
</style></head>`);
const pages = {
  reference: source,
  before: preview(12, '0% 50%', ''),
  after: preview(36, '50% 50%', `if (prototype) {
    const destination = prototypeSources[button.dataset.device];
    prototype.setAttribute('src', destination);
  }`),
};
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    const [, variant, ...parts] = path.split('/');
    const file = resolve(root, ...parts);
    assert(file.startsWith(root + sep));
    const data = parts.join('/') === 'projects/tripmind.html'
      ? pages[variant] : await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
assert(['first', 'rerun', undefined].includes(phase));
const variants = phase === 'first' ? ['reference', 'before'] : phase === 'rerun' ? ['reference', 'after'] : ['reference', 'before', 'after'];
const results = [];
let browser;
try {
  browser = await chromium.launch(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {});
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const variant of variants) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
        colorScheme: 'light', reducedMotion: 'reduce', locale: 'en-US' });
      await context.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:')
        ? route.continue() : route.abort());
      const page = await context.newPage();
      await page.goto(`http://127.0.0.1:${server.address().port}/${variant}/projects/tripmind.html`);
      const photo = page.locator('.tm-v5-photo');
      await photo.evaluate(el => el.decode());
      await page.locator('.tm-v5-app img').evaluate(el => el.decode());
      await page.evaluate(() => document.fonts.ready.then(() => null));
      const shot = async (state) => page.screenshot({ path: resolve(output, `${variant}-${width}-${state}.png`),
        animations: 'disabled' });
      const readGeometry = () => page.evaluate(() => {
        const rect = selector => {
          const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
          return [x, y + scrollY, width, height].map(n => Math.round(n * 10) / 10);
        };
        const photo = document.querySelector('.tm-v5-photo');
        const style = getComputedStyle(photo);
        return { title: rect('h1'), copy: rect('.tm-v5-hero-copy'), cta: rect('.tm-v5-primary'),
          visual: rect('.tm-v5-hero-visual'), photo: rect('.tm-v5-photo'), figure: rect('.tm-v5-app'),
          gap: parseFloat(getComputedStyle(document.querySelector('.tm-v5-hero-grid')).rowGap),
          fit: style.objectFit, position: style.objectPosition, photoNatural: [photo.naturalWidth, photo.naturalHeight],
          overflow: document.documentElement.scrollWidth - innerWidth };
      });
      const geometry = await readGeometry();
      await shot('hero');
      const photoScroll = width === 390 ? 480 : 0;
      if (photoScroll) {
        await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), photoScroll);
        assert.equal(await page.evaluate(() => scrollY), photoScroll);
        await shot('photo');
      }
      const cta = page.getByRole('link', { name: 'See the interaction' });
      await cta.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL('**#prototype');
      const frame = page.locator('.tm-prototype-frame iframe');
      await frame.waitFor();
      await page.waitForFunction(() => {
        const doc = document.querySelector('.tm-prototype-frame iframe')?.contentDocument;
        return doc?.readyState === 'complete' && doc.URL !== 'about:blank';
      });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const web = page.getByRole('button', { name: 'Web', exact: true });
      const phone = page.getByRole('button', { name: 'iPhone 16 Pro' });
      const controller = page.locator('.tm-prototype-controller');
      await controller.evaluate(el => window.scrollTo({
        top: Math.round(el.getBoundingClientRect().top + scrollY) - 104, behavior: 'instant'
      }));
      const controllerShot = state => controller.screenshot({
        path: resolve(output, `${variant}-${width}-${state}.png`), animations: 'disabled'
      });
      const readState = async () => ({
        selected: await page.locator('.tm-device-switch [aria-pressed=true]').allTextContents(),
        entry: await frame.getAttribute('src'),
        loaded: await frame.evaluate(el => new URL(el.contentDocument.URL).pathname.split('/').at(-1)),
        active: await page.evaluate(() => document.activeElement.closest('.tm-device-switch')
          ? document.activeElement.textContent.trim() : null),
      });
      const aligned = await controller.evaluate(el => Math.round(el.getBoundingClientRect().top));
      assert.equal(aligned, 104);
      const initial = await readState();
      await controllerShot('entry');
      await web.focus();
      await page.keyboard.press('Tab');
      assert(await phone.evaluate(el => el === document.activeElement));
      await page.keyboard.press('Enter');
      await frame.evaluate(el => new Promise((resolve, reject) => {
        const expected = new URL(el.src).href;
        const ready = () => el.contentDocument?.readyState === 'complete' && el.contentDocument.URL === expected;
        if (ready()) return resolve();
        const timeout = setTimeout(() => reject(new Error('Prototype frame did not reach its assigned URL')), 10000);
        el.addEventListener('load', () => {
          if (!ready()) return;
          clearTimeout(timeout);
          resolve();
        }, { once: true });
      }));
      const selected = await readState();
      await controller.evaluate(el => window.scrollTo({
        top: Math.round(el.getBoundingClientRect().top + scrollY) - 104, behavior: 'instant'
      }));
      assert.equal(await controller.evaluate(el => Math.round(el.getBoundingClientRect().top)), 104);
      await controllerShot('selected');
      results.push({ width, height, variant, sourceHash, browser: browser.version(), photoScroll, geometry,
        controllerY: aligned, anchor: new URL(page.url()).hash, initial, selected });
      await context.close();
    }
  }
  await writeFile(resolve(output, 'results.json'), JSON.stringify(results, null, 2) + '\n');
} finally {
  await browser?.close();
  server.close();
}
