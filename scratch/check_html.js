const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
console.log('Includes patgen tab:', html.includes('data-revit-tab="patgen"'));
console.log('Includes revitTab-patgen:', html.includes('revitTab-patgen'));
console.log('Includes patgen anywhere:', html.includes('patgen'));
