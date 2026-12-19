/* Offline Windows integration. Use the locally installed styles and inert
 * sidebar markup, a normal contenteditable and representative Markdown nodes.
 * This exercises Chromium layout and editing, never drives Typora. */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const resources = process.env.TYPORA_RESOURCES;
if (!resources) throw new Error('Set TYPORA_RESOURCES to a Typora resources directory');
const read = file => fs.readFileSync(file, 'utf8');
execFileSync(process.env.PYTHON_PATH || 'python', [path.join(__dirname, 'extract-dev-assets.py')]);
const shell = read(path.join(resources, 'window.html'));
const native = [read(path.join(root, 'artifacts/local-engines/bootstrap.css')),
  ...['base', 'base-control', 'codemirror', 'window'].map(name => read(path.join(resources, 'style', name + '.css')))
].join('\n');
const theme = read(path.join(root, 'axiom.css'));
const specimens = [
  '<h1 class="md-heading"><span class="md-header-span">一条请求的 KV Cache</span></h1>',
  '<p class="md-p" id="edit" contenteditable="true">缓存占用 <code>128 KiB</code>，继续记录。</p>',
  '<ul><li class="task-list-item md-task-list-item"><input type="checkbox"><p><span id="task">记录块边界前后的剩余容量，包括尚未使用的空位。</span></p></li></ul>',
  '<pre lang="python" class="md-fences ty-contain-cm"><div class="CodeMirror cm-s-inner CodeMirror-wrap" style="height:auto"><div class="CodeMirror-lines"><div class="CodeMirror-code"><div><pre class="CodeMirror-line"><span id="first">print</span>(<span class="cm-string">"缓存"</span>)</pre></div></div></div></div></pre>',
  '<figure><table class="md-table"><thead><tr><th>计数</th><th>已用块</th><th>尾部空位</th></tr></thead><tbody><tr><td>第一个</td><td>4096</td><td>未用容量</td></tr></tbody></table></figure>',
  '<figure><table id="sized" class="md-table"><colgroup><col style="width:46px"><col></colgroup><tbody><tr><td>1</td><td>保留手动列宽</td></tr></tbody></table></figure>',
  '<div class="md-alert md-alert-note"><p><span class="md-alert-text"><span class="md-alert-text-container" data-text="note"></span></span>当前块已有记录。</p></div>',
  '<div id="grid"><table class="md-grid-board"><tbody><tr><td><a></a></td></tr></tbody></table></div>'
].join('');
const output = path.join(root, 'artifacts');
const report = {scope: 'Browser integration with local Typora styles and inert sidebar. No Typora automation.', cases: [], errors: []};

