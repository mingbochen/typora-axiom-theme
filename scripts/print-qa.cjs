/* Browser print fixture; Typora's native PDF exporter still needs its own check. */
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const root=path.resolve(__dirname,'..');
require('./preview.cjs').writePreviews();
const output=path.join(root,'tmp/pdfs');
fs.mkdirSync(output,{recursive:true});
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
  const report={scope:'Browser print layout only; not a native Typora export.',cases:[]};
  try{
    for(const name of ['showcase','stress-test','west-of-the-light']){
      // Match A4's printable content width (210mm minus two 16mm margins).
      const page=await browser.newPage({viewport:{width:Math.floor((210-32)*96/25.4),height:1000}});
      await page.goto(pathToFileURL(path.join(root,`artifacts/preview/${name}.html`)).href);
      await page.emulateMedia({media:'print'});
      await page.evaluate(()=>document.fonts.ready);
      const measurements=await page.evaluate(()=>{
        const write=document.querySelector('#write').getBoundingClientRect();
        return {bodyFont:getComputedStyle(document.querySelector('#write')).fontSize,sidebar:getComputedStyle(document.querySelector('.preview-sidebar')).display,titlebar:getComputedStyle(document.querySelector('.preview-titlebar')).display,codeWhitespace:getComputedStyle(document.querySelector('pre.md-fences')).whiteSpace,tables:[...document.querySelectorAll('#write table')].map(table=>{const r=table.getBoundingClientRect();return {width:r.width,available:write.width,rightOverflow:Math.max(0,r.right-write.right)};}),alerts:[...document.querySelectorAll('#write .md-alert')].map(alert=>{const r=alert.getBoundingClientRect();const s=getComputedStyle(alert);return {width:r.width,rightOverflow:Math.max(0,r.right-write.right),background:s.backgroundColor,breakInside:s.breakInside};})};
      });
      await page.pdf({path:path.join(output,`${name}.pdf`),format:'A4',printBackground:true,margin:{top:'18mm',right:'16mm',bottom:'18mm',left:'16mm'}});
      const images = await page.locator('#write img').evaluateAll(imgs => imgs.map(img => ({
        loaded: img.naturalWidth > 0, width: img.getBoundingClientRect().width,
        available: document.querySelector('#write').getBoundingClientRect().width
      })));
      const pass = measurements.sidebar === 'none' && measurements.titlebar === 'none' &&
        measurements.codeWhitespace === 'pre-wrap' && measurements.tables.length > 0 &&
        measurements.tables.every(t => t.width <= t.available + 1 && t.rightOverflow <= 1) &&
        measurements.alerts.length === {showcase: 5, 'stress-test': 2, 'west-of-the-light': 0}[name] &&
        measurements.alerts.every(a => a.rightOverflow <= 1 && a.breakInside === 'avoid' && a.background !== 'rgba(0, 0, 0, 0)') &&
        (name !== 'west-of-the-light' || (images.length === 1 && images[0].loaded && images[0].width <= images[0].available + 1));
      report.cases.push({name, ...measurements, images, pass});
      await page.close();
    }
    // Typora HTML exports include an inline break-inside reset. Exercise both
    // the short-snippet rule and the long-block pagination escape hatch.
    const check = await browser.newPage({viewport: {width: 672, height: 985}});
    const fence = count => '<pre lang="python" class="md-fences ty-contain-cm" style="break-inside:unset">' +
      '<div class="CodeMirror"><div class="CodeMirror-code">' +
      Array.from({length: count}, (_, i) => '<div><pre class="CodeMirror-line">print("row-' +
        count + '-' + String(i + 1).padStart(3, '0') + '")</pre></div>').join('') + '</div></div></pre>';
    const theme = fs.readFileSync(path.join(root, 'axiom.css'), 'utf8');
    const plain = '<pre class="md-fences mock-cm">' + Array.from({length: 60}, (_, i) =>
      'plain-' + String(i + 1).padStart(3, '0')).join('\n') + '</pre>';
    await check.setContent('<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}' +
      'body,pre{margin:0}.md-fences{position:relative}.CodeMirror-line{font:inherit}</style>' +
      '<style>' + theme + '</style><body class="typora-export"><article id="write">' +
      '<div style="height:230mm">First sheet</div>' + fence(7) + fence(84) + plain + '</article></body>');
    await check.emulateMedia({media:'print'});
    const breaks = await check.locator('.md-fences').evaluateAll(blocks =>
      blocks.map(el => getComputedStyle(el).breakInside));
    const limits = await check.locator('.mock-cm').evaluate(el =>
      [getComputedStyle(el).orphans, getComputedStyle(el).widows]);
    report.cases.push({name: 'CodeMirror print pagination', breaks, limits,
      pass: breaks.join('/') === 'avoid-page/auto/auto' && limits.join('/') === '6/5'});
    await check.pdf({path:path.join(output, 'pagination.pdf'), format:'A4',printBackground:true,
      margin:{top:'18mm',right:'16mm',bottom:'18mm',left:'16mm'}});
    await check.close();
    report.pass=report.cases.every(c=>c.pass);
    fs.writeFileSync(path.join(root,'artifacts/print-qa.json'),JSON.stringify(report,null,2));
    console.log(JSON.stringify(report,null,2));
    if(!report.pass)process.exitCode=1;
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
