import re

print("Starting script to merge yellow box fields into red box area...")

# 1. Update index.html
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Remove the revit-param-mapping-footer
footer_regex = r'<!-- MERGED PARAMETER TEXT FIELDS & ABBREVIATIONS BAR -->\s*<div class="revit-param-mapping-footer">[\s\S]*?</div>\s*</div>\s*(?=</div>\s*</div>\s*<!-- RIGHT TRIANGLE)'

if '<!-- MERGED PARAMETER TEXT FIELDS & ABBREVIATIONS BAR -->' in html:
    html = re.sub(
        r'\s*<!-- MERGED PARAMETER TEXT FIELDS & ABBREVIATIONS BAR -->[\s\S]*?</div>\s*</div>\s*(?=</div>\s*</div>\s*<!-- RIGHT TRIANGLE)',
        '\n                  </div>',
        html
    )
    print("Removed revit-param-mapping-footer from index.html")
else:
    print("WARNING: Footer comment not found in index.html")

# Bump cache version to v=47
html = re.sub(r'style\.css\?v=\d+', 'style.css?v=47', html)
html = re.sub(r'app\.js\?v=\d+', 'app.js?v=47', html)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print("Updated index.html to v=47")

# 2. Update sw.js
with open('sw.js', 'r', encoding='utf-8') as f:
    sw = f.read()
sw = re.sub(r'wincalc-architect-v\d+', 'wincalc-architect-v47', sw)
with open('sw.js', 'w', encoding='utf-8') as f:
    f.write(sw)
print("Updated sw.js to v=47")

# 3. Update style.css
with open('style.css', 'r', encoding='utf-8') as f:
    css = f.read()

# Replace .arc-diagram-legend-bar styles with the new diagram-param-row styles
diagram_param_styles = '''
/* Red Box Area: Diagram Parameter Mapping & Linework Highlights */
.arc-diagram-legend-bar {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
}

.diagram-param-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--bg-panel);
  border: 1.5px solid var(--border-subtle);
  border-radius: var(--radius-sm, 6px);
  padding: 6px 10px;
  transition: all 0.15s ease;
}

.diagram-param-row:hover {
  border-color: var(--border-strong);
  background: var(--bg-card);
}

.diagram-param-row.active-known {
  background: rgba(0, 102, 204, 0.06);
  border-color: #0066cc;
  box-shadow: 0 0 0 1px #0066cc;
}

body.dark-theme .diagram-param-row.active-known {
  background: rgba(0, 102, 204, 0.16);
  border-color: #38bdf8;
  box-shadow: 0 0 0 1px #38bdf8;
}

.diagram-param-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
  flex: 1;
  min-width: 0;
}

.diagram-param-tag {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 11.5px;
  font-weight: 800;
  color: var(--text-primary);
}

.diagram-param-name {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.diagram-known-badge {
  font-size: 9px;
  font-weight: 700;
  background: #0066cc;
  color: #ffffff;
  padding: 1px 5px;
  border-radius: 10px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  flex-shrink: 0;
}

body.dark-theme .diagram-known-badge {
  background: #0284c7;
}

.diagram-param-input {
  width: 95px;
  flex-shrink: 0;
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

body.dark-theme .diagram-param-input {
  color: #38bdf8;
}

.diagram-param-input:focus {
  border-color: #0066cc;
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 102, 204, 0.2);
}
'''

css += diagram_param_styles

with open('style.css', 'w', encoding='utf-8') as f:
    f.write(css)
print("Updated style.css")

# 4. Update app.js
with open('app.js', 'r', encoding='utf-8') as f:
    app = f.read()

# Replace toggleArcLock calls
app = app.replace(
    '''    this.renderArcMappingFooter();
    this.updateLegendChips();''',
    '''    this.renderDiagramParamMapping();'''
)

# Replace the functions renderArcMappingFooter and updateLegendChips with renderDiagramParamMapping
old_footer_funcs = '''  // Render the Merged Parameter Names & Abbreviations Footer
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

new_merged_func = '''  // Render the Parameter Fields merged directly into the Red Box Area below the Interactive Diagram
  renderDiagramParamMapping() {
    const container = document.getElementById('arcDiagramLegendBar');
    if (!container) return;

    const locked = this.arcState.locked;
    const isLocked = k => locked.includes(k);

    let html = '';
    this.arcState.paramList.forEach(p => {
      const isKnown = isLocked(p.key);
      const name = this.arcState.names[p.key] || p.defaultName;

      html += `
        <div class="diagram-param-row ${isKnown ? 'active-known' : ''}" data-key="${p.key}">
          <div class="diagram-param-meta" title="Click to select ${p.name} as known parameter">
            <span class="chip-color chip-${p.key}"></span>
            <span class="diagram-param-tag">${p.tag}:</span>
            <span class="diagram-param-name">${p.name}</span>
            ${isKnown ? '<span class="diagram-known-badge">Known</span>' : ''}
          </div>
          <input type="text" class="diagram-param-input" data-key="${p.key}" value="${this.escapeHtml(name)}" placeholder="${p.defaultName}" spellcheck="false" title="Customize Revit parameter name">
        </div>
      `;
    });

    container.innerHTML = html;

    // Attach click to toggle known parameter
    container.querySelectorAll('.diagram-param-meta').forEach(el => {
      el.addEventListener('click', () => {
        const row = el.closest('.diagram-param-row');
        if (row) {
          SoundEngine.playClick();
          this.toggleArcLock(row.dataset.key);
        }
      });
    });

    // Attach input listeners to update formulas live
    container.querySelectorAll('.diagram-param-input').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const key = inp.dataset.key;
        const val = inp.value.trim() || this.arcState.paramList.find(p => p.key === key).defaultName;
        this.arcState.names[key] = val;
        this.solveArcEngine();
        this.updateFormulaSnippetsOnly();
      });
    });
  },'''

if old_footer_funcs in app:
    app = app.replace(old_footer_funcs, new_merged_func)
    print("Replaced old footer functions with renderDiagramParamMapping in app.js")
else:
    print("WARNING: old_footer_funcs not found in app.js")

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(app)
print("Updated app.js")
print("Done!")
