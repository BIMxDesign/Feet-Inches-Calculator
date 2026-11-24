const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const idx = html.indexOf('revitTab-cheatsheet');
if (idx !== -1) {
  const nextSection = html.indexOf('</section>', idx);
  console.log('revitTab-cheatsheet from', idx, 'to section close', nextSection);
  console.log(html.substring(nextSection - 300, nextSection + 50));
}
