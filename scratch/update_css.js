const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, '..', 'style.css');
let css = fs.readFileSync(cssPath, 'utf8');

// 1. Replace the section from .gutter-inline-label to .gutter-shape-pill.active
const targetSection1 = `.gutter-inline-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  min-width: 115px; /* Reduced by 30% (165px -> 115px) */
  flex-shrink: 0;
}

.gutter-dims-inline-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  width: 100%;
}

.gutter-dim-item {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.gutter-dim-item .gutter-inline-label {
  min-width: auto;
  white-space: nowrap;
  flex-shrink: 0;
}

.gutter-dim-item .gutter-input-compact {
  flex: 1;
  width: auto;
  min-width: 50px;
}

.gutter-dim-item .unit-text {
  white-space: nowrap;
  flex-shrink: 0;
}

.gutter-input-compact {
  width: 64px;
  padding: 5px 8px;
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  text-align: center;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  color: var(--text-primary);
  outline: none;
  transition: all 0.12s ease;
}

.gutter-input-compact:focus {
  border-color: #0284c7;
  box-shadow: 0 0 0 2px rgba(2, 132, 199, 0.2);
}

body.dark-theme .gutter-input-compact:focus {
  border-color: #38bdf8;
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
}

.unit-text {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}

.gutter-pitch-inline-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  width: 100%;
}

.gutter-pitch-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.gutter-pitch-input-group .gutter-inline-label {
  min-width: 115px; /* Reduced by 30% (165px -> 115px) */
  flex-shrink: 0;
}

.gutter-pitch-pills-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.gutter-pitch-factor-subtext {
  font-size: 11px;
  color: var(--text-secondary);
  text-align: center;
}

.gutter-pitch-factor-subtext strong {
  color: #0284c7;
}

body.dark-theme .gutter-pitch-factor-subtext strong {
  color: #38bdf8;
}

.gutter-shape-pills {
  display: flex;
  gap: 6px;
  flex: 1;
  width: 100%;
}

.gutter-shape-pill {
  flex: 1;
  padding: 6px 8px;
  font-size: 12px;
  font-weight: 600;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.12s ease;
  text-align: center;
  white-space: nowrap;
}`;

const replacementSection1 = `.gutter-inline-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  min-width: 115px;
  flex-shrink: 0;
}

/* Card 1 strict label width for left-alignment along red line */
#gutterCardFootprint .gutter-inline-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  width: 145px;
  min-width: 145px;
  max-width: 145px;
  flex: 0 0 145px;
  white-space: nowrap;
  box-sizing: border-box;
}

/* Row 5: Dimensions controls */
.gutter-dims-row {
  align-items: center;
}

.gutter-dims-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  flex-wrap: wrap;
}

.gutter-dims-sep {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
  margin-left: 6px;
}

.gutter-dims-inline-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  width: 100%;
}

.gutter-dim-item {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.gutter-dim-item .gutter-inline-label {
  min-width: auto;
  white-space: nowrap;
  flex-shrink: 0;
}

.gutter-dim-item .gutter-input-compact {
  flex: 1;
  width: auto;
  min-width: 50px;
}

.gutter-dim-item .unit-text {
  white-space: nowrap;
  flex-shrink: 0;
}

.gutter-input-compact {
  width: 60px;
  padding: 5px 8px;
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  text-align: center;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  color: var(--text-primary);
  outline: none;
  transition: all 0.12s ease;
  box-sizing: border-box;
}

.gutter-input-compact:focus {
  border-color: #0284c7;
  box-shadow: 0 0 0 2px rgba(2, 132, 199, 0.2);
}

body.dark-theme .gutter-input-compact:focus {
  border-color: #38bdf8;
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
}

.unit-text {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}

/* Row 6: Roof Slope / Pitch controls */
.gutter-pitch-row {
  align-items: flex-start;
}

.gutter-pitch-row .gutter-inline-label {
  padding-top: 5px;
}

.gutter-pitch-controls-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.gutter-pitch-top-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
}

.gutter-pitch-input-box {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.gutter-pitch-factor-subtext {
  font-size: 11px;
  color: var(--text-secondary);
  text-align: left;
  padding-left: 2px;
}

.gutter-pitch-factor-subtext strong {
  color: #0284c7;
}

body.dark-theme .gutter-pitch-factor-subtext strong {
  color: #38bdf8;
}

/* Green Box 1: Shape Pills - responsive 4-column grid confined inside Card 1 */
.gutter-shape-pills {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  flex: 1;
  min-width: 0;
  width: 100%;
}

.gutter-shape-pill {
  width: 100%;
  min-width: 0;
  padding: 6px 2px;
  font-size: 12px;
  font-weight: 600;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.12s ease;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-sizing: border-box;
}`;

// Normalize line endings before replacement
const normalize = str => str.replace(/\r\n/g, '\n');

if (normalize(css).includes(normalize(targetSection1))) {
  // perform replace with normalized line endings
  const nCss = normalize(css);
  const nTarget = normalize(targetSection1);
  const nRepl = normalize(replacementSection1);
  css = nCss.replace(nTarget, nRepl);
  console.log('Section 1 replaced.');
} else {
  console.error('Section 1 NOT matched! Searching for partial match...');
}

// 2. Update .gutter-quick-pitch-pills around line 5830
const targetSection2 = `.gutter-quick-pitch-pills {
  display: flex;
  gap: 4px;
  width: 100%;
}

.gutter-quick-pitch {
  flex: 1;
  padding: 5px 4px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.12s ease;
  text-align: center;
  white-space: nowrap;
}`;

const replacementSection2 = `/* Green Box 2: Quick Pitch Pills - responsive 6-column grid confined inside Card 1 */
.gutter-quick-pitch-pills {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 3px;
  flex: 1;
  min-width: 0;
  width: 100%;
}

.gutter-quick-pitch {
  width: 100%;
  min-width: 0;
  padding: 5px 2px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.12s ease;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-sizing: border-box;
}`;

if (normalize(css).includes(normalize(targetSection2))) {
  const nCss = normalize(css);
  const nTarget = normalize(targetSection2);
  const nRepl = normalize(replacementSection2);
  css = nCss.replace(nTarget, nRepl);
  console.log('Section 2 replaced.');
} else {
  console.error('Section 2 NOT matched!');
}

fs.writeFileSync(cssPath, css, 'utf8');
console.log('style.css updated successfully.');
