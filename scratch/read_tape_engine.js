const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

const idx = js.indexOf('archTapeCanvas');
console.log(js.substring(idx - 400, idx + 1000));
