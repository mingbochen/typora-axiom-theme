/* Fast release hygiene checks. Browser/native behavior is validated separately. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'axiom.css'), 'utf8');
const pkg = require('../package.json');
const failures = [];
const reference=JSON.parse(fs.readFileSync(path.join(root,'reference/chatgpt-light.json'),'utf8'));
for(const [name,value] of [['bg',reference.theme.surface],['text',reference.theme.ink],['accent',reference.theme.accent],['diff-added',reference.theme.semanticColors.diffAdded],['diff-removed',reference.theme.semanticColors.diffRemoved],['skill',reference.theme.semanticColors.skill]]){
  const actual=css.match(new RegExp('--axiom-'+name+':\\s*(#[0-9a-fA-F]{6})\\s*;'))?.[1];
  if(actual?.toLowerCase()!==value.toLowerCase())failures.push(`Reference export drift: ${name}`);
}
if (/@import|@font-face|url\s*\(/i.test(css)) failures.push('Theme must remain fully offline and self-contained');
if (!css.includes(`v${pkg.version}`)) failures.push('CSS banner and package version differ');
const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
for (const [, variable] of css.matchAll(/var\((--[\w-]+)/g)) if (!defined.has(variable)) failures.push(`Undefined variable: ${variable}`);
for (const file of ['LICENSE', 'README.md', 'CHANGELOG.md', 'examples/showcase.md', 'examples/stress-test.md',
  'examples/west-of-the-light.md', 'examples/assets/west-of-the-light.svg', 'docs/PREVIEW_NOTES.md']) {
  if (!fs.existsSync(path.join(root, file))) failures.push(`Missing release file: ${file}`);
}
for (const file of ['axiom.png','browser-preview.png','technical-preview.png']) {
  const bytes = fs.readFileSync(path.join(root, 'docs/images', file));
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  const sizeOK = file === 'axiom.png' ? width === 500 && height === 400 : width === 1840 && height > 1000;
  if (bytes.toString('hex', 0, 8) !== '89504e470d0a1a0a' || !sizeOK) failures.push('Invalid gallery image: ' + file);
}
if (/\*\s*\{[^}]*!important/s.test(css)) failures.push('Universal !important override would risk native editor controls');
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log(`Release hygiene OK · ${pkg.version} · ${defined.size} CSS variables · offline theme`);
