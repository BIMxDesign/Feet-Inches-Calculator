const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// Detect line ending
const isCRLF = html.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

// 1. Add the 4th tab button to .revit-nav-tabs
// Find data-revit-tab="cheatsheet"
const cheatsheetButtonStr = 'data-revit-tab="cheatsheet"';
const idxBtn = html.indexOf(cheatsheetButtonStr);
if (idxBtn !== -1) {
  // Find closing </button>
  const closeBtn = html.indexOf('</button>', idxBtn);
  if (closeBtn !== -1) {
    const insertPos = closeBtn + '</button>'.length;
    const tabBtnHtml = eol + '                <button type="button" class="revit-nav-tab" data-revit-tab="patgen">' +
      eol + '                  Hatch / Pattern (.PAT) Generator' +
      eol + '                </button>';
    html = html.substring(0, insertPos) + tabBtnHtml + html.substring(insertPos);
    console.log('Tab button added.');
  }
} else {
  console.error('Could not find data-revit-tab="cheatsheet"!');
}

// 2. Add TAB 4: HATCH / PATTERN (.PAT) GENERATOR after revitTab-cheatsheet
// Find revitCardsContainer
const cardsContainerStr = 'id="revitCardsContainer"';
const idxCards = html.indexOf(cardsContainerStr);
if (idxCards !== -1) {
  // Find the next </div>\n\n            </div>
  // Specifically the closing </div> of revitTab-cheatsheet
  const afterCards = html.indexOf('</div>', idxCards);
  const tabClose = html.indexOf('</div>', afterCards + 6);
  if (tabClose !== -1) {
    const insertPosTab = tabClose + '</div>'.length;
    
    // Read the tab content
    const patgenTabContent = fs.readFileSync(path.join(__dirname, 'patgen_tab_snippet.html'), 'utf8');
    html = html.substring(0, insertPosTab) + eol + patgenTabContent + html.substring(insertPosTab);
    console.log('Tab content container added.');
  }
} else {
  console.error('Could not find id="revitCardsContainer"!');
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('index.html updated successfully.');
