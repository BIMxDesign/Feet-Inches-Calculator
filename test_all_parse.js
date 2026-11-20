const fs = require('fs');
const appText = fs.readFileSync('app.js', 'utf8');

// Replace const with var so eval puts them in global
const code = appText.replace(/const MathEngine =/g, 'global.MathEngine =')
                    .replace(/const AppState =/g, 'global.AppState =')
                    .replace(/const FeetInchesCalc =/g, 'global.FeetInchesCalc =');

global.window = {};
global.document = {
  addEventListener: () => {},
  getElementById: () => ({ addEventListener: () => {}, classList: { toggle: () => {} } }),
  querySelector: () => null,
  querySelectorAll: () => []
};
global.localStorage = { getItem: () => null, setItem: () => null };

eval(code.slice(0, code.indexOf('// ==========================================================================\n// 6. SCIENTIFIC')));

console.log("parseDimension variations:");
const tests = [
  "5' 3 3/4\"",
  "5' 3-3/4\"",
  "5-3-3/4",
  "5'3 3/4\"",
  "5' 3 3/4",
  "5′ 3 3/4″",
  "5′ 3″ 3/4",
  "5′ 3″ 3/4″",
  "6' 2 1/4\"",
  "6' 2-1/4\"",
  "6-2-1/4",
  "6'2 1/4\"",
  "6' 2 1/4",
  "6′ 2 1/4″",
  "6′ 2″ 1/4",
  "6′ 2″ 1/4″",
];

for (const t of tests) {
  console.log(`"${t}" => ${MathEngine.parseDimension(t)}`);
}
