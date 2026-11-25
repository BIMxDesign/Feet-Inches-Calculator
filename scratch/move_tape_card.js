const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// 1. Extract the Tape Card from #view-calculator
const tapeCardStart = '<!-- ==================================================== -->\r\n          <!-- ARCHITECT SCALE & STEEL TAPE MEASURE TOOL CARD       -->';
const altTapeCardStart = '<!-- ==================================================== -->\n          <!-- ARCHITECT SCALE & STEEL TAPE MEASURE TOOL CARD       -->';

let startIdx = html.indexOf(tapeCardStart);
let isCRLF = true;
if (startIdx === -1) {
  startIdx = html.indexOf(altTapeCardStart);
  isCRLF = false;
}
if (startIdx === -1) {
  // Try searching for id="archTapeCard"
  const cardIdx = html.indexOf('id="archTapeCard"');
  if (cardIdx !== -1) {
    startIdx = html.lastIndexOf('<div class="arch-tools-card"', cardIdx);
  }
}

if (startIdx === -1) {
  console.error('Could not find archTapeCard in index.html!');
  process.exit(1);
}

// Find the end of archTapeCard
const endMarker = '</div>\r\n          </div>\r\n\r\n          <!-- Quick Fractions Strip -->';
const altEndMarker = '</div>\n          </div>\n\n          <!-- Quick Fractions Strip -->';

let endIdx = html.indexOf(endMarker, startIdx);
let markerLen = endMarker.length - '<!-- Quick Fractions Strip -->'.length;
if (endIdx === -1) {
  endIdx = html.indexOf(altEndMarker, startIdx);
  markerLen = altEndMarker.length - '<!-- Quick Fractions Strip -->'.length;
}

if (endIdx === -1) {
  console.error('Could not find end of archTapeCard!');
  process.exit(1);
}

const tapeCardHtml = html.substring(startIdx, endIdx + markerLen).trim();
console.log('Extracted Tape Card, length:', tapeCardHtml.length);

// Remove Tape Card from #view-calculator
html = html.substring(0, startIdx) + (isCRLF ? '\r\n\r\n          ' : '\n\n          ') + html.substring(endIdx + markerLen);
console.log('Removed Tape Card from #view-calculator.');

// 2. Insert Tape Card into #view-architect-scale
const scaleViewMarker = '<section id="view-architect-scale" class="calc-view">\r\n          <div class="view-panel-scroll">';
const altScaleViewMarker = '<section id="view-architect-scale" class="calc-view">\n          <div class="view-panel-scroll">';

let scaleViewIdx = html.indexOf(scaleViewMarker);
let insertPos = scaleViewIdx !== -1 ? scaleViewIdx + scaleViewMarker.length : -1;

if (scaleViewIdx === -1) {
  scaleViewIdx = html.indexOf(altScaleViewMarker);
  if (scaleViewIdx !== -1) {
    insertPos = scaleViewIdx + altScaleViewMarker.length;
  }
}

if (insertPos === -1) {
  console.error('Could not find #view-architect-scale in index.html!');
  process.exit(1);
}

const eol = isCRLF ? '\r\n' : '\n';
const insertion = eol + '            <!-- Interactive Steel Tape Measure Visualizer Card (Moved from Calculator View) -->' +
  eol + '            ' + tapeCardHtml.split(/\r?\n/).join(eol + '            ') + eol;

html = html.substring(0, insertPos) + insertion + html.substring(insertPos);
console.log('Inserted Tape Card into #view-architect-scale.');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('index.html updated successfully.');
