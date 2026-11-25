const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

const idx = js.indexOf('renderTape() {');
console.log(js.substring(idx - 100, idx + 1500));
