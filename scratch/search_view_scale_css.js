const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const idx = css.indexOf('#view-architect-scale');
console.log('Index:', idx);
if (idx !== -1) {
  console.log(css.substring(idx - 50, idx + 300));
}
