const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

const idx = js.indexOf('CalculatorModeSwitcher = {');
console.log(js.substring(idx, idx + 1200));
