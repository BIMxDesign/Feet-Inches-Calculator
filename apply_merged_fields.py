import re

print("Starting script to merge parameter text fields with abbreviations and implement linework highlights...")

# 1. Update index.html
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Add the revit-param-mapping-footer right inside .revit-arc-solver-card after .revit-arc-two-col-layout
mapping_footer_html = '''                  </div>

                  <!-- MERGED PARAMETER TEXT FIELDS & ABBREVIATIONS BAR -->
                  <div class="revit-param-mapping-footer">
                    <div class="mapping-footer-header">
                      <div class="mapping-title-group">
                        <span class="mapping-footer-title">Revit Family Parameter Names (Abbreviations)</span>
                        <span class="mapping-footer-hint">Customize parameter names to match your family parameters — formulas above update automatically</span>
                      </div>
                    </div>
                    <div class="mapping-footer-grid" id="arcParamMappingGrid">
                      <!-- 5 Parameter Mapping Cards with Abbreviations + Text Fields -->
                    </div>
                  </div>'''

old_layout_end = '''                  </div>

                </div>
              </div>'''

if old_layout_end in html:
    html = html.replace(old_layout_end, mapping_footer_html + '\n                </div>\n              </div>')
    print("Added revit-param-mapping-footer into index.html")
else:
    print("WARNING: old_layout_end not found in index.html")

# Bump version to v=46
html = re.sub(r'style\.css\?v=\d+', 'style.css?v=46', html)
html = re.sub(r'app\.js\?v=\d+', 'app.js?v=46', html)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print("Updated index.html to v=46")

# 2. Update sw.js
with open('sw.js', 'r', encoding='utf-8') as f:
    sw = f.read()
sw = re.sub(r'wincalc-architect-v\d+', 'wincalc-architect-v46', sw)
with open('sw.js', 'w', encoding='utf-8') as f:
    f.write(sw)
print("Updated sw.js to v=46")

# 3. Update style.css
with open('style.css', 'r', encoding='utf-8') as f:
    css = f.read()

new_styles = '''
/* Chip Colors by Parameter */
.chip-L { background: #0066cc; }
.chip-C { background: #0284c7; }
.chip-S { background: #f59e0b; }
.chip-R { background: #10b981; }
.chip-theta { background: #ec4899; }

/* Parameter Selection Button (Yellow Box Area: Label only, no text field) */
.param-btn-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.arc-param-btn.active-param .param-btn-title {
  color: #0066cc;
}

body.dark-theme .arc-param-btn.active-param .param-btn-title {
  color: #38bdf8;
}

/* Merged Revit Family Parameter Names & Abbreviations Footer */
.revit-param-mapping-footer {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--border-subtle);
}

.mapping-footer-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.mapping-footer-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-primary);
}

.mapping-footer-hint {
  font-size: 11px;
  color: var(--text-secondary);
}

.mapping-footer-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

@media (max-width: 960px) {
  .mapping-footer-grid {
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  }
}

.mapping-param-card {
  background: var(--bg-panel);
  border: 1.5px solid var(--border-subtle);
  border-radius: var(--radius-sm, 6px);
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: all 0.15s ease;
}

.mapping-param-card:hover {
  border-color: var(--border-strong);
  background: var(--bg-card);
}

.mapping-param-card.active-known {
  background: rgba(0, 102, 204, 0.06);
  border-color: #0066cc;
  box-shadow: 0 0 0 1px #0066cc;
}

body.dark-theme .mapping-param-card.active-known {
  background: rgba(0, 102, 204, 0.16);
  border-color: #38bdf8;
  box-shadow: 0 0 0 1px #38bdf8;
}

.mapping-param-top {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
}

.mapping-tag {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 11px;
  font-weight: 800;
  color: var(--text-primary);
}

.mapping-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.mapping-known-pill {
  font-size: 9.5px;
  font-weight: 700;
  background: #0066cc;
  color: #ffffff;
  padding: 1px 5px;
  border-radius: 10px;
  text-transform: uppercase;
}

body.dark-theme .mapping-known-pill {
  background: #0284c7;
}

.mapping-input-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mapping-field-label {
  font-size: 10px;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
}

.revit-param-field {
  flex: 1;
  min-width: 0;
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  color: #0066cc;
  background: var(--bg-card);
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  padding: 3px 6px;
  transition: all 0.12s ease;
}

body.dark-theme .revit-param-field {
  color: #38bdf8;
}

.revit-param-field:focus {
  border-color: #0066cc;
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 102, 204, 0.2);
}

/* Clickable legend chips */
.legend-chip.active-chip {
  font-weight: 700;
  color: var(--text-primary);
  background: rgba(0, 102, 204, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
}

.chip-param-name {
  font-family: 'Cascadia Code', Consolas, monospace;
  color: #0066cc;
  font-weight: 600;
  font-size: 10px;
}
'''

