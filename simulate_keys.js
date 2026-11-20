const fs = require('fs');
let appText = fs.readFileSync('app.js', 'utf8');

// Replace const with var so eval puts them in global
appText = appText.replace(/const MathEngine =/g, 'global.MathEngine =')
                 .replace(/const AppState =/g, 'global.AppState =')
                 .replace(/const FeetInchesCalc =/g, 'global.FeetInchesCalc =')
                 .replace(/const HistoryManager =/g, 'global.HistoryManager =')
                 .replace(/const SoundEngine =/g, 'global.SoundEngine =');

global.window = {};
global.document = {
  addEventListener: () => {},
  getElementById: () => ({ addEventListener: () => {}, classList: { toggle: () => {} } }),
  querySelector: () => null,
  querySelectorAll: () => []
};
global.localStorage = {
  getItem: () => null,
  setItem: () => null
};
global.showToast = (msg) => {};

eval(appText.slice(0, appText.indexOf('// ==========================================================================\n// 6. SCIENTIFIC')));

function simulate(name, keys) {
  console.log(`\n=================== ${name} ===================`);
  AppState.arch.totalInches = 0;
  AppState.arch.accumulator = null;
  AppState.arch.operator = null;
  AppState.arch.currentInputToken = '';
  AppState.arch.expression = '0′ 0″';

  for (const k of keys) {
    if (typeof k === 'number') {
      FeetInchesCalc.handleQuickFraction(k);
    } else {
      FeetInchesCalc.handleKey(k);
    }
  }
  console.log(`Final Expression: "${AppState.arch.expression}"`);
  console.log(`Final Total Inches: ${AppState.arch.totalInches}`);
  const fit = MathEngine.toFeetInchesFraction(AppState.arch.totalInches, AppState.precision);
  console.log(`Formatted Fit: ${MathEngine.formatFeetInches(fit)}`);
  console.log(`Exact Format: ${MathEngine.formatFeetInchesExact(AppState.arch.totalInches)}`);
}

simulate('Test 1: Quick Fraction 3/4 & 1/4', ['5', 'FEET', '3', 0.75, '+', '6', 'FEET', '2', 0.25, '=']);
simulate('Test 2: FEET and INCH keys then /', ['5', 'FEET', '3', 'INCH', '3', 'FRAC', '4', '+', '6', 'FEET', '2', 'INCH', '1', 'FRAC', '4', '=']);
simulate('Test 3: FEET, then 3/4 without INCH', ['5', 'FEET', '3', 'FRAC', '4', '+', '6', 'FEET', '2', 'FRAC', '4', '=']);
