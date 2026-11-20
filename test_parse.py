import re

def parseDimension(s):
    trimmed = s.strip().lower()
    totalInches = 0.0
    s = trimmed.replace('"', ' in ').replace("'", ' ft ').replace('′', ' ft ').replace('″', ' in ')
    
    ftMatch = re.search(r'([0-9.]+)\s*(?:ft|feet|foot)', s)
    if ftMatch:
        totalInches += float(ftMatch.group(1)) * 12
        s = s.replace(ftMatch.group(0), ' ', 1)
        
    fracMatch = re.search(r'(\d+)\s*/\s*(\d+)', s)
    if fracMatch:
        den = int(fracMatch.group(2))
        if den != 0:
            totalInches += int(fracMatch.group(1)) / den
        s = s.replace(fracMatch.group(0), ' ', 1)
        
    inMatch = re.search(r'([0-9.]+)\s*(?:in|inches|inch)?', s)
    if inMatch and inMatch.group(1):
        totalInches += float(inMatch.group(1))
        
    return totalInches

print('Test 1:', parseDimension("5' 3 3/4\""))
print('Test 2:', parseDimension("5′ 3″ 3/4"))
print('Test 3:', parseDimension("5′ 3″ 3/4″"))
print('Test 4:', parseDimension("5′ 3 3/4″"))
print('Test 5:', parseDimension("6' 2 1/4\""))
