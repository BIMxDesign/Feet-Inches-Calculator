const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '..', 'app.js');
let appJs = fs.readFileSync(appPath, 'utf8');

const patgenModuleCode = fs.readFileSync(path.join(__dirname, 'patgen_module_full.js'), 'utf8');

// 1. Insert RevitPatGen before const RevitFormula = {
const targetAnchor = 'const RevitFormula = {';
if (!appJs.includes('const RevitPatGen = {')) {
  appJs = appJs.replace(targetAnchor, patgenModuleCode + '\n\n' + targetAnchor);
  console.log('RevitPatGen object inserted before RevitFormula.');
} else {
  console.log('RevitPatGen already present.');
}

// 2. Call RevitPatGen.init() inside RevitFormula.init()
if (!appJs.includes('RevitPatGen.init();')) {
  appJs = appJs.replace(
    'this.renderCheatSheet();',
    'this.renderCheatSheet();\n    RevitPatGen.init();'
  );
  console.log('RevitPatGen.init() added to RevitFormula.init()');
}

// 3. Render RevitPatGen when patgen tab is activated
const tabSwitchAnchor = 'if (target) target.style.display = \'block\';';
const tabSwitchRepl = `if (target) target.style.display = 'block';
        if (tab === 'patgen') {
          RevitPatGen.init();
        }`;

if (!appJs.includes("if (tab === 'patgen')")) {
  appJs = appJs.replace(tabSwitchAnchor, tabSwitchRepl);
  console.log('Tab switch trigger for patgen added.');
}

fs.writeFileSync(appPath, appJs, 'utf8');
console.log('app.js successfully updated.');
