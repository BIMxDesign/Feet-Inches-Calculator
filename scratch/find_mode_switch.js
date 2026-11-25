const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

const idx = js.indexOf("modeKey === 'architect-scale'");
if (idx !== -1) {
  console.log(js.substring(idx - 100, idx + 300));
} else {
  const idx2 = js.indexOf('ScaleTool.init');
  console.log(js.substring(idx2 - 100, idx2 + 300));
}
