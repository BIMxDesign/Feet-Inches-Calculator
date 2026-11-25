const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

function findCss(selector) {
  let pos = 0;
  console.log(`=== Matches for CSS: ${selector} ===`);
  while ((pos = css.indexOf(selector, pos)) !== -1) {
    console.log(css.substring(Math.max(0, pos - 40), Math.min(css.length, pos + 250)));
    pos += selector.length;
  }
}

findCss('arch-tools-card');
findCss('tape-canvas-wrap');
findCss('archTapeCanvas');
findCss('tape-widget-expanded');
findCss('view-architect-scale');
