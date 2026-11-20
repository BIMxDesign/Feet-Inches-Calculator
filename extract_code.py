import re

# Let's inspect the entire FeetInchesCalc object in app.js
with open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

start_idx = text.find('const FeetInchesCalc = {')
end_idx = text.find('const ScientificCalc = {', start_idx)
calc_code = text[start_idx:end_idx]

with open('feet_calc_code.js', 'w', encoding='utf-8') as f:
    f.write(calc_code)

print("Saved feet_calc_code.js, length:", len(calc_code))
