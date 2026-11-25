const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

function findRefs(name) {
  let count = 0;
  let pos = 0;
  console.log(`=== Matches for: ${name} ===`);
  while ((pos = js.indexOf(name, pos)) !== -1) {
    count++;
    console.log(js.substring(Math.max(0, pos - 80), Math.min(js.length, pos + 120)).replace(/\r?\n/g, ' '));
    pos += name.length;
    if (count > 8) break;
  }
}

findRefs('archTapeCanvas');
findRefs('toggleTapeBtn');
findRefs('archScaleSelect');
findRefs('archPaperDim');
findRefs('archTapeCard');
