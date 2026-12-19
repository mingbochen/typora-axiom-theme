/* Ask Chromium which system glyphs the shipped CSS uses on this computer. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');

(async () => {
  const browser = await chromium.launch({headless: true, executablePath: process.env.CHROME_PATH});
  try {
    const page = await browser.newPage();
    const theme = fs.readFileSync(path.join(root, 'axiom.css'), 'utf8');
    await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>${theme}</style>
      <body><article id="write">
        <h1><span class="md-header-span"><span id="title-latin">Axiom</span> <span id="title-cjk">灯塔以西</span></span></h1>
        <p><span id="ui-latin">Sphinx 123</span> <span id="ui-cjk">中文系统字体</span></p>
        <pre class="md-fences"><span id="code-latin">const value = 123</span> <span id="code-cjk">中文代码注释</span></pre>
        <blockquote><p><span id="quote-cjk">数到它再亮。</span></p></blockquote>
      </article></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const {root: dom} = await cdp.send('DOM.getDocument');
    const results = [];
    for (const id of ['ui-latin','ui-cjk','code-latin','code-cjk','title-latin','title-cjk','quote-cjk']) {
      const {nodeId} = await cdp.send('DOM.querySelector', {nodeId: dom.nodeId, selector: '#' + id});
      const {fonts} = await cdp.send('CSS.getPlatformFontsForNode', {nodeId});
      const style = await page.locator('#' + id).evaluate(el => {
        const s = getComputedStyle(el);
        return {size: s.fontSize, weight: s.fontWeight, family: s.fontFamily, leading: s.lineHeight};
      });
      assert.ok(fonts.length > 0 && fonts.every(font => !font.isCustomFont));
      if (/^(ui|code)/.test(id)) assert.equal(style.size, '16px');
      if (id.startsWith('title')) assert.equal(style.weight, '600');
      if (id === 'code-cjk' && results.some(row => row.fonts.some(f => f.familyName === 'Microsoft YaHei'))) {
        assert.ok(fonts.every(font => !/NSimSun/.test(font.familyName)), 'Check the CJK code fallback');
      }
      results.push({sample: id, ...style, fonts});
      console.log(id, style.size, fonts.map(font => font.familyName).join(', '));
    }
    fs.mkdirSync(path.join(root, 'artifacts'), {recursive: true});
    const report = {scope: 'Local Chromium glyphs for axiom.css. Font availability varies by system.', results};
    fs.writeFileSync(path.join(root, 'artifacts/font-qa.json'), JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
