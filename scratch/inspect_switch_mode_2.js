const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

const idx = js.indexOf('function switchMode(');
console.log(js.substring(idx + 1500, idx + 3500));
