import re

with open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's inspect handleQuickFraction in app.js
idx = text.find('handleQuickFraction')
print("handleQuickFraction:")
print(text[idx:idx+500])

# Let's inspect how fractions are handled when typed or clicked
# Look at quick fraction buttons in index.html
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

idx_q = html.find('fraction-btn')
print("\nfraction-btn in html:")
print(html[idx_q:idx_q+800])
