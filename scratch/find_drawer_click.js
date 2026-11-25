const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

const idx = js.indexOf('.drawer-item');
console.log(js.substring(idx - 100, idx + 1000));