css += new_styles
with open('style.css', 'w', encoding='utf-8') as f:
    f.write(css)
print("Updated style.css")

# 4. Update app.js
with open('app.js', 'r', encoding='utf-8') as f:
    app = f.read()

# Update paramList in arcState
old_param_list = '''    // The 5 Parameters metadata
    paramList: [
      { key: 'R', tag: 'R', defaultName: 'RAD', desc: 'Radius', isAngle: false, unit: 'ft' },
      { key: 'theta', tag: 'θ', defaultName: 'ANGLE_1', desc: 'Included angle', isAngle: true, unit: 'deg' },
      { key: 'C', tag: 'C', defaultName: 'C', desc: 'Chord length', isAngle: false, unit: 'ft' },
      { key: 'S', tag: 'S', defaultName: 'S', desc: 'Sagitta (arc height)', isAngle: false, unit: 'ft' },
      { key: 'L', tag: 'L', defaultName: 'L', desc: 'Arc length', isAngle: false, unit: 'ft' }
    ],'''

new_param_list = '''    // The 5 Parameters metadata
    paramList: [
      { key: 'R', tag: 'R', name: 'Radius', defaultName: 'RAD', desc: 'Center to Arc', isAngle: false, unit: 'ft' },
      { key: 'theta', tag: 'θ', name: 'Included Angle', defaultName: 'ANGLE_1', desc: 'Included angle (θ)', isAngle: true, unit: 'deg' },
      { key: 'C', tag: 'C', name: 'Chord Length', defaultName: 'C', desc: 'Chord length (Span)', isAngle: false, unit: 'ft' },
      { key: 'S', tag: 'S', name: 'Sagitta (Rise)', defaultName: 'S', desc: 'Sagitta (Arc height)', isAngle: false, unit: 'ft' },
      { key: 'L', tag: 'L', name: 'Arc Length', defaultName: 'L', desc: 'Arc length (Curve)', isAngle: false, unit: 'ft' }
    ],'''

if old_param_list in app:
    app = app.replace(old_param_list, new_param_list)
    print("Updated paramList in app.js")
else:
    print("WARNING: old_param_list not found in app.js")

# Update toggleArcLock and setArcPreset to also update mapping footer and legend
old_toggle = '''    this.arcState.locked = locked;
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();
  },'''

new_toggle = '''    this.arcState.locked = locked;
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();
    this.renderArcMappingFooter();
    this.updateLegendChips();
  },'''

app = app.replace(old_toggle, new_toggle)
print("Updated toggleArcLock in app.js")

old_preset = '''    this.arcState.locked = [...keys];
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();
  },'''

new_preset = '''    this.arcState.locked = [...keys];
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();
    this.renderArcMappingFooter();
    this.updateLegendChips();
  },'''

app = app.replace(old_preset, new_preset)
print("Updated setArcPreset in app.js")

