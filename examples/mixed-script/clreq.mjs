import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const [, , output] = process.argv;
assert(output, 'Usage: node examples/mixed-script/clreq.mjs OUTPUT_DIR');
await mkdir(output, { recursive: true });
const browser = await chromium.launch(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {});
try {
  const page = await browser.newPage({ locale: 'zh-CN', deviceScaleFactor: 1 });
  const matrix = [];
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(new URL('index.html', import.meta.url).href);
    for (const scale of [100, 200]) {
      await page.evaluate(value => { document.documentElement.style.fontSize = value + '%'; }, scale);
      await page.evaluate(() => document.fonts.ready);
      const rows = await page.locator('section').evaluateAll(sections => sections.map(section => {
        const heading = section.querySelector('h2');
        const button = section.querySelector('button');
        const font = getComputedStyle(button);
        const style = getComputedStyle(heading);
        return {
          headingLines: Math.round(heading.offsetHeight / parseFloat(style.lineHeight)),
          buttonWidth: Math.round(button.getBoundingClientRect().width),
          buttonHeight: Math.round(button.getBoundingClientRect().height),
          buttonFont: font.fontFamily,
          overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth,
            button.scrollWidth - button.clientWidth, heading.scrollWidth - heading.clientWidth),
        };
      }));
      assert(rows.every(row => row.overflow === 0));
      matrix.push({ width, scale, rows });
      await page.screenshot({ path: resolve(output, `ui-${width}-${scale}.png`), fullPage: true });
    }
  }

  await page.setViewportSize({ width: 960, height: 720 });
  const rules = await page.evaluate(() => {
    document.documentElement.style.fontSize = '100%';
    document.body.innerHTML = '<main><h1>CLReq 中文横排边界</h1></main>';
    const main = document.querySelector('main');
    const measure = (title, text, autospace) => {
      const row = document.createElement('p');
      const sample = document.createElement('span');
      row.append(title + '　', sample);
      sample.style.cssText = 'display:inline-block;white-space:nowrap;font:32px/1.5 Arial,sans-serif';
      sample.style.setProperty('text-autospace', autospace);
      sample.textContent = text;
      main.append(row);
      return sample.getBoundingClientRect().width;
    };
    const values = ['normal', 'auto', 'no-autospace', 'ideograph-alpha', 'ideograph-numeric',
      'ideograph-alpha ideograph-numeric'];
    const autospaceSupport = Object.fromEntries(values.map(value => [value, CSS.supports('text-autospace', value)]));
    const automaticValue = ['ideograph-alpha ideograph-numeric', 'normal', 'auto']
      .find(value => autospaceSupport[value]);
    const spacing = ['支持7天行程', '支持TripMind导入', '支持（TripMind）导入'].map(text => {
      const noSpace = measure('关闭自动空距', text, 'no-autospace');
      const automatic = measure('尝试自动空距', text, automaticValue ?? 'ideograph-alpha ideograph-numeric');
      const manualText = text.replace(/(支持)(7|TripMind)(?=天|导入)/, '$1 $2 ');
      const manual = measure('仅手动空格', manualText, 'no-autospace');
      const combined = measure('手动空格和自动空距', manualText, automaticValue ?? 'ideograph-alpha ideograph-numeric');
      return { text, noSpace, automatic, manual, combined };
    });

    function box(text) {
      const el = document.createElement('p');
      el.style.cssText = 'border:1px solid #aab3bb;font:32px/1.5 Arial,sans-serif;line-break:strict;overflow-wrap:normal';
      el.textContent = text;
      main.append(el);
      return el;
    }

    function rect(node, index) {
      const range = new Range();
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      return range.getBoundingClientRect();
    }

    function wrapsBetween(node, left, right) {
      return Math.abs(rect(node, left).top - rect(node, right).top) > 24;
    }

    const punctuation = box('现在（TripMind）继续。');
    const text = punctuation.firstChild;
    const productStart = text.data.indexOf('T');
    const close = text.data.indexOf('）');
    const violations = [];
    const overflowWidths = [];
    const breakSamples = {};
    for (let width = 160; width <= 360; width++) {
      punctuation.style.width = width + 'px';
      if (punctuation.scrollWidth > punctuation.clientWidth) overflowWidths.push(width);
      for (const [name, left, right] of [['opening', productStart - 1, productStart], ['closing', close - 1, close]]) {
        if (wrapsBetween(text, left, right)) violations.push({ width, name });
      }
      if (wrapsBetween(text, 1, 2)) breakSamples.beforeOpening ??= width;
      if (wrapsBetween(text, close, close + 1)) breakSamples.afterClosing ??= width;
    }
    punctuation.style.width = (breakSamples.beforeOpening ?? 200) + 'px';

    const boundary = box('试用TripMind');
    if (automaticValue) boundary.style.setProperty('text-autospace', automaticValue);
    const node = boundary.firstChild;
    let lineEdge;
    for (let width = 116; width <= 270; width++) {
      boundary.style.width = width + 'px';
      const start = rect(node, 2);
      const end = rect(node, node.length - 1);
      if (wrapsBetween(node, 1, 2) && Math.abs(start.top - end.top) < 1
        && end.right <= boundary.getBoundingClientRect().right - boundary.clientLeft) {
        lineEdge = {
          width, latinStartInset: start.left - boundary.getBoundingClientRect().left - boundary.clientLeft,
          rightToBorder: boundary.getBoundingClientRect().right - boundary.clientLeft - end.right,
        };
        break;
      }
    }
    return {
      autospaceSupport, automaticValue: automaticValue ?? null,
      spacing, punctuation: { start: 160, end: 360, violations, breakSamples, overflowWidths }, lineEdge,
    };
  });
  await page.screenshot({ path: resolve(output, 'clreq-boundaries.png'), fullPage: true });
  const report = { browser: browser.version(), matrix, rules };
  await writeFile(resolve(output, 'clreq-results.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
