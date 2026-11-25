const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('--- Check around Quick Fractions in #view-calculator ---');
const qfIdx = html.indexOf('class="arch-quick-fractions"');
console.log(html.substring(qfIdx - 400, qfIdx + 200));

console.log('--- Check inside #view-architect-scale ---');
const scIdx = html.indexOf('id="view-architect-scale"');
console.log(html.substring(scIdx, scIdx + 800));