# Replace renderArcWheel with Linework Highlighting implementation
old_render_wheel = '''  // Render the Clean Interactive Arc Diagram without rotary wheel or red box
  renderArcWheel() {
    const container = document.getElementById('arcWheelContainer');
    if (!container) return;

    const locked = this.arcState.locked;

    // ViewBox: 380 x 260
    const vw = 380, vh = 260;
    const oX = 190, oY = 215;
    const rDraw = 150;
    const halfAngleDeg = 45;
    const halfAngleRad = (halfAngleDeg * Math.PI) / 180;

    const pLeftX = oX - rDraw * Math.sin(halfAngleRad);
    const pLeftY = oY - rDraw * Math.cos(halfAngleRad);
    const pRightX = oX + rDraw * Math.sin(halfAngleRad);
    const pRightY = pLeftY;
    const pCrownX = oX;
    const pCrownY = oY - rDraw;

    // Arc path (largeArc = 0, sweep = 1)
    const arcPath = `M ${pLeftX} ${pLeftY} A ${rDraw} ${rDraw} 0 0 1 ${pRightX} ${pRightY}`;

    // Helper for interactive selection badge on the drawing (No lock icons)
    const renderBadge = (key, label, x, y) => {
      const isSelected = locked.includes(key);
      const bgFill = isSelected ? '#0066cc' : 'var(--bg-card)';
      const textFill = isSelected ? '#ffffff' : 'var(--text-primary)';
      const stroke = isSelected ? '#0052a3' : 'var(--border-strong)';
      const strokeWidth = isSelected ? '2' : '1.2';
      const shadow = isSelected ? 'drop-shadow(0 2px 4px rgba(0,102,204,0.35))' : 'drop-shadow(0 1px 3px rgba(0,0,0,0.12))';

      return `
        <g class="drawing-tag" data-tag="${key}" transform="translate(${x}, ${y})" style="cursor: pointer;">
          <rect x="-16" y="-12" width="32" height="24" rx="5" fill="${bgFill}" stroke="${stroke}" stroke-width="${strokeWidth}" filter="${shadow}"/>
          <text x="0" y="1" text-anchor="middle" dominant-baseline="middle" font-family="'Segoe UI', -apple-system, sans-serif" font-size="12" font-weight="700" fill="${textFill}">
            ${label}
          </text>
        </g>
      `;
    };

    container.innerHTML = `
      <svg viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%; display: block; user-select: none;">
        <!-- Base grid line -->
        <line x1="20" y1="${pLeftY}" x2="${vw - 20}" y2="${pLeftY}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="3,3"/>

        <!-- Radial lines connecting O to arc endpoints -->
        <line x1="${oX}" y1="${oY}" x2="${pLeftX}" y2="${pLeftY}" stroke="#64748b" stroke-width="2"/>
        <line x1="${oX}" y1="${oY}" x2="${pRightX}" y2="${pRightY}" stroke="#64748b" stroke-width="2"/>

        <!-- Chord line (Base) -->
        <line x1="${pLeftX}" y1="${pLeftY}" x2="${pRightX}" y2="${pRightY}" stroke="#64748b" stroke-width="2.5"/>

        <!-- Sagitta dashed vertical line -->
        <line x1="${oX}" y1="${pLeftY}" x2="${pCrownX}" y2="${pCrownY}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4,3"/>

        <!-- Included angle wedge arc at O -->
        <path d="M ${oX - 22} ${oY - 22} A 30 30 0 0 1 ${oX + 22} ${oY - 22}" fill="rgba(236, 72, 153, 0.08)" stroke="#ec4899" stroke-width="1.5"/>

        <!-- Center point dot -->
        <circle cx="${oX}" cy="${oY}" r="4" fill="var(--text-primary)"/>

        <!-- Arc Curve (Vibrant Blue) -->
        <path d="${arcPath}" fill="none" stroke="#0066cc" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${pLeftX}" cy="${pLeftY}" r="4" fill="#0066cc"/>
        <circle cx="${pRightX}" cy="${pRightY}" r="4" fill="#0066cc"/>

        <!-- 5 Interactive Lock Badges on the drawing -->
        <!-- L: above arc curve -->
        ${renderBadge('L', 'L', oX, pCrownY - 18)}

        <!-- S: next to sagitta line -->
        ${renderBadge('S', 'S', oX + 28, (pLeftY + pCrownY) / 2)}

        <!-- C: on chord line -->
        ${renderBadge('C', 'C', oX - 38, pLeftY)}

        <!-- theta: inside angle wedge -->
        ${renderBadge('theta', 'θ', oX, oY - 34)}

        <!-- R: on right radial line -->
        ${renderBadge('R', 'R', (oX + pRightX) / 2 + 14, (oY + pRightY) / 2 + 10)}
      </svg>
    `;

    // Hook up click on drawing tags
    container.querySelectorAll('.drawing-tag').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        SoundEngine.playClick();
        const tagKey = el.dataset.tag;
        this.toggleArcLock(tagKey);
      });
    });
  },'''