async function runPage(browser, width, side, size) {
  const page = await browser.newPage({viewport: {width, height: 880}, deviceScaleFactor: 1.25});
  await page.route(/^https?:/, route => route.abort());
  const html = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>' + native +
    '</style><style id="theme">' + theme + '</style><style>:root{--sidebar-width:' + side + 'px;font-size:' + size +
    'px}</style><body class="typora-node os-windows native-window pin-outline no-collapse-outline">' +
    '<header></header><content><div id="write">' + specimens + '</div></content></body></html>';
  await page.setContent(html);
  await page.evaluate(markup => {
    const temp = document.createElement('template');
    temp.innerHTML = markup;
    const sidebar = temp.content.querySelector('#typora-sidebar');
    sidebar.querySelectorAll('script,iframe,style,link,img,object,embed').forEach(el => el.remove());
    sidebar.classList.add('active-tab-outline');
    sidebar.querySelector('#outline-content').innerHTML =
      '<ul><li class="outline-h1"><div class="outline-item"><span class="outline-label outline-active">一条请求的 KV Cache</span></div></li>' +
      '<li class="outline-h2"><div class="outline-item" id="entry"><span class="outline-label">English_and_中文_标识符_wrapping_abcdefghijklmnopqrstu</span></div></li></ul>';
    document.querySelector('header').append(sidebar);
  }, shell);
  await page.evaluate(() => document.fonts.ready);
  const beforeHover = await page.locator('#entry .outline-label').boundingBox();
  await page.locator('#entry').hover();
  const afterHover = await page.locator('#entry .outline-label').boundingBox();
  const metrics = await page.evaluate(() => {
    const $ = selector => document.querySelector(selector);
    const rect = selector => $(selector).getBoundingClientRect();
    const css = (selector, pseudo) => getComputedStyle($(selector), pseudo);
    const marker = '#info-panel-tab-outline .info-panel-tab-border';
    const fence = 'pre.md-fences';
    const input = rect('.md-task-list-item input');
    const task = $('#task').getClientRects()[0];
    const grid = () => [css('#grid td').padding, css('#grid td').borderBottomWidth, rect('#grid a').width].join('/');
    const themedGrid = grid();
    $('#theme').sheet.disabled = true;
    const nativeGrid = grid();
    $('#theme').sheet.disabled = false;
    const style = css('#write');
    return {
      available: rect('#write').width - 2 * parseFloat(style.paddingLeft),
      overflow: $('content').scrollWidth - $('content').clientWidth,
      weight: css('.md-header-span').fontWeight,
      font: parseFloat(style.fontSize),
      code: parseFloat(css('.CodeMirror').fontSize),
      headerOffset: parseFloat(css(fence, '::before').left) + rect(fence).left +
        parseFloat(css(fence).borderLeftWidth) - rect('#first').left,
      controlOffset: input.top + input.height / 2 - task.top - task.height / 2,
      controlGap: task.left - input.right,
      indicator: css(marker).backgroundColor,
      tabGap: rect('#typora-sidebar .sidebar-content').top - rect(marker).bottom,
      outlineOverflow: $('#outline-content').scrollWidth - $('#outline-content').clientWidth,
      firstColumn: rect('.md-table th').width / parseFloat(css('.md-table th').fontSize),
      specifiedColumn: rect('#sized td').width, nativeGrid, themedGrid,
      label: css('.md-alert-text-container', '::after').content,
      selection: css('#edit', '::selection').backgroundColor
    };
  });
  await page.locator('.md-task-list-item input').check();
  const checkbox = await page.locator('.md-task-list-item input').isChecked();
  const editable = page.locator('#edit');
  const before = await editable.innerText();
  await editable.focus();
  await page.keyboard.press('Control+End');
  await page.keyboard.insertText('测量 A');
  const edited = (await editable.innerText()) === before + '测量 A';
  await page.keyboard.press('Control+Shift+Home');
  const selected = await page.evaluate(() => window.getSelection().toString());
  await page.keyboard.press('Control+z');
  const undone = (await editable.innerText()) === before;
  const hoverShift = Math.abs(beforeHover.x - afterHover.x) + Math.abs(beforeHover.y - afterHover.y);
  const gutter = Math.max(size, Math.min(size * 1.5, (width - side) * 0.045));
  const expectedWidth = Math.min(50 * size, width - side - 2 * gutter);
  const pass = metrics.overflow <= 1 && metrics.outlineOverflow <= 1 && hoverShift <= 1 &&
    Math.abs(metrics.available - expectedWidth) <= 1 &&
    metrics.font === size && metrics.code === size &&
    metrics.weight === '600' && Math.abs(metrics.controlOffset) <= 2 && metrics.controlGap >= 3 &&
    metrics.indicator === 'rgb(246, 197, 67)' && metrics.tabGap > 1 && Math.abs(metrics.headerOffset) <= 1 &&
    metrics.firstColumn >= 5 && Math.abs(metrics.specifiedColumn - 46) <= 1 &&
    metrics.nativeGrid === metrics.themedGrid && metrics.label.includes('note') &&
    metrics.selection === 'rgb(251, 231, 166)' && edited && checkbox && selected === before + '测量 A' && undone;
  const result = {width, side, size, ...metrics, hoverShift, checkbox, edited, selected, undone, pass};
  report.cases.push(result);
  if (!pass) report.errors.push(result);
  await page.screenshot({path: path.join(output, 'editor-' + width + '-' + size + '.png')});
  await page.close();
}

(async () => {
  const browser = await chromium.launch({headless: true, executablePath: process.env.CHROME_PATH});
  try {
    for (const dimensions of [[1330, 270, 16], [920, 280, 24], [668, 280, 16], [620, 250, 20]]) {
      await runPage(browser, ...dimensions);
    }
    report.pass = report.errors.length === 0;
    fs.writeFileSync(path.join(output, 'editor-qa.json'), JSON.stringify(report, null, 2));
    console.log('Windows stylesheet checks', report.cases.length, 'failures', report.errors.length);
    if (!report.pass) { console.error(report.errors); process.exitCode = 1; }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
