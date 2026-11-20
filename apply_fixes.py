import re

print("Starting updates...")

# 1. Update index.html
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Update hints
html = html.replace(
    'Click any two tags in the drawing to lock them as known parameters',
    'Click any two tags in the drawing to select them as known parameters'
)
html = html.replace(
    'Click 🔒 / 🔓 to lock 2 known parameters. Formulas below generate automatically.',
    'Select any 2 known parameters below. Formulas generate automatically for Revit family types.'
)

# Bump cache to v=44
html = re.sub(r'href="style\.css\?v=\d+"', 'href="style.css?v=44"', html)
html = re.sub(r'src="app\.js\?v=\d+"', 'src="app.js?v=44"', html)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print("Updated index.html")

# 2. Update sw.js
with open('sw.js', 'r', encoding='utf-8') as f:
    sw = f.read()

sw = re.sub(r'wincalc-architect-v\d+', 'wincalc-architect-v44', sw)
with open('sw.js', 'w', encoding='utf-8') as f:
    f.write(sw)
print("Updated sw.js")

# 3. Update app.js
with open('app.js', 'r', encoding='utf-8') as f:
    app = f.read()

# Replace renderBadge in renderArcWheel to remove lock icon
old_render_badge = '''    // Helper for interactive lock badge on the drawing
    const renderBadge = (key, label, x, y) => {
      const isParamLocked = locked.includes(key);
      const bgFill = isParamLocked ? '#0066cc' : 'var(--bg-card)';
      const textFill = isParamLocked ? '#ffffff' : 'var(--text-primary)';
      const stroke = isParamLocked ? '#0066cc' : 'var(--border-strong)';
      const lockIcon = isParamLocked ? '🔒' : '🔓';

      return `
        <g class="drawing-tag" data-tag="${key}" transform="translate(${x}, ${y})" style="cursor: pointer;">
          <rect x="-18" y="-12" width="36" height="24" rx="4" fill="${bgFill}" stroke="${stroke}" stroke-width="1.5" filter="drop-shadow(0 1px 3px rgba(0,0,0,0.12))"/>
          <text x="0" y="1" text-anchor="middle" dominant-baseline="middle" font-family="'Segoe UI Emoji', 'Apple Color Emoji', 'Cascadia Code', Consolas, sans-serif" font-size="11" font-weight="700" fill="${textFill}">
            ${lockIcon} ${label}
          </text>
        </g>
      `;
    };'''

new_render_badge = '''    // Helper for interactive selection badge on the drawing (No lock icons)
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
    };'''

if old_render_badge in app:
    app = app.replace(old_render_badge, new_render_badge)
    print("Replaced renderBadge in app.js")
else:
    print("WARNING: old_render_badge not found in app.js")

# Replace renderArcTable
old_render_table = '''  // Render the Clean Mapping Parameters & Formulas list
  renderArcTable() {
    const container = document.getElementById('arcParamRowsContainer');
    if (!container) return;

    const locked = this.arcState.locked;
    const isLocked = k => locked.includes(k);

    let html = '';

    this.arcState.paramList.forEach(p => {
      const lockedState = isLocked(p.key);
      const name = this.arcState.names[p.key];
      const formula = this.arcState.formulas[p.key];

      const lockBtnClass = lockedState ? 'btn-param-lock locked' : 'btn-param-lock unlocked';
      const lockIcon = lockedState ? '🔒' : '🔓';
      const rowClass = lockedState ? 'arc-param-row row-locked' : 'arc-param-row';

      html += `
        <div class="${rowClass}">
          <!-- Lock Button (Left) -->
          <button type="button" class="${lockBtnClass}" data-key="${p.key}" title="${lockedState ? 'Locked (Known Parameter)' : 'Click to Lock as Known Parameter'}">
            ${lockIcon}
          </button>

          <!-- Parameter Mapping Column -->
          <div class="param-name-wrap">
            <div class="param-name-row">
              <span class="param-tag-badge">${p.tag}</span>
              <input type="text" class="arc-param-name-input" data-key="${p.key}" value="${this.escapeHtml(name)}" spellcheck="false" title="Rename parameter to match your Revit family">
            </div>
            <span class="param-desc-sub">${p.desc}</span>
          </div>

          <!-- Formula / Status Column -->
          <div class="param-formula-col">
            ${lockedState ? `
              <div class="known-locked-badge">
                <span class="badge-dot"></span> Known Parameter (Locked)
              </div>
            ` : `
              <div class="param-formula-snippet">
                <code class="formula-syntax-code">= ${this.escapeHtml(formula)}</code>
                <button type="button" class="btn-copy-param-formula" data-formula="${this.escapeHtml(formula)}" title="Copy Revit Formula">
                  COPY
                </button>
              </div>
            `}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Attach listeners to Lock Buttons
    container.querySelectorAll('.btn-param-lock').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        this.toggleArcLock(btn.dataset.key);
      });
    });

    // Attach listeners to Parameter Name Inputs
    container.querySelectorAll('.arc-param-name-input').forEach(inp => {
      inp.addEventListener('input', () => {
        const key = inp.dataset.key;
        const val = inp.value.trim() || inp.dataset.key;
        this.arcState.names[key] = val;
        this.solveArcEngine();
        this.updateFormulaSnippetsOnly();
      });
    });

    // Attach listeners to COPY buttons
    container.querySelectorAll('.btn-copy-param-formula').forEach(btn => {
      btn.addEventListener('click', () => {
        const formula = btn.dataset.formula;
        this.copyFormula(formula);
      });
    });
  },'''

