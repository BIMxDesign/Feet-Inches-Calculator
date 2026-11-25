const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '..', 'app.js');
let js = fs.readFileSync(appPath, 'utf8');

// 1. Update ScaleTool implementation
const oldScaleToolStart = 'const ScaleTool = {';
const oldScaleToolEnd = '// ==========================================================================\r\n// 12. ALL-IN-ONE COMBINED UNIT CONVERTER';
const altOldScaleToolEnd = '// ==========================================================================\n// 12. ALL-IN-ONE COMBINED UNIT CONVERTER';

let startIdx = js.indexOf(oldScaleToolStart);
let endIdx = js.indexOf(oldScaleToolEnd);
let isCRLF = true;
if (endIdx === -1) {
  endIdx = js.indexOf(altOldScaleToolEnd);
  isCRLF = false;
}

if (startIdx === -1 || endIdx === -1) {
  console.error('Could not find ScaleTool in app.js!');
  process.exit(1);
}

const eol = isCRLF ? '\r\n' : '\n';

const newScaleToolCode = `const ScaleTool = {
  isInitialized: false,

  init() {
    const scaleSelect = document.getElementById('scaleSelectTool');
    const paperIn = document.getElementById('scalePaperInches');
    const realFt = document.getElementById('scaleRealFt');
    const realIn = document.getElementById('scaleRealIn');
    const archScaleSelect = document.getElementById('archScaleSelect');

    const update = (source) => {
      const scale = parseFloat(scaleSelect?.value) || parseFloat(archScaleSelect?.value) || 48;
      AppState.arch.scale = scale;
      if (archScaleSelect && archScaleSelect.value !== String(scale)) {
        archScaleSelect.value = String(scale);
      }
      if (scaleSelect && scaleSelect.value !== String(scale)) {
        scaleSelect.value = String(scale);
      }

      // Paper -> Real
      const pIn = parseFloat(paperIn?.value) || 0;
      const realTotalInches = pIn * scale;
      const fitReal = MathEngine.toFeetInchesFraction(realTotalInches, 16);
      const toRealRes = document.getElementById('scaleToRealResult');
      if (toRealRes) {
        toRealRes.innerHTML = \`Real World: <strong>\${MathEngine.formatFeetInches(fitReal)}</strong> (\${realTotalInches.toFixed(1)}″ / \${(realTotalInches * 25.4).toFixed(0)} mm)\`;
      }

      // Real -> Paper
      const rFt = parseFloat(realFt?.value) || 0;
      const rIn = parseFloat(realIn?.value) || 0;
      const realInches = rFt * 12 + rIn;
      const paperDimInches = realInches / scale;
      const toPaperRes = document.getElementById('scaleToPaperResult');
      if (toPaperRes) {
        toPaperRes.innerHTML = \`Drawing Size: <strong>\${MathEngine.formatTotalInchesFrac(paperDimInches, 32)}</strong> (\${paperDimInches.toFixed(3)} inches on blueprint)\`;
      }

      // Sync target dimension with Steel Tape View
      if (source === 'paper') {
        AppState.arch.totalInches = realTotalInches;
      } else if (source === 'real') {
        AppState.arch.totalInches = realInches;
      }

      if (typeof FeetInchesCalc !== 'undefined') {
        if (FeetInchesCalc.updatePaperDim) FeetInchesCalc.updatePaperDim();
        if (FeetInchesCalc.renderTape) FeetInchesCalc.renderTape();
      }
    };

    if (!this.isInitialized) {
      this.isInitialized = true;
      if (scaleSelect) scaleSelect.addEventListener('change', () => update('scale'));
      if (paperIn) paperIn.addEventListener('input', () => update('paper'));
      if (realFt) realFt.addEventListener('input', () => update('real'));
      if (realIn) realIn.addEventListener('input', () => update('real'));

      if (archScaleSelect) {
        archScaleSelect.addEventListener('change', () => {
          if (scaleSelect) scaleSelect.value = archScaleSelect.value;
          update('scale');
        });
      }
    }

    update('init');
  }
};` + eol + eol;

js = js.substring(0, startIdx) + newScaleToolCode + js.substring(endIdx);
console.log('ScaleTool code updated.');

// 2. Add switchMode handler for 'architect-scale'
const switchModeHook = "if (modeKey === 'fraction-chart') {";
const switchModeRepl = `if (modeKey === 'architect-scale') {
      ScaleTool.init();
      setTimeout(() => {
        if (typeof FeetInchesCalc !== 'undefined' && FeetInchesCalc.renderTape) {
          FeetInchesCalc.renderTape();
        }
      }, 50);
    } else if (modeKey === 'fraction-chart') {`;

if (!js.includes("modeKey === 'architect-scale'")) {
  js = js.replace(switchModeHook, switchModeRepl);
  console.log('switchMode hook for architect-scale added.');
}

// 3. Make renderTape responsive to canvas clientWidth
const oldRenderTapeStart = `renderTape() {
    if (!this.canvasEl) return;
    const ctx = this.canvasEl.getContext('2d');
    const width = this.canvasEl.width;`;

const newRenderTapeStart = `renderTape() {
    if (!this.canvasEl) return;
    if (this.canvasEl.clientWidth > 0 && this.canvasEl.width !== this.canvasEl.clientWidth) {
      this.canvasEl.width = this.canvasEl.clientWidth;
    }
    const ctx = this.canvasEl.getContext('2d');
    const width = this.canvasEl.width || 800;`;

if (js.includes(oldRenderTapeStart)) {
  js = js.replace(oldRenderTapeStart, newRenderTapeStart);
  console.log('renderTape responsive width update applied.');
}

fs.writeFileSync(appPath, js, 'utf8');
console.log('app.js updated successfully.');
