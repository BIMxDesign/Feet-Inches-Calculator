const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

const idx = js.indexOf("addEventListener('click',");
let pos = 0;
while ((pos = js.indexOf("dataset.mode", pos)) !== -1) {
  console.log('--- match at', pos, '---');
  console.log(js.substring(pos - 150, pos + 300));
  pos += 12;
}
