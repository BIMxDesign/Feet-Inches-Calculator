const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// 1. Add tab button to .revit-nav-tabs
const oldNavTabs = `<div class="revit-nav-tabs" role="tablist">
                <button type="button" class="revit-nav-tab active" data-revit-tab="geometry">
                  Geometry Solvers
                </button>
                <button type="button" class="revit-nav-tab" data-revit-tab="arrays">
                  Arrays &amp; Rules
                </button>
                <button type="button" class="revit-nav-tab" data-revit-tab="cheatsheet">
                  Formula Tables &amp; Cheat Sheet
                </button>
              </div>`;

const newNavTabs = `<div class="revit-nav-tabs" role="tablist">
                <button type="button" class="revit-nav-tab active" data-revit-tab="geometry">
                  Geometry Solvers
                </button>
                <button type="button" class="revit-nav-tab" data-revit-tab="arrays">
                  Arrays &amp; Rules
                </button>
                <button type="button" class="revit-nav-tab" data-revit-tab="cheatsheet">
                  Formula Tables &amp; Cheat Sheet
                </button>
                <button type="button" class="revit-nav-tab" data-revit-tab="patgen">
                  Hatch / Pattern (.PAT) Generator
                </button>
              </div>`;

html = html.replace(oldNavTabs, newNavTabs);

// 2. Add TAB 4: HATCH / PATTERN (.PAT) GENERATOR after revitTab-cheatsheet
const cheatsheetEndMarker = `<!-- Formula Cards Grid -->
              <div class="revit-cards-grid" id="revitCardsContainer">
                <!-- Dynamically rendered formula cards with copy buttons -->
              </div>

            </div>`;

