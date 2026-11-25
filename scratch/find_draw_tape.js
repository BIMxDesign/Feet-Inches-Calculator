const fs = require('fs');
const js = fs.readFileSync('app.js', 'utf8');

function findMethod(name) {
  let pos = js.indexOf(name);
  if (pos !== -1) {
    console.log(js.substring(pos - 100, pos + 800));
  } else {
    console.log(`Method ${name} not found`);
  }
}

findMethod('drawTape');
findMethod('renderTape');
