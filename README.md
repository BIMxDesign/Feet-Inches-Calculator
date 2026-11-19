# Feet & Inches Architect Calculator

A modern, responsive web application and Progressive Web App (PWA) tailored for architects, builders, carpenters, and designers. It combines a standard calculator with architectural feet-and-inch fractional dimensional math, continuous paper tape history, takeoffs, scale rulers, and unit converters.

---

## Features

- **Architectural Dimensional Math:**
  - Enter and calculate dimensions in feet, inches, and fractions (down to 1/64″).
  - Live simultaneous conversions across Decimal Feet, Total Fractional Inches, Millimeters, Centimeters, and Meters.
  - Quick-fraction buttons (1/16, 1/8, 3/16, 1/4, 3/8, 1/2, 5/8, 3/4, 7/8).
  - Accuracy indicator displaying exact fraction matching or rounding precision based on user settings.

- **Unified Calculator Modes:**
  - Standard Calculator (arithmetic, percentage, square, square root, reciprocal).
  - Expandable Scientific functions alongside standard keys (trigonometry, hyperbolic, logarithms, powers).
  - Architectural / Feet & Inches calculator.

- **Inch Fraction & Decimal Equivalents Chart:**
  - 4-column, 64-row reference chart.
  - Interactive search and denominator highlight pills (1/2s, 1/4s, 1/8s, 1/16s, 1/32s, All 64ths).
  - High-visibility matching row highlighting.
  - Responsive layout designed to fit without scrollbars.

- **Construction & Takeoff Tools:**
  - **Area & Materials Takeoff:** Rectangle and triangle area calculators with drywall sheet and flooring box estimates.
  - **Volume & Concrete Takeoff:** Slab and column volume calculations in cubic yards, cubic feet, and bagged ready-mix counts.
  - **Roof Pitch & Stairs:** Riser/tread layout and pitch slope angles.
  - **Architectural Scale Ruler:** Direct paper-to-actual dimension scaling with 12 standard architectural scales.
  - **Unit Converter:** Length, Area, Volume, Weight, Temperature, and Angle/Slope.

- **Productivity & Design:**
  - Persistent paper tape history and memory storage.
  - Click-any-result to copy with unit symbols.
  - Light and Dark themes.
  - Full keyboard support for rapid dimension entry.
  - Automatic restoration of your last used calculator mode upon reopening.
  - PWA offline-first support via Service Worker.

---

## Getting Started

### Option 1: Open Directly in Browser
Since this is a client-side web application built with standard HTML5, CSS3, and JavaScript, you can open `index.html` in any modern web browser.

### Option 2: Run with Node.js
```bash
npm start
```
The application will be served at `http://localhost:8080/`.

### Option 3: Run with Python
```bash
python -m http.server 8080
```

---

## Publishing to GitHub Pages

1. Initialize git and commit your files:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
2. Create a new repository on GitHub.
3. Link your local repository and push:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git branch -M main
   git push -u origin main
   ```
4. In your GitHub repository settings:
   - Navigate to **Settings** > **Pages**.
   - Under **Build and deployment**, set **Source** to `Deploy from a branch`.
   - Select the `main` branch and `/ (root)` folder.
   - Click **Save**.
5. Your calculator will be live at `https://<your-username>.github.io/<your-repo-name>/`.