const patgenTabHtml = `<!-- Formula Cards Grid -->
              <div class="revit-cards-grid" id="revitCardsContainer">
                <!-- Dynamically rendered formula cards with copy buttons -->
              </div>

            </div>

            <!-- ================================================ -->
            <!-- TAB 4: HATCH / PATTERN (.PAT) GENERATOR          -->
            <!-- Black & White Linework Image to AutoCAD/Revit PAT-->
            <!-- ================================================ -->
            <div id="revitTab-patgen" class="revit-tab-content" style="display: none;">

              <!-- Hero & Presets Header Card -->
              <div class="fluent-card patgen-header-card">
                <div class="patgen-header-content">
                  <div class="revit-badge-row">
                    <span class="revit-pill-tag">BIM &amp; CAD Linework Vectorizer</span>
                    <span class="revit-version-tag">AutoCAD &amp; Autodesk Revit® .PAT</span>
                  </div>
                  <h3 class="patgen-title">Image to Hatch &amp; Fill Pattern (.PAT) Generator</h3>
                  <p class="patgen-desc">
                    Convert black &amp; white linework drawings, tile patterns, textures, and CAD details into standard AutoCAD and Revit pattern files (<code>.pat</code>). Features automatic vectorization, periodic tile repeat calculation, and real-time seamless 3×3 visual preview.
                  </p>
                </div>

                <!-- Preset Quick Buttons Ribbon -->
                <div class="patgen-presets-bar">
                  <span class="patgen-presets-label">Architectural Presets:</span>
                  <div class="patgen-presets-list" id="patgenPresetsList">
                    <button type="button" class="patgen-preset-btn active" data-preset="brick">
                      <span class="preset-icon">🧱</span> Running Bond Brick
                    </button>
                    <button type="button" class="patgen-preset-btn" data-preset="herringbone">
                      <span class="preset-icon">☵</span> Herringbone 45°
                    </button>
                    <button type="button" class="patgen-preset-btn" data-preset="hexagon">
                      <span class="preset-icon">⬡</span> Hexagon / Honeycomb
                    </button>
                    <button type="button" class="patgen-preset-btn" data-preset="basketweave">
                      <span class="preset-icon">▦</span> Basketweave
                    </button>
                    <button type="button" class="patgen-preset-btn" data-preset="slat">
                      <span class="preset-icon">|||</span> Acoustic Wood Slat
                    </button>
                    <button type="button" class="patgen-preset-btn" data-preset="moroccan">
                      <span class="preset-icon">۞</span> Moroccan Star
                    </button>
                    <button type="button" class="patgen-preset-btn" data-preset="chevron">
                      <span class="preset-icon">»</span> Chevron Flooring
                    </button>
                    <button type="button" class="patgen-preset-btn" data-preset="diamond">
                      <span class="preset-icon">◇</span> Diamond Grid
                    </button>
                  </div>
                </div>
              </div>

              <!-- Main Two-Column Workstation Grid -->
              <div class="patgen-workspace-grid">

                <!-- LEFT COLUMN: Image Input, Thresholding & Pattern Settings -->
                <div class="patgen-col-left">

                  <!-- Card 1: Linework Image Upload & Binarization -->
                  <div class="fluent-card patgen-card">
                    <div class="patgen-card-header">
                      <h4 class="patgen-card-title">1. Linework Image Input &amp; Binarization</h4>
                    </div>

                    <!-- Drag & Drop Zone -->
                    <div class="patgen-dropzone" id="patgenDropZone">
                      <input type="file" id="patgenFileInput" accept="image/*" style="display: none;">
                      <div class="dropzone-content">
                        <div class="dropzone-icon">
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                            <circle cx="8.5" cy="8.5" r="1.5"/>
                            <polyline points="21 15 16 10 5 21"/>
                          </svg>
                        </div>
                        <div class="dropzone-text">Drag &amp; drop B&amp;W linework image here, or <span class="dropzone-browse">browse file</span></div>
                        <div class="dropzone-hint">PNG, JPG, SVG, WebP, BMP • Or press <kbd>Ctrl+V</kbd> to paste from clipboard</div>
                      </div>
                    </div>

                    <!-- Image Status & Clear Row -->
                    <div class="patgen-image-status-bar" id="patgenImageStatusBar" style="display: none;">
                      <div class="image-status-info">
                        <span class="image-status-name" id="patgenImageName">image.png</span>
                        <span class="image-status-dims" id="patgenImageDims">(512 × 512 px)</span>
                      </div>
                      <button type="button" class="fluent-btn fluent-btn-subtle patgen-remove-img-btn" id="patgenRemoveImgBtn">Remove Image</button>
                    </div>

                    <!-- Processing Controls -->
                    <div class="patgen-controls-group">
                      
                      <!-- Threshold Slider -->
                      <div class="patgen-control-row">
                        <div class="patgen-label-val">
                          <label for="patgenThreshold" class="patgen-label">B&amp;W Threshold Sensitivity:</label>
                          <span class="patgen-val-badge" id="patgenThresholdVal">128</span>
                        </div>
                        <input type="range" id="patgenThreshold" class="patgen-slider" min="1" max="254" value="128">
                      </div>

                      <!-- Invert & Denoise Row -->
                      <div class="patgen-inline-toggles">
                        <button type="button" class="fluent-btn fluent-btn-subtle patgen-toggle-btn" id="patgenInvertBtn">
                          <span class="toggle-icon">🌓</span> Invert Colors (Black ↔ White)
                        </button>
                      </div>

                      <!-- Min Segment Length Filter -->
                      <div class="patgen-control-row">
                        <div class="patgen-label-val">
                          <label for="patgenMinLength" class="patgen-label">Min Line Length Filter (Denoise):</label>
                          <span class="patgen-val-badge" id="patgenMinLengthVal">6 px</span>
                        </div>
                        <input type="range" id="patgenMinLength" class="patgen-slider" min="2" max="30" value="6">
                      </div>

                      <!-- Line Angle Snapping -->
                      <div class="patgen-control-row">
                        <label for="patgenAngleSnap" class="patgen-label">Line Angle Snapping Mode:</label>
                        <select id="patgenAngleSnap" class="gutter-select">
                          <option value="arch" selected>Architectural Angles (0°, 15°, 30°, 45°, 60°, 90°)</option>
                          <option value="ortho">Orthogonal Grid Only (0° &amp; 90°)</option>
                          <option value="free">Freeform Angles (Exact Geometry)</option>
                        </select>
                      </div>

                    </div>
                  </div>

                  <!-- Card 2: Revit & AutoCAD Pattern Settings -->
                  <div class="fluent-card patgen-card">
                    <div class="patgen-card-header">
                      <h4 class="patgen-card-title">2. Pattern &amp; Physical Tile Specifications</h4>
                    </div>

                    <div class="patgen-controls-group">

                      <!-- Pattern Name -->
                      <div class="patgen-field-row">
                        <label class="patgen-label" for="patgenName">Pattern Name:</label>
                        <input type="text" id="patgenName" class="gutter-input-compact patgen-text-input" value="RUNNING_BOND_BRICK">
                      </div>

                      <!-- CAD Target Format -->
                      <div class="patgen-field-row">
                        <label class="patgen-label">Target Format:</label>
                        <div class="patgen-segmented-btn-group" id="patgenTargetGroup">
                          <button type="button" class="patgen-seg-btn active" data-target="revit">Autodesk Revit® (.PAT)</button>
                          <button type="button" class="patgen-seg-btn" data-target="autocad">AutoCAD® Standard (.PAT)</button>
                        </div>
                      </div>

                      <!-- Revit Fill Pattern Type -->
                      <div class="patgen-field-row" id="patgenRevitTypeRow">
                        <label class="patgen-label">Revit Pattern Type:</label>
                        <div class="patgen-segmented-btn-group" id="patgenTypeGroup">
                          <button type="button" class="patgen-seg-btn active" data-type="MODEL">Model Pattern (;%TYPE=MODEL)</button>
                          <button type="button" class="patgen-seg-btn" data-type="DRAFTING">Drafting Pattern (;%TYPE=DRAFTING)</button>
                        </div>
                        <span class="patgen-field-hint">Model patterns scale parametrically with building geometry in 3D &amp; elevations. Drafting patterns maintain fixed sheet scale.</span>
                      </div>

                      <!-- Units -->
                      <div class="patgen-field-row">
                        <label class="patgen-label">Units:</label>
                        <div class="patgen-segmented-btn-group" id="patgenUnitsGroup">
                          <button type="button" class="patgen-seg-btn active" data-unit="INCH">Inches (INCH)</button>
                          <button type="button" class="patgen-seg-btn" data-unit="MM">Millimeters (MM)</button>
                        </div>
                      </div>

                      <!-- Repeating Tile Size -->
                      <div class="patgen-field-row">
                        <label class="patgen-label">Repeating Tile Size:</label>
                        <div class="patgen-dims-inputs">
                          <span class="dim-sublabel">Width:</span>
                          <input type="number" id="patgenTileW" class="gutter-input-compact" value="16" min="0.1" step="0.5">
                          <span class="dim-unit" id="patgenUnitW">in.</span>
                          <span class="dim-sublabel" style="margin-left: 10px;">Height:</span>
                          <input type="number" id="patgenTileH" class="gutter-input-compact" value="8" min="0.1" step="0.5">
                          <span class="dim-unit" id="patgenUnitH">in.</span>
                        </div>
                      </div>

                      <!-- Action Button -->
                      <button type="button" class="fluent-btn fluent-btn-primary patgen-generate-btn" id="patgenConvertBtn">
                        ⚡ Generate &amp; Compile .PAT Pattern
                      </button>

                    </div>
                  </div>

                </div>

                <!-- RIGHT COLUMN: Interactive Live Previews, Code & Download -->
                <div class="patgen-col-right">

                  <!-- Card 3: Interactive Visual Preview -->
                  <div class="fluent-card patgen-card">
                    <div class="patgen-card-header patgen-preview-header">
                      <div class="patgen-preview-tabs" id="patgenPreviewTabs">
                        <button type="button" class="patgen-preview-tab active" data-view="tiled">
                          Seamless 3×3 Tiled Hatch
                        </button>
                        <button type="button" class="patgen-preview-tab" data-view="extracted">
                          Extracted Linework
                        </button>
                        <button type="button" class="patgen-preview-tab" data-view="source">
                          Thresholded Source
                        </button>
                      </div>

                      <!-- Toolbar Controls -->
                      <div class="patgen-preview-toolbar">
                        <label class="patgen-tb-toggle" title="Show dashed tile repeat boundaries">
                          <input type="checkbox" id="patgenShowBorders" checked>
                          <span>Seams</span>
                        </label>
                        <label class="patgen-tb-toggle" title="Toggle CAD dark model space background">
                          <input type="checkbox" id="patgenCadTheme">
                          <span>CAD Dark</span>
                        </label>
                        <div class="patgen-zoom-group">
                          <button type="button" class="patgen-tb-btn" id="patgenZoomOut" title="Zoom Out">−</button>
                          <span class="patgen-zoom-label" id="patgenZoomVal">100%</span>
                          <button type="button" class="patgen-tb-btn" id="patgenZoomIn" title="Zoom In">+</button>
                          <button type="button" class="patgen-tb-btn" id="patgenZoomReset" title="Reset Zoom">Reset</button>
                        </div>
                      </div>
                    </div>

                    <!-- Canvas Viewport Box -->
                    <div class="patgen-canvas-viewport" id="patgenCanvasViewport">
                      <canvas id="patgenPreviewCanvas" width="480" height="480"></canvas>
                      <div class="patgen-canvas-overlay" id="patgenCanvasOverlay"></div>
                    </div>
                  </div>

                  <!-- Card 4: Generated .PAT File Code & Download -->
                  <div class="fluent-card patgen-card">
                    <div class="patgen-card-header patgen-output-header">
                      <h4 class="patgen-card-title">Generated .PAT Pattern File</h4>
                      
                      <!-- Status & Meta Chips -->
                      <div class="patgen-chips-row">
                        <span class="patgen-stat-chip" id="patgenChipLines">0 Line Families</span>
                        <span class="patgen-stat-chip chip-highlight" id="patgenChipType">MODEL</span>
                        <span class="patgen-stat-chip" id="patgenChipSize">16.0" × 8.0"</span>
                      </div>
                    </div>

                    <!-- Code Viewer Display -->
                    <div class="patgen-code-wrap">
                      <textarea id="patgenCodeDisplay" class="patgen-code-area" readonly spellcheck="false" placeholder="Your generated AutoCAD/Revit .PAT definition will appear here..."></textarea>
                    </div>

                    <!-- Export Actions -->
                    <div class="patgen-export-actions">
                      <button type="button" class="fluent-btn patgen-action-btn" id="patgenCopyBtn">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        Copy .PAT Code
                      </button>
                      <button type="button" class="fluent-btn fluent-btn-accent patgen-action-btn" id="patgenDownloadBtn">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                          <polyline points="7 10 12 15 17 10"></polyline>
                          <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                        Download .PAT File
                      </button>
                    </div>
                  </div>

                  <!-- Card 5: How to Import into Revit & AutoCAD (Collapsible Guide) -->
                  <div class="fluent-card patgen-card patgen-guide-card">
                    <details class="patgen-details">
                      <summary class="patgen-summary">
                        <strong>📖 How to Load this .PAT File into Autodesk Revit® &amp; AutoCAD®</strong>
                      </summary>
                      <div class="patgen-guide-body">
                        <div class="guide-section">
                          <h5 class="guide-title">Autodesk Revit® Import Steps:</h5>
                          <ol class="guide-steps">
                            <li>Click <strong>Download .PAT File</strong> above to save the pattern file.</li>
                            <li>In Revit, go to the <strong>Manage</strong> tab $\rightarrow$ <strong>Additional Settings</strong> $\rightarrow$ <strong>Fill Patterns</strong>.</li>
                            <li>Select <strong>Model</strong> (or <strong>Drafting</strong>) pattern radio button.</li>
                            <li>Click the <strong>New Pattern</strong> icon at the bottom.</li>
                            <li>Under <em>Type</em>, select <strong>Custom</strong>, then click <strong>Browse...</strong> and select your saved <code>.pat</code> file.</li>
                            <li>Set Import Scale to <code>1.0</code> and click <strong>OK</strong>. Your custom pattern is now ready to apply to any Material or Filled Region!</li>
                          </ol>
                        </div>
                        <div class="guide-section" style="margin-top: 10px;">
                          <h5 class="guide-title">AutoCAD® Import Steps:</h5>
                          <ol class="guide-steps">
                            <li>Type <code>HATCH</code> in the command line to open the Hatch Creation panel.</li>
                            <li>In the Pattern dropdown, choose <strong>Custom</strong>.</li>
                            <li>Click the browse button to locate your saved <code>.pat</code> file, or place the file into your AutoCAD Support File Search Path folder.</li>
                          </ol>
                        </div>
                      </div>
                    </details>
                  </div>

                </div>

              </div>

            </div>`;

html = html.replace(cheatsheetEndMarker, patgenTabHtml);

fs.writeFileSync(indexPath, html, 'utf8');
console.log('HTML updated with Tab 4 and Hatch Pattern Generator successfully.');
