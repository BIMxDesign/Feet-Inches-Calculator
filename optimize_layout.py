import re

print("Optimizing layout for full-width parameter boxes...")

with open('style.css', 'r', encoding='utf-8') as f:
    css = f.read()

# 1. Update .revit-arc-two-col-layout
old_two_col = '''.revit-arc-two-col-layout {
  display: grid;
  grid-template-columns: minmax(360px, 440px) minmax(420px, 1fr);
  gap: 22px;
  align-items: start;
}'''

new_two_col = '''.revit-arc-two-col-layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 20px;
  align-items: start;
}'''

if old_two_col in css:
    css = css.replace(old_two_col, new_two_col)
    print("Updated .revit-arc-two-col-layout")
else:
    print("WARNING: old_two_col not found")

# Also check revit-solver-card max-width
css = re.sub(r'(\.revit-arc-solver-card\s*\{[^}]*max-width:\s*)1100px;', r'\g<1>1200px;', css)

# 2. Update .arc-param-btn width from 200px to 145px so the red box area gets maximum length
css = re.sub(
    r'\.arc-param-btn\s*\{[^}]*flex:\s*0\s*0\s*200px;\s*max-width:\s*200px;',
    '.arc-param-btn {\n  flex: 0 0 145px;\n  max-width: 145px;',
    css
)

# 3. Update .formula-syntax-code to white-space: nowrap and remove word-break: break-all
old_code_style = '''.formula-syntax-code {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 13px;
  font-weight: 700;
  color: #0066cc;
  word-break: break-all;
  user-select: all;
  flex: 1;
  min-width: 0;
}'''

new_code_style = '''.formula-syntax-code {
  font-family: 'Cascadia Code', Consolas, monospace;
  font-size: 13px;
  font-weight: 700;
  color: #0066cc;
  white-space: nowrap;
  overflow-x: auto;
  user-select: all;
  flex: 1;
  min-width: 0;
  padding: 2px 0;
}'''

if old_code_style in css:
    css = css.replace(old_code_style, new_code_style)
    print("Updated .formula-syntax-code")
else:
    print("WARNING: old_code_style not found")

# Remove any old .arc-param-row display: grid that might interfere
css = css.replace(
    'display: grid;\n  grid-template-columns: 48px 150px 1fr;\n  padding: 12px 4px;',
    'display: flex;\n  align-items: center;\n  gap: 14px;\n  padding: 8px 4px;'
)

with open('style.css', 'w', encoding='utf-8') as f:
    f.write(css)
print("Updated style.css")

# Bump cache version in index.html and sw.js to v=45
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()
html = re.sub(r'style\.css\?v=\d+', 'style.css?v=45', html)
html = re.sub(r'app\.js\?v=\d+', 'app.js?v=45', html)
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print("Updated index.html to v=45")

with open('sw.js', 'r', encoding='utf-8') as f:
    sw = f.read()
sw = re.sub(r'wincalc-architect-v\d+', 'wincalc-architect-v45', sw)
with open('sw.js', 'w', encoding='utf-8') as f:
    f.write(sw)
print("Updated sw.js to v=45")

print("Done!")
