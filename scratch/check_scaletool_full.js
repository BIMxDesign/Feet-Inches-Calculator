const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

const idx = js.indexOf('const ScaleTool = {');
const nextObj = js.indexOf('const UnitConverter = {', idx);
console.log(js.substring(idx, nextObj));