new_render_table = '''  // Render the Clean Mapping Parameters & Formulas list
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
  },

  // Modern copy handler with SVG icon feedback
  copyParamFormula(formula, btn) {
    if (!formula) return;
    this.copyFormula(formula);
    if (!btn) return;
    btn.classList.add('copied');
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      <span>Copied!</span>
    `;
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
        <span>Copy</span>
      `;
    }, 1800);
  },'''

if old_render_table in app:
    app = app.replace(old_render_table, new_render_table)
    print("Replaced renderArcTable in app.js")
else:
    print("WARNING: old_render_table not found in app.js")

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(app)
print("Updated app.js")

# 4. Update style.css
with open('style.css', 'r', encoding='utf-8') as f:
    css = f.read()

# Replace the styles for the parameter table rows and lock buttons
old_styles = '''/* Lock Button */
.btn-param-lock {
  width: 32px;
  height: 32px;
  border-radius: 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.12s ease;
}

.btn-param-lock.locked {
  background: #0066cc;
  color: #ffffff;
  border: none;
  box-shadow: 0 1px 4px rgba(0, 102, 204, 0.3);
}

.btn-param-lock.unlocked {
  background: var(--bg-panel);
  color: var(--text-secondary);
  border: 1px solid var(--border-strong);
}

.btn-param-lock.unlocked:hover {
  border-color: #0066cc;
  color: #0066cc;
}'''

new_styles = '''/* Parameter Selection Button (Yellow Box Area) */
.arc-param-btn {
  flex: 0 0 200px;
  max-width: 200px;
  min-height: 48px;
  padding: 6px 12px;
  border-radius: var(--radius-sm, 6px);
  background: var(--bg-panel);
  border: 1.5px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
}

.arc-param-btn:hover {
  background: var(--bg-card);
  border-color: #0066cc;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.arc-param-btn.active-param {
  background: rgba(0, 102, 204, 0.08);
  border-color: #0066cc;
  box-shadow: 0 0 0 1px #0066cc, 0 2px 6px rgba(0, 102, 204, 0.15);
}

body.dark-theme .arc-param-btn.active-param {
  background: rgba(0, 102, 204, 0.18);
  border-color: #38bdf8;
  box-shadow: 0 0 0 1px #38bdf8, 0 2px 6px rgba(56, 189, 248, 0.2);
}'''

if old_styles in css:
    css = css.replace(old_styles, new_styles)
    print("Replaced lock button styles with arc-param-btn in style.css")
else:
    print("WARNING: old_styles not found in style.css")

# Also update the bottom styles for arc-param-row, known-locked-badge, etc.
old_bottom_css = '''.arc-param-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 6px;
  border-bottom: 1px solid var(--border-subtle);
  transition: background 0.12s ease;
}

.arc-param-row:last-child {
  border-bottom: none;
}

.arc-param-row.row-locked {
  background: rgba(0, 102, 204, 0.03);
}

body.dark-theme .arc-param-row.row-locked {
  background: rgba(0, 102, 204, 0.08);
}

.param-name-wrap {
  width: 170px;
  flex-shrink: 0;
}

.param-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.param-tag-badge {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 11px;
  font-weight: 800;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  padding: 1px 6px;
  border-radius: 4px;
  color: var(--text-primary);
  width: 22px;
  text-align: center;
}

.arc-param-name-input {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 13.5px;
  font-weight: 700;
  color: #0066cc;
  border: none;
  background: transparent;
  border-bottom: 1px dashed transparent;
  width: 100px;
}

body.dark-theme .arc-param-name-input {
  color: #38bdf8;
}

.arc-param-name-input:focus {
  border-bottom: 1px dashed #0066cc;
  outline: none;
}

.param-desc-sub {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 2px;
  display: block;
}

.param-formula-col {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.known-locked-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(0, 102, 204, 0.1);
  border: 1px solid rgba(0, 102, 204, 0.3);
  color: #0066cc;
  font-size: 11px;
  font-weight: 700;
  padding: 6px 14px;
  border-radius: 16px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

body.dark-theme .known-locked-badge {
  color: #38bdf8;
  background: rgba(0, 102, 204, 0.2);
}

.known-locked-badge .badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0066cc;
}

body.dark-theme .known-locked-badge .badge-dot {
  background: #38bdf8;
}

.param-formula-snippet {
  width: 100%;
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  padding: 6px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}'''

