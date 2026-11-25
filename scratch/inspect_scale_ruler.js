const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const idx = html.indexOf('view-scale-ruler');
console.log('view-scale-ruler index:', idx);
if (idx !== -1) {
  const nextSection = html.indexOf('</section>', idx);
  console.log(html.substring(idx - 50, nextSection + 12));
}
