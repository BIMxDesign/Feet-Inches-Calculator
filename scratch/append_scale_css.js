const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, '..', 'style.css');
let css = fs.readFileSync(cssPath, 'utf8');

const newStyles = `
/* ==================================================== */
/* SCALE RULER VIEW & TAPE MEASURE CARD STYLES          */
/* ==================================================== */
#view-architect-scale .view-panel-scroll {
  padding: 16px 20px 40px;
  max-width: 860px;
  margin: 0 auto;
  box-sizing: border-box;
}

#view-architect-scale .arch-tools-card {
  margin: 0 0 16px 0;
  padding: 14px 16px;
  border: 1px solid var(--border-card);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  background: var(--bg-card);
}
`;

if (!css.includes('SCALE RULER VIEW & TAPE MEASURE CARD STYLES')) {
  css += '\n' + newStyles;
  fs.writeFileSync(cssPath, css, 'utf8');
  console.log('style.css updated with Scale Ruler tape styles.');
} else {
  console.log('Styles already present.');
}