new_render_wheel = '''  // Render the Clean Interactive Arc Diagram with Linework Highlighting for Known Parameters
  renderArcWheel() {
    const container = document.getElementById('arcWheelContainer');
    if (!container) return;

    const locked = this.arcState.locked;
    const isLocked = k => locked.includes(k);

    // ViewBox: 380 x 260
    const vw = 380, vh = 260;
    const oX = 190, oY = 215;
    const rDraw = 150;
    const halfAngleDeg = 45;
    const halfAngleRad = (halfAngleDeg * Math.PI) / 180;

    const pLeftX = oX - rDraw * Math.sin(halfAngleRad);
    const pLeftY = oY - rDraw * Math.cos(halfAngleRad);
    const pRightX = oX + rDraw * Math.sin(halfAngleRad);
    const pRightY = pLeftY;
    const pCrownX = oX;
    const pCrownY = oY - rDraw;

    // Arc path (largeArc = 0, sweep = 1)
    const arcPath = `M ${pLeftX} ${pLeftY} A ${rDraw} ${rDraw} 0 0 1 ${pRightX} ${pRightY}`;

    // Distinct Linework Highlight Calculations based on Selected Known Parameters
    // 1. Arc Curve L
    const isL = isLocked('L');
    const strokeL = isL ? '#0066cc' : '#94a3b8';
    const widthL = isL ? '5.5' : '2.2';
    const opacityL = isL ? '1' : '0.4';
    const filterL = isL ? 'filter="drop-shadow(0 2px 6px rgba(0,102,204,0.65))"' : '';

    // 2. Chord Baseline C
    const isC = isLocked('C');
    const strokeC = isC ? '#0284c7' : '#94a3b8';
    const widthC = isC ? '5' : '2';
    const opacityC = isC ? '1' : '0.4';
    const filterC = isC ? 'filter="drop-shadow(0 2px 5px rgba(2,132,199,0.65))"' : '';

    // 3. Sagitta (Rise) S
    const isS = isLocked('S');
    const strokeS = isS ? '#f59e0b' : '#94a3b8';
    const widthS = isS ? '4.5' : '1.8';
    const opacityS = isS ? '1' : '0.4';
    const dashS = isS ? 'none' : '4,3';
    const filterS = isS ? 'filter="drop-shadow(0 2px 5px rgba(245,158,11,0.65))"' : '';

    // 4. Radius Radial Lines R
    const isR = isLocked('R');
    const strokeR = isR ? '#10b981' : '#94a3b8';
    const widthR = isR ? '4' : '1.8';
    const opacityR = isR ? '1' : '0.4';
    const filterR = isR ? 'filter="drop-shadow(0 2px 6px rgba(16,185,129,0.65))"' : '';

    // 5. Central Angle Wedge theta
    const isTheta = isLocked('theta');
    const strokeTheta = isTheta ? '#ec4899' : '#94a3b8';
    const widthTheta = isTheta ? '3' : '1.2';
    const fillTheta = isTheta ? 'rgba(236, 72, 153, 0.22)' : 'none';
    const opacityTheta = isTheta ? '1' : '0.4';
    const filterTheta = isTheta ? 'filter="drop-shadow(0 2px 5px rgba(236,72,153,0.65))"' : '';

    // Vertex points styling
    const endDotRadius = (isL || isC) ? 5.5 : 3.5;
    const endDotFill = (isL || isC) ? '#0066cc' : '#94a3b8';
    const endDotStroke = (isL || isC) ? '#ffffff' : 'none';

    const crownDotRadius = (isS || isL) ? 5.5 : 3.5;
    const crownDotFill = (isS || isL) ? '#f59e0b' : '#94a3b8';

    const originDotRadius = (isR || isTheta) ? 5.5 : 3.5;
    const originDotFill = (isR || isTheta) ? '#10b981' : '#94a3b8';

    // Helper for interactive selection badge on the drawing
    const renderBadge = (key, label, x, y) => {
      const isSelected = locked.includes(key);
      const tagColors = {
        'L': '#0066cc',
        'C': '#0284c7',
        'S': '#d97706',
        'R': '#059669',
        'theta': '#db2777'
      };
      const activeColor = tagColors[key] || '#0066cc';
      const bgFill = isSelected ? activeColor : 'var(--bg-card)';
      const textFill = isSelected ? '#ffffff' : 'var(--text-primary)';
      const stroke = isSelected ? activeColor : 'var(--border-strong)';
      const strokeWidth = isSelected ? '2' : '1.2';
      const shadow = isSelected ? `drop-shadow(0 2px 6px ${activeColor}88)` : 'drop-shadow(0 1px 3px rgba(0,0,0,0.12))';

      return `
        <g class="drawing-tag" data-tag="${key}" transform="translate(${x}, ${y})" style="cursor: pointer;">
          <rect x="-16" y="-12" width="32" height="24" rx="5" fill="${bgFill}" stroke="${stroke}" stroke-width="${strokeWidth}" filter="${shadow}"/>
          <text x="0" y="1" text-anchor="middle" dominant-baseline="middle" font-family="'Segoe UI', -apple-system, sans-serif" font-size="12" font-weight="700" fill="${textFill}">
            ${label}
          </text>
        </g>
      `;
    };

    container.innerHTML = `
      <svg viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%; display: block; user-select: none;">
        <!-- Base reference grid line -->
        <line x1="20" y1="${pLeftY}" x2="${vw - 20}" y2="${pLeftY}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="3,3" opacity="0.6"/>

        <!-- Included angle wedge at Origin O (θ) -->
        <path class="drawing-linework" data-tag="theta" d="M ${oX} ${oY} L ${oX - 24} ${oY - 24} A 34 34 0 0 1 ${oX + 24} ${oY - 24} Z" fill="${fillTheta}" stroke="${strokeTheta}" stroke-width="${widthTheta}" opacity="${opacityTheta}" ${filterTheta} style="cursor: pointer;"/>

        <!-- Radial lines (R) -->
        <line class="drawing-linework" data-tag="R" x1="${oX}" y1="${oY}" x2="${pLeftX}" y2="${pLeftY}" stroke="${strokeR}" stroke-width="${widthR}" opacity="${opacityR}" stroke-linecap="round" ${filterR} style="cursor: pointer;"/>
        <line class="drawing-linework" data-tag="R" x1="${oX}" y1="${oY}" x2="${pRightX}" y2="${pRightY}" stroke="${strokeR}" stroke-width="${widthR}" opacity="${opacityR}" stroke-linecap="round" ${filterR} style="cursor: pointer;"/>

        <!-- Chord line (C) -->
        <line class="drawing-linework" data-tag="C" x1="${pLeftX}" y1="${pLeftY}" x2="${pRightX}" y2="${pRightY}" stroke="${strokeC}" stroke-width="${widthC}" opacity="${opacityC}" stroke-linecap="round" ${filterC} style="cursor: pointer;"/>

        <!-- Sagitta vertical line (S) -->
        <line class="drawing-linework" data-tag="S" x1="${oX}" y1="${pLeftY}" x2="${pCrownX}" y2="${pCrownY}" stroke="${strokeS}" stroke-width="${widthS}" stroke-dasharray="${dashS}" opacity="${opacityS}" stroke-linecap="round" ${filterS} style="cursor: pointer;"/>

        <!-- Arc Curve (L) -->
        <path class="drawing-linework" data-tag="L" d="${arcPath}" fill="none" stroke="${strokeL}" stroke-width="${widthL}" opacity="${opacityL}" stroke-linecap="round" ${filterL} style="cursor: pointer;"/>

        <!-- Key geometry landmark vertices -->
        <circle cx="${pLeftX}" cy="${pLeftY}" r="${endDotRadius}" fill="${endDotFill}" stroke="${endDotStroke}" stroke-width="1.5"/>
        <circle cx="${pRightX}" cy="${pRightY}" r="${endDotRadius}" fill="${endDotFill}" stroke="${endDotStroke}" stroke-width="1.5"/>
        <circle cx="${pCrownX}" cy="${pCrownY}" r="${crownDotRadius}" fill="${crownDotFill}" stroke="#ffffff" stroke-width="1.5"/>
        <circle cx="${oX}" cy="${oY}" r="${originDotRadius}" fill="${originDotFill}" stroke="#ffffff" stroke-width="1.5"/>

        <!-- 5 Interactive Badges on the drawing -->
        <!-- L: above arc curve -->
        ${renderBadge('L', 'L', oX, pCrownY - 18)}

        <!-- S: next to sagitta line -->
        ${renderBadge('S', 'S', oX + 28, (pLeftY + pCrownY) / 2)}

        <!-- C: on chord line -->
        ${renderBadge('C', 'C', oX - 38, pLeftY)}

        <!-- theta: inside angle wedge -->
        ${renderBadge('theta', 'θ', oX, oY - 34)}

        <!-- R: on right radial line -->
        ${renderBadge('R', 'R', (oX + pRightX) / 2 + 14, (oY + pRightY) / 2 + 10)}
      </svg>
    `;

    // Hook up click on drawing tags
    container.querySelectorAll('.drawing-tag').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        SoundEngine.playClick();
        const tagKey = el.dataset.tag;
        this.toggleArcLock(tagKey);
      });
    });

    // Hook up click on linework directly to select parameter
    container.querySelectorAll('.drawing-linework').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        SoundEngine.playClick();
        const tagKey = el.dataset.tag;
        this.toggleArcLock(tagKey);
      });
    });
  },'''

