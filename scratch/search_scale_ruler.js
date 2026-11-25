const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].toLowerCase().includes('scale ruler')) {
    console.log('Scale ruler match at line', i + 1, ':', lines[i]);
    for (let j = Math.max(0, i - 3); j < Math.min(lines.length, i + 10); j++) {
      console.log((j + 1) + ': ' + lines[j]);
    }
  }
}