new_bottom_css = '''.arc-param-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 4px;
  border-bottom: 1px solid var(--border-subtle);
  width: 100%;
  transition: background 0.12s ease;
}

.arc-param-row:last-child {
  border-bottom: none;
}

.arc-param-row.row-active {
  background: rgba(0, 102, 204, 0.02);
}

body.dark-theme .arc-param-row.row-active {
  background: rgba(0, 102, 204, 0.05);
}

.param-btn-main {
  display: flex;
  align-items: center;
  gap: 8px;
}

.param-tag-badge {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 11px;
  font-weight: 800;
  background: var(--bg-card);
  border: 1px solid var(--border-strong);
  padding: 1px 6px;
  border-radius: 4px;
  color: var(--text-primary);
  min-width: 22px;
  text-align: center;
  transition: all 0.12s ease;
}

.arc-param-btn.active-param .param-tag-badge {
  background: #0066cc;
  color: #ffffff;
  border-color: #0066cc;
}

body.dark-theme .arc-param-btn.active-param .param-tag-badge {
  background: #0284c7;
  border-color: #38bdf8;
}

.arc-param-name-input {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 13.5px;
  font-weight: 700;
  color: #0066cc;
  border: none;
  background: transparent;
  border-bottom: 1px dashed transparent;
  width: 100%;
  cursor: text;
}

body.dark-theme .arc-param-name-input {
  color: #38bdf8;
}

.arc-param-name-input:focus {
  border-bottom: 1px dashed #0066cc;
  outline: none;
}

.param-desc-sub {
  font-size: 10.5px;
  color: var(--text-secondary);
  margin-top: 2px;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.param-formula-col {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  width: 100%;
}

/* Extended Red Box Length: Known Parameter Box */
.known-param-box {
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(0, 102, 204, 0.08);
  border: 1.5px solid rgba(0, 102, 204, 0.35);
  border-radius: var(--radius-sm, 6px);
  color: #0066cc;
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  padding: 8px 16px;
  box-sizing: border-box;
}

body.dark-theme .known-param-box {
  background: rgba(0, 102, 204, 0.18);
  border-color: rgba(56, 189, 248, 0.4);
  color: #38bdf8;
}

.known-param-box .badge-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #0066cc;
}

body.dark-theme .known-param-box .badge-dot {
  background: #38bdf8;
}

/* Extended Red Box Length: Formula Snippet Box */
.param-formula-snippet {
  width: 100%;
  min-height: 48px;
  background: var(--bg-panel);
  border: 1.5px solid var(--border-subtle);
  border-radius: var(--radius-sm, 6px);
  padding: 6px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-sizing: border-box;
  transition: border-color 0.15s ease;
}

.param-formula-snippet:hover {
  border-color: var(--border-strong);
}

.formula-syntax-code {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 13px;
  font-weight: 700;
  color: #0066cc;
  word-break: break-all;
  user-select: all;
  flex: 1;
  min-width: 0;
}

body.dark-theme .formula-syntax-code {
  color: #38bdf8;
}

/* Modern Copy Button with SVG Icon */
.btn-copy-param-formula {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm, 6px);
  font-family: 'Segoe UI', -apple-system, sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.btn-copy-param-formula:hover {
  background: #0066cc;
  color: #ffffff;
  border-color: #0066cc;
}

.btn-copy-param-formula:hover svg {
  stroke: #ffffff;
}

.btn-copy-param-formula.copied {
  background: #10b981;
  color: #ffffff;
  border-color: #10b981;
}

.btn-copy-param-formula.copied svg {
  stroke: #ffffff;
}'''

if old_bottom_css in css:
    css = css.replace(old_bottom_css, new_bottom_css)
    print("Replaced bottom styles in style.css")
else:
    print("WARNING: old_bottom_css not found in style.css")

with open('style.css', 'w', encoding='utf-8') as f:
    f.write(css)
print("Updated style.css")
print("Done!")
