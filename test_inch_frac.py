import re

def parseDimension(str_val):
    if not str_val or not isinstance(str_val, str): return 0
    trimmed = str_val.strip().lower()
    if not trimmed: return 0

    # Hyphenated carpenter: "12-4-3/8"
    dashMatch = re.match(r'^(\d+)[\s-]+(\d+)[\s-]+(\d+)/(\d+)["\']?$', trimmed)
    if dashMatch:
        ft = int(dashMatch.group(1))
        inc = int(dashMatch.group(2))
        frac = int(dashMatch.group(3)) / int(dashMatch.group(4))
        return ft * 12 + inc + frac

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
        try:
            totalInches += float(inMatch.group(1))
        except:
            pass

    return totalInches

print("Case '5′ 3″3/4':", parseDimension("5′ 3″3/4"))
print("Case '6′ 2″1/4':", parseDimension("6′ 2″1/4"))