if old_render_wheel in app:
    app = app.replace(old_render_wheel, new_render_wheel)
    print("Replaced renderArcWheel in app.js")
else:
    print("WARNING: old_render_wheel not found in app.js")

# Replace renderArcTable: yellow box area ONLY shows label, NO text field!
old_render_table = '''  // Render the Clean Mapping Parameters & Formulas list
  renderArcTable() {
    const container = document.getElementById('arcParamRowsContainer');
    if (!container) return;

    const locked = this.arcState.locked;
    const isLocked = k => locked.includes(k);

    let html = '';

    this.arcState.paramList.forEach(p => {
      const isParamKnown = isLocked(p.key);
      const name = this.arcState.names[p.key];
      const formula = this.arcState.formulas[p.key];

      const btnClass = isParamKnown ? 'arc-param-btn active-param' : 'arc-param-btn';
      const rowClass = isParamKnown ? 'arc-param-row row-active' : 'arc-param-row';

      html += `
        <div class="${rowClass}">
          <!-- Parameter Button (Yellow Box Area -> Selectable Button) -->
          <div class="${btnClass}" data-key="${p.key}" role="button" tabindex="0" title="Click to select ${p.name} as known parameter">
            <div class="param-btn-main">
              <span class="param-tag-badge">${p.tag}</span>
              <input type="text" class="arc-param-name-input" data-key="${p.key}" value="${this.escapeHtml(name)}" spellcheck="false" title="Rename parameter to match your Revit family" onclick="event.stopPropagation()" onfocus="event.stopPropagation()">
            </div>
            <span class="param-desc-sub">${p.desc}</span>
          </div>

          <!-- Formula / Status Column (Extended to Full Red Box Length) -->
          <div class="param-formula-col">
            ${isParamKnown ? `
              <div class="known-param-box">
                <span class="badge-dot"></span> KNOWN PARAMETER
              </div>
            ` : `
              <div class="param-formula-snippet">
                <code class="formula-syntax-code">= ${this.escapeHtml(formula)}</code>
                <button type="button" class="btn-copy-param-formula" data-formula="${this.escapeHtml(formula)}" title="Copy Revit Formula">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>Copy</span>
                </button>
              </div>
            `}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Attach listeners to Parameter Buttons (Yellow box area buttons)
    container.querySelectorAll('.arc-param-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        this.toggleArcLock(btn.dataset.key);
      });
    });

    // Attach listeners to Parameter Name Inputs
    container.querySelectorAll('.arc-param-name-input').forEach(inp => {
      inp.addEventListener('input', (e) => {
        e.stopPropagation();
        const key = inp.dataset.key;
        const val = inp.value.trim() || inp.dataset.key;
        this.arcState.names[key] = val;
        this.solveArcEngine();
        this.updateFormulaSnippetsOnly();
      });
    });

    // Attach listeners to COPY buttons with modern SVG icon feedback
    container.querySelectorAll('.btn-copy-param-formula').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const formula = btn.dataset.formula;
        this.copyParamFormula(formula, btn);
      });
    });
  },'''

