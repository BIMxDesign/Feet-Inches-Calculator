const fs = require('fs');
const content = fs.readFileSync('app.js', 'utf8');

// Extract lines 9 to 218
const lines = content.split('\n');
const mathEngineCode = lines.slice(8, 217).join('\n');
eval(mathEngineCode);

console.log('parseDimension("5\' 3 3/4\\""):', MathEngine.parseDimension("5' 3 3/4\""));
console.log('parseDimension("6\' 2 1/4\\""):', MathEngine.parseDimension("6' 2 1/4\""));

// But what if the user typed using the buttons?
// Let's see what appendToken produces:
// When user clicks: 5, FEET ('), 3, INCH ("), 3, /, 4
// FEET key: appendToken("′ ") -> note prime symbol ′ (U+2032)
// INCH key: appendToken("″") -> note double prime ″ (U+2033)
console.log("With prime symbols:");
console.log('parseDimension("5′ 3″ 3/4"):', MathEngine.parseDimension("5′ 3″ 3/4"));
console.log('parseDimension("5′ 3 3/4″"):', MathEngine.parseDimension("5′ 3 3/4″"));
console.log('parseDimension("5′ 3″ 3/4″"):', MathEngine.parseDimension("5′ 3″ 3/4″"));
console.log('parseDimension("6′ 2″ 1/4"):', MathEngine.parseDimension("6′ 2″ 1/4"));
console.log('parseDimension("6′ 2 1/4″"):', MathEngine.parseDimension("6′ 2 1/4″"));
console.log('parseDimension("6′ 2″ 1/4″"):', MathEngine.parseDimension("6′ 2″ 1/4″"));

// What about carpenter format or other formats?
console.log('What if quick fractions were clicked?');
// Let's check handleQuickFraction
