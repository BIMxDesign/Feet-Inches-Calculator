const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, '..', 'style.css');
let css = fs.readFileSync(cssPath, 'utf8');

const patgenStyles = `
/* ==================================================== */
/* HATCH / PATTERN (.PAT) GENERATOR STYLES             */
/* Black & White Linework Image to AutoCAD & Revit .PAT */
/* ==================================================== */

.patgen-header-card {
  padding: 18px 22px;
  margin-bottom: 18px;
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  box-shadow: var(--shadow-card);
}

.patgen-header-content {
  margin-bottom: 14px;
}

.patgen-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 6px 0;
}

.patgen-desc {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin: 0;
}

.patgen-desc code {
  background: var(--bg-panel);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 12px;
  color: #0284c7;
}

/* Presets Ribbon */
.patgen-presets-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
}

.patgen-presets-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-primary);
  white-space: nowrap;
}

.patgen-presets-list {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  flex: 1;
}

.patgen-preset-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  font-size: 11.5px;
  font-weight: 600;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.patgen-preset-btn:hover {
  border-color: #0284c7;
  color: #0284c7;
  background: rgba(2, 132, 199, 0.06);
}

.patgen-preset-btn.active {
  background: rgba(2, 132, 199, 0.12);
  border-color: #0284c7;
  color: #0284c7;
  font-weight: 700;
}

body.dark-theme .patgen-preset-btn.active {
  background: rgba(56, 189, 248, 0.16);
  border-color: #38bdf8;
  color: #38bdf8;
}

/* Main Workspace Grid */
.patgen-workspace-grid {
  display: grid;
  grid-template-columns: minmax(320px, 1fr) minmax(360px, 1.2fr);
  gap: 18px;
  align-items: start;
}

@media (max-width: 900px) {
  .patgen-workspace-grid {
    grid-template-columns: 1fr;
  }
}

.patgen-card {
  padding: 16px 18px;
  margin-bottom: 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  box-shadow: var(--shadow-card);
}

.patgen-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-subtle);
}

.patgen-card-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

/* Dropzone */
.patgen-dropzone {
  border: 2px dashed var(--border-strong);
  border-radius: 8px;
  padding: 22px 16px;
  text-align: center;
  background: var(--bg-panel);
  cursor: pointer;
  transition: all 0.18s ease;
  margin-bottom: 12px;
}

.patgen-dropzone:hover,
.patgen-dropzone.dragover {
  border-color: #0284c7;
  background: rgba(2, 132, 199, 0.05);
}

.dropzone-icon {
  color: #0284c7;
  margin-bottom: 6px;
}

.dropzone-text {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.dropzone-browse {
  color: #0284c7;
  text-decoration: underline;
  cursor: pointer;
}

.dropzone-hint {
  font-size: 11px;
  color: var(--text-secondary);
}

.dropzone-hint kbd {
  background: var(--bg-card);
  border: 1px solid var(--border-strong);
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 10px;
}

/* Image Status Bar */
.patgen-image-status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: rgba(2, 132, 199, 0.08);
  border: 1px solid rgba(2, 132, 199, 0.2);
  border-radius: 6px;
  margin-bottom: 12px;
  font-size: 12px;
}

.image-status-name {
  font-weight: 700;
  color: var(--text-primary);
  margin-right: 6px;
}

.image-status-dims {
  color: var(--text-secondary);
}

.patgen-remove-img-btn {
  font-size: 11px;
  padding: 2px 8px;
}

/* Controls & Form Rows */
.patgen-controls-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.patgen-control-row,
.patgen-field-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.patgen-label-val {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.patgen-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}

.patgen-val-badge {
  font-size: 11px;
  font-weight: 700;
  color: #0284c7;
  background: rgba(2, 132, 199, 0.1);
  padding: 1px 6px;
  border-radius: 4px;
}

body.dark-theme .patgen-val-badge {
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.15);
}

.patgen-slider {
  width: 100%;
  accent-color: #0284c7;
  cursor: pointer;
}

.patgen-inline-toggles {
  display: flex;
  gap: 8px;
  align-items: center;
}

.patgen-toggle-btn {
  font-size: 12px;
  font-weight: 600;
  padding: 5px 10px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
}

.patgen-text-input {
  width: 100%;
  text-align: left;
  font-family: 'Cascadia Code', Consolas, monospace;
}

/* Segmented Buttons */
.patgen-segmented-btn-group {
  display: flex;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  overflow: hidden;
  width: 100%;
}

.patgen-seg-btn {
  flex: 1;
  padding: 6px 8px;
  font-size: 11.5px;
  font-weight: 600;
  background: transparent;
  border: none;
  border-right: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.12s ease;
  text-align: center;
}

.patgen-seg-btn:last-child {
  border-right: none;
}

.patgen-seg-btn:hover {
  color: var(--text-primary);
  background: rgba(0, 0, 0, 0.03);
}

.patgen-seg-btn.active {
  background: #0284c7;
  color: #ffffff;
  font-weight: 700;
}

body.dark-theme .patgen-seg-btn.active {
  background: #0284c7;
  color: #ffffff;
}

.patgen-field-hint {
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.35;
}

/* Dimensions Inputs */
.patgen-dims-inputs {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dim-sublabel {
  font-size: 12px;
  color: var(--text-secondary);
}

.dim-unit {
  font-size: 12px;
  color: var(--text-secondary);
}

.patgen-generate-btn {
  width: 100%;
  padding: 9px 14px;
  font-size: 13px;
  font-weight: 700;
  margin-top: 6px;
  justify-content: center;
}

/* Preview Column */
.patgen-preview-header {
  flex-wrap: wrap;
  gap: 8px;
}

.patgen-preview-tabs {
  display: flex;
  gap: 4px;
}

.patgen-preview-tab {
  padding: 5px 10px;
  font-size: 11.5px;
  font-weight: 600;
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.12s ease;
}

.patgen-preview-tab:hover {
  border-color: #0284c7;
  color: var(--text-primary);
}

.patgen-preview-tab.active {
  background: #0284c7;
  color: #ffffff;
  border-color: #0284c7;
  font-weight: 700;
}

.patgen-preview-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11.5px;
}

.patgen-tb-toggle {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--text-secondary);
  cursor: pointer;
}

.patgen-zoom-group {
  display: flex;
  align-items: center;
  gap: 3px;
}

.patgen-tb-btn {
  padding: 2px 7px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 3px;
  color: var(--text-primary);
  cursor: pointer;
}

.patgen-tb-btn:hover {
  border-color: #0284c7;
}

.patgen-zoom-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  min-width: 34px;
  text-align: center;
}

/* Canvas Viewport */
.patgen-canvas-viewport {
  width: 100%;
  aspect-ratio: 1 / 1;
  max-height: 480px;
  background: #f8fafc;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.patgen-canvas-viewport.cad-dark {
  background: #181c20;
}

#patgenPreviewCanvas {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

/* Output Code & Chips */
.patgen-output-header {
  flex-wrap: wrap;
  gap: 8px;
}

.patgen-chips-row {
  display: flex;
  gap: 6px;
  align-items: center;
}

.patgen-stat-chip {
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  color: var(--text-secondary);
}

.patgen-stat-chip.chip-highlight {
  background: rgba(2, 132, 199, 0.1);
  border-color: #0284c7;
  color: #0284c7;
  font-weight: 700;
}

body.dark-theme .patgen-stat-chip.chip-highlight {
  background: rgba(56, 189, 248, 0.15);
  border-color: #38bdf8;
  color: #38bdf8;
}

.patgen-code-wrap {
  width: 100%;
  margin-bottom: 12px;
}

.patgen-code-area {
  width: 100%;
  height: 160px;
  padding: 10px 12px;
  font-family: 'Cascadia Code', Consolas, 'Courier New', monospace;
  font-size: 11.5px;
  line-height: 1.45;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  color: var(--text-primary);
  resize: vertical;
  outline: none;
  white-space: pre;
  box-sizing: border-box;
}

.patgen-export-actions {
  display: flex;
  gap: 10px;
}

.patgen-action-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  font-size: 12.5px;
  font-weight: 600;
}

/* Guide Card */
.patgen-guide-card {
  padding: 12px 16px;
}

.patgen-details summary {
  cursor: pointer;
  user-select: none;
  font-size: 13px;
  color: var(--text-primary);
}

.patgen-guide-body {
  padding-top: 10px;
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.guide-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 4px;
}

.guide-steps {
  margin: 0;
  padding-left: 18px;
}

.guide-steps li {
  margin-bottom: 3px;
}
`;

if (!css.includes('HATCH / PATTERN (.PAT) GENERATOR STYLES')) {
  css += '\n' + patgenStyles;
  fs.writeFileSync(cssPath, css, 'utf8');
  console.log('style.css updated with PAT generator styles.');
} else {
  console.log('Styles already present in style.css');
}