new_render_table = '''  // Render the Clean Mapping Parameters & Formulas list (Label Only on Button, No Text Field)
  renderArcTable() {
    const container = document.getElementById('arcParamRowsContainer');
    if (!container) return;

    const locked = this.arcState.locked;
    const isLocked = k => locked.includes(k);

    let html = '';

    this.arcState.paramList.forEach(p => {
      const isParamKnown = isLocked(p.key);
      const formula = this.arcState.formulas[p.key];

      const btnClass = isParamKnown ? 'arc-param-btn active-param' : 'arc-param-btn';
      const rowClass = isParamKnown ? 'arc-param-row row-active' : 'arc-param-row';

      html += `
        <div class="${rowClass}">
          <!-- Parameter Button (Yellow Box Area -> Clean Label Button, No Text Field) -->
          <div class="${btnClass}" data-key="${p.key}" role="button" tabindex="0" title="Click to select ${p.name} as known parameter">
            <div class="param-btn-main">
              <span class="param-tag-badge tag-${p.key}">${p.tag}</span>
              <span class="param-btn-title">${p.name}</span>
            </div>
            <span class="param-desc-sub">${p.desc}</span>
          </div>

          <!-- Formula / Status Column (Extended across remaining length) -->
          <div class="param-formula-col">
            ${isParamKnown ? `
              <div class="known-param-box">
                <span class="badge-dot"></span> KNOWN PARAMETER
              </div>
            ` : `
              <div class="param-formula-snippet">
                <code class="formula-syntax-code">= ${this.escapeHtml(formula)}</code>
                <button type="button" class="btn-copy-param-formula" data-formula="${this.escapeHtml(formula)}" title="Copy Revit Formula">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  <span>Copy</span>
                </button>
              </div>
            `}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Attach click listeners to Parameter Buttons
    container.querySelectorAll('.arc-param-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        this.toggleArcLock(btn.dataset.key);
      });
    });

    // Attach listeners to COPY buttons with modern SVG icon feedback
    container.querySelectorAll('.btn-copy-param-formula').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const formula = btn.dataset.formula;
        this.copyParamFormula(formula, btn);
      });
    });
  },

  // Render the Merged Parameter Names & Abbreviations Footer
  renderArcMappingFooter() {
    const container = document.getElementById('arcParamMappingGrid');
    if (!container) return;

    const locked = this.arcState.locked;
    const isLocked = k => locked.includes(k);

    let html = '';
    this.arcState.paramList.forEach(p => {
      const isKnown = isLocked(p.key);
      const name = this.arcState.names[p.key] || p.defaultName;

      html += `
        <div class="mapping-param-card ${isKnown ? 'active-known' : ''}" data-key="${p.key}">
          <div class="mapping-param-top" title="Click to select ${p.name} as known parameter">
            <span class="chip-color chip-${p.key}"></span>
            <span class="mapping-tag">${p.tag}</span>
            <span class="mapping-title">${p.name}</span>
            ${isKnown ? '<span class="mapping-known-pill">Known</span>' : ''}
          </div>
          <div class="mapping-input-row">
            <span class="mapping-field-label">Revit Param:</span>
            <input type="text" class="revit-param-field" data-key="${p.key}" value="${this.escapeHtml(name)}" placeholder="${p.defaultName}" spellcheck="false" title="Customize Revit parameter name">
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Attach click on mapping header to toggle known parameter
    container.querySelectorAll('.mapping-param-top').forEach(el => {
      el.addEventListener('click', () => {
        const card = el.closest('.mapping-param-card');
        if (card) {
          SoundEngine.playClick();
          this.toggleArcLock(card.dataset.key);
        }
      });
    });

    // Attach input listeners to update formulas live
    container.querySelectorAll('.revit-param-field').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const key = inp.dataset.key;
        const val = inp.value.trim() || this.arcState.paramList.find(p => p.key === key).defaultName;
        this.arcState.names[key] = val;
        this.solveArcEngine();
        this.updateFormulaSnippetsOnly();
        this.updateLegendChips();
      });
    });
  },

  // Render / Update the Legend Chips under the Arc Diagram
  updateLegendChips() {
    const container = document.getElementById('arcDiagramLegendBar');
    if (!container) return;

    const locked = this.arcState.locked;
    const isLocked = k => locked.includes(k);

    let html = '';
    this.arcState.paramList.forEach(p => {
      const isKnown = isLocked(p.key);
      const name = this.arcState.names[p.key] || p.defaultName;
      html += `
        <span class="legend-chip ${isKnown ? 'active-chip' : ''}" data-key="${p.key}" style="cursor: pointer;" title="Click to select ${p.name}">
          <span class="chip-color chip-${p.key}"></span>
          <strong>${p.tag}:</strong> ${p.name} <span class="chip-param-name">(${this.escapeHtml(name)})</span>
        </span>
      `;
    });

    container.innerHTML = html;

    container.querySelectorAll('.legend-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        SoundEngine.playClick();
        this.toggleArcLock(chip.dataset.key);
      });
    });
  },'''

