/* Render honest excerpts of the shipped Markdown, without simulated app chrome.
 * The same document reset is used by browser QA. All typography comes from axiom.css. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { render, documentCSS } = require('./preview.cjs');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts/gallery');
const publish = process.argv.includes('--write');
const css = fs.readFileSync(path.join(root, 'axiom.css'), 'utf8');
const excerpts = [
  { name: 'west-of-the-light', file: 'browser-preview.png', sections: 1, last: 'p' },
  { name: 'showcase', file: 'technical-preview.png', sections: 2, last: '.md-alert-note' }
];

async function capture(browser, sample) {
  const source = fs.readFileSync(path.join(root, 'examples', sample.name + '.md'), 'utf8');
  const md = source.replace(/\r\n/g, '\n').split('\n## ').slice(0, sample.sections).join('\n## ');
  const html = '<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
    '<style>' + documentCSS + '</style><style>' + css + '</style>' +
    '<body><article id="write">' + render(md) + '</article></body></html>';
  const file = path.join(output, sample.name + '.html');
  fs.writeFileSync(file, html);
  const page = await browser.newPage({ viewport: {width: 920, height: 1140}, deviceScaleFactor: 2 });
  await page.route(/^https?:/, route => route.abort());
  await page.goto(pathToFileURL(file).href);
  const metrics = await page.evaluate(async last => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => img.decode()));
    const article = document.querySelector('#write');
    const end = article.lastElementChild;
    const style = getComputedStyle(article);
    const code = article.querySelector('pre');
    return {
      width: document.documentElement.scrollWidth,
      height: Math.ceil(end.getBoundingClientRect().bottom + parseFloat(style.paddingTop)),
      end: end.matches(last),
      prose: style.fontSize, line: style.lineHeight,
      code: code && getComputedStyle(code).fontSize,
      overflow: [...article.children].some(el => el.scrollWidth > el.clientWidth + 1),
      unresolved: /\$\$|\[!|^\x60\x60\x60/m.test(article.innerText)
    };
  }, sample.last);
  assert.equal(metrics.width, 920);
  assert.equal(metrics.prose, '16px');
  assert.equal(metrics.line, '28px');
  if (sample.name === 'showcase') assert.equal(metrics.code, '16px');
  assert.ok(metrics.end && !metrics.overflow && !metrics.unresolved, JSON.stringify(metrics));
  await page.screenshot({ path: path.join(output, sample.file),
    clip: { x: 0, y: 0, width: metrics.width, height: metrics.height }, fullPage: true });
  await page.close();
  console.log(sample.name, metrics);
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({headless: true, executablePath: process.env.CHROME_PATH});
  try {
    for (const sample of excerpts) await capture(browser, sample);
    if (publish) for (const { file } of excerpts) {
      fs.copyFileSync(path.join(output, file), path.join(root, 'docs/images', file));
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
