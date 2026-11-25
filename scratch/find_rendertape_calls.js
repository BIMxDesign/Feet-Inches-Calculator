const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

let pos = 0;
while ((pos = js.indexOf('renderTape()', pos)) !== -1) {
  console.log('--- match at', pos, '---');
  console.log(js.substring(pos - 100, pos + 200).replace(/\r?\n/g, ' '));
  pos += 12;
}
