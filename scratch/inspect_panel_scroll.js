const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const idx = css.indexOf('.view-panel-scroll');
console.log(css.substring(idx, idx + 400));
