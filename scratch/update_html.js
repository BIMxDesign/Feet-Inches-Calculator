const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// 1. Add id="gutterCardFootprint" to Card 1 if not present
html = html.replace(
  '<div class="fluent-card gutter-card gutter-form-card">',
  '<div class="fluent-card gutter-card gutter-form-card" id="gutterCardFootprint">'
);

// 2. Update Row 4: Roof Geometry Type buttons
const row4Old = `<div class="gutter-shape-pills" id="gutterRoofShapeGroup">
                      <button type="button" class="gutter-shape-btn gutter-shape-pill active" data-shape="gable">Gable</button>
                      <button type="button" class="gutter-shape-btn gutter-shape-pill" data-shape="hip">Hip (4-Way)</button>
                      <button type="button" class="gutter-shape-btn gutter-shape-pill" data-shape="shed">Shed (Monoslope)</button>
                      <button type="button" class="gutter-shape-btn gutter-shape-pill" data-shape="flat">Flat / Parapet</button>
                    </div>`;

const row4New = `<div class="gutter-shape-pills" id="gutterRoofShapeGroup">
                      <button type="button" class="gutter-shape-btn gutter-shape-pill active" data-shape="gable">Gable</button>
                      <button type="button" class="gutter-shape-btn gutter-shape-pill" data-shape="hip">Hip</button>
                      <button type="button" class="gutter-shape-btn gutter-shape-pill" data-shape="shed">Shed</button>
                      <button type="button" class="gutter-shape-btn gutter-shape-pill" data-shape="flat">Flat</button>
                    </div>`;

html = html.replace(row4Old, row4New);

// 3. Update Row 5: Dimensions (Width & Length)
const row5Regex = /<!-- Row 5: Dimensions \(Width & Length\) -->\s*<div class="gutter-dims-inline-row">[\s\S]*?<\/div>\s*<\/div>/;

const row5New = `<!-- Row 5: Dimensions (Width & Length) -->
                  <div class="gutter-inline-field-row gutter-dims-row">
                    <label class="gutter-inline-label" for="gutterRoofWidth">Roof Plan Width:</label>
                    <div class="gutter-dims-controls">
                      <input type="text" id="gutterRoofWidth" class="gutter-input-compact" value="40">
                      <span class="unit-text">ft.</span>
                      <span class="gutter-dims-sep">Roof Plan Length:</span>
                      <input type="text" id="gutterRoofLength" class="gutter-input-compact" value="60">
                      <span class="unit-text">ft.</span>
                    </div>
                  </div>`;

html = html.replace(row5Regex, row5New);

// 4. Update Row 6: Roof Slope / Pitch
const row6Regex = /<!-- Row 6: Roof Slope \/ Pitch -->\s*<div class="gutter-pitch-inline-row">[\s\S]*?<\/div>\s*<\/div>/;

const row6New = `<!-- Row 6: Roof Slope / Pitch -->
                  <div class="gutter-inline-field-row gutter-pitch-row">
                    <label class="gutter-inline-label" for="gutterPitchInput">Roof Slope / Pitch:</label>
                    <div class="gutter-pitch-controls-wrap">
                      <div class="gutter-pitch-top-bar">
                        <div class="gutter-pitch-input-box">
                          <input type="number" id="gutterPitchInput" class="gutter-input-compact" value="4" min="0" max="24" step="0.5">
                          <span class="unit-text">in./ft.</span>
                        </div>
                        <div class="gutter-quick-pitch-pills" id="gutterQuickPitchPills">
                          <button type="button" class="gutter-quick-pitch" data-pitch="0">Flat</button>
                          <button type="button" class="gutter-quick-pitch" data-pitch="3">3:12</button>
                          <button type="button" class="gutter-quick-pitch active" data-pitch="4">4:12</button>
                          <button type="button" class="gutter-quick-pitch" data-pitch="6">6:12</button>
                          <button type="button" class="gutter-quick-pitch" data-pitch="8">8:12</button>
                          <button type="button" class="gutter-quick-pitch" data-pitch="12">12:12</button>
                        </div>
                      </div>
                      <div class="gutter-pitch-factor-subtext" id="gutterPitchFactorText">SMACNA Multiplier: <strong>1.05</strong> (4/12 to 5/12)</div>
                    </div>
                  </div>`;

html = html.replace(row6Regex, row6New);

// Bump version in index.html: v=77 -> v=78
html = html.replace(/style\.css\?v=\d+/g, 'style.css?v=78');
html = html.replace(/app\.js\?v=\d+/g, 'app.js?v=78');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('index.html updated successfully.');