if old_render_table in app:
    app = app.replace(old_render_table, new_render_table)
    print("Replaced renderArcTable in app.js")
else:
    print("WARNING: old_render_table not found in app.js")

# In init or renderGeomSub, ensure renderArcMappingFooter and updateLegendChips are called
old_init_calls = '''    this.bindEvents();
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();'''

new_init_calls = '''    this.bindEvents();
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();
    this.renderArcMappingFooter();
    this.updateLegendChips();'''

if old_init_calls in app:
    app = app.replace(old_init_calls, new_init_calls)
    print("Updated init calls in app.js")
else:
    print("WARNING: old_init_calls not found in app.js")

# In renderGeomSub, ensure it refreshes arc when navigating
old_sub = '''  renderGeomSub() {
    if (this.activeGeomSub === 'arc') this.solveArc();'''

new_sub = '''  renderGeomSub() {
    if (this.activeGeomSub === 'arc') {
      this.solveArcEngine();
      this.renderArcWheel();
      this.renderArcTable();
      this.renderArcMappingFooter();
      this.updateLegendChips();
    }'''

if old_sub in app:
    app = app.replace(old_sub, new_sub)
    print("Updated renderGeomSub in app.js")
else:
    print("WARNING: old_sub not found in app.js")

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(app)
print("Updated app.js")
print("All updates applied!")
