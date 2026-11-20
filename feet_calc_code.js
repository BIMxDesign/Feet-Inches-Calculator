const FeetInchesCalc = {
  precisionMode: 'exact', // 'exact' or 'rounded'

  init() {
    this.precisionMode = AppState.arch.precisionMode || 'exact';
    this.displayEl = document.getElementById('archDisplay');
    this.exprEl = document.getElementById('archExpression');
    this.exactBadgeEl = document.getElementById('archExactBadge');
    this.decFtEl = document.getElementById('archDecFt');
    this.totalInEl = document.getElementById('archTotalIn');
    this.decInEl = document.getElementById('archDecIn');
    this.mmEl = document.getElementById('archMm');
    this.cmEl = document.getElementById('archCm');
    this.mEl = document.getElementById('archM');
    this.paperDimEl = document.getElementById('archPaperDim');
    this.scaleSelectEl = document.getElementById('archScaleSelect');
    this.studSelectEl = document.getElementById('archStudSelect');
    this.tapeWidgetEl = document.getElementById('archTapeWidget');
    this.canvasEl = document.getElementById('archTapeCanvas');

    if (this.scaleSelectEl) {
      this.scaleSelectEl.addEventListener('change', (e) => {
        AppState.arch.scale = parseFloat(e.target.value);
        this.updateArchitectDisplay();
      });
    }

    if (this.studSelectEl) {
      if (AppState.arch.studSpacing !== undefined) {
        this.studSelectEl.value = String(AppState.arch.studSpacing);
      }
      this.studSelectEl.addEventListener('change', (e) => {
        AppState.arch.studSpacing = parseFloat(e.target.value);
        AppState.save();
        this.updateStudLegend();
        this.renderTape();
      });
      this.updateStudLegend();
    }

    const studWrap = document.getElementById('tapeStudLegendWrap');
    if (studWrap) {
      studWrap.addEventListener('click', (e) => {
        if (e.target !== this.studSelectEl) {
          this.studSelectEl?.focus();
        }
      });
    }

    const toggleTapeBtn = document.getElementById('toggleTapeBtn');
    if (toggleTapeBtn) {
      toggleTapeBtn.addEventListener('click', () => {
        if (this.tapeWidgetEl) {
          const isHidden = this.tapeWidgetEl.style.display === 'none';
          this.tapeWidgetEl.style.display = isHidden ? 'block' : 'none';
          toggleTapeBtn.classList.toggle('active', isHidden);
          if (isHidden) this.renderTape();
        }
      });
    }

    if (this.exactBadgeEl) {
      this.exactBadgeEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleExactMode();
      });
    }

    this.updateArchitectDisplay();
  },

  updateStudLegend() {
    const studDotEl = document.getElementById('tapeStudLegendDot');
    const spacing = AppState.arch.studSpacing !== undefined ? AppState.arch.studSpacing : 16;
    if (this.studSelectEl) {
      this.studSelectEl.value = String(spacing);
    }
    if (studDotEl) {
      if (Math.abs(spacing - 19.2) < 0.05) {
        studDotEl.style.display = 'inline-block';
        studDotEl.style.background = '#111827';
      } else if (spacing > 0) {
        studDotEl.style.display = 'inline-block';
        studDotEl.style.background = '#ef4444';
      } else {
        studDotEl.style.display = 'none';
      }
    }
  },

  toggleExactMode() {
    this.precisionMode = (this.precisionMode === 'exact') ? 'rounded' : 'exact';
    AppState.arch.precisionMode = this.precisionMode;
    try {
      localStorage.setItem('wincalc_arch_precision_mode', this.precisionMode);
    } catch (e) {}

    SoundEngine.playClick();
    this.updateArchitectDisplay();

    const pVal = AppState.precision || 16;
    const precisionStr = pVal === 1 ? '1″' : `1/${pVal}″`;
    if (this.precisionMode === 'exact') {
      showToast('Switched to EXACT dimension');
    } else {
      showToast(`Switched to ROUNDED TO ${precisionStr}`);
    }
  },

  handleKey(key) {
    SoundEngine.playClick();

    switch (key) {
      case 'FEET':
        this.appendToken('′ ');
        break;
      case 'INCH':
        this.appendToken('″');
        break;
      case 'FRAC':
        this.appendToken('/');
        break;
      case 'C':
        AppState.arch.totalInches = 0;
        AppState.arch.accumulator = null;
        AppState.arch.operator = null;
        AppState.arch.currentInputToken = '';
        AppState.arch.expression = '0′ 0″';
        this.updateArchitectDisplay();
        break;
      case 'CE':
        AppState.arch.currentInputToken = '';
        AppState.arch.totalInches = 0;
        this.updateArchitectDisplay();
        break;
      case '⌫':
        if (AppState.arch.currentInputToken.length > 0) {
          AppState.arch.currentInputToken = AppState.arch.currentInputToken.slice(0, -1);
          if (AppState.arch.currentInputToken.endsWith(' ')) {
            AppState.arch.currentInputToken = AppState.arch.currentInputToken.trimEnd();
          }
          const parsed = MathEngine.parseDimension(AppState.arch.currentInputToken);
          AppState.arch.totalInches = !isNaN(parsed) ? parsed : 0;
          this.updateArchitectDisplay();
        }
        break;
      case '+':
      case '−':
      case '×':
      case '÷':
        this.handleOperator(key);
        break;
      case '=':
        this.handleEquals();
        break;
      case 'CONV':
        // Cycle unit view
        AppState.arch.currentUnitDisplay = (AppState.arch.currentUnitDisplay + 1) % 5;
        this.updateArchitectDisplay();
        break;
      case 'PITCH':
        this.calculatePitch();
        break;
      case 'DIAG':
        this.calculateDiagonal();
        break;
      case 'AREA':
        this.calculateArea();
        break;
      case 'TAPE':
        this.saveCurrentToTape();
        break;
      case 'SQ':
        AppState.arch.totalInches = Math.pow(AppState.arch.totalInches, 2);
        this.updateArchitectDisplay();
        break;
      default:
        // Number or decimal
        this.appendToken(key);
        break;
    }
  },

  appendToken(char) {
    SoundEngine.playClick();

    // If an operation was just completed with '=', clear and start fresh on new input
    if (AppState.arch.expression && AppState.arch.expression.endsWith('=')) {
      AppState.arch.expression = '';
      AppState.arch.currentInputToken = '';
      AppState.arch.totalInches = 0;
    }

    // Normalize quotes
    if (char === "'") char = "′ ";
    else if (char === '"') char = "″";

    // Prevent duplicate consecutive spaces
    if (char === ' ' && AppState.arch.currentInputToken.endsWith(' ')) {
      return;
    }

    AppState.arch.currentInputToken += char;

    const parsed = MathEngine.parseDimension(AppState.arch.currentInputToken);
    if (!isNaN(parsed) && parsed !== 0) {
      AppState.arch.totalInches = parsed;
    } else if (AppState.arch.currentInputToken.trim() === '0') {
      AppState.arch.totalInches = 0;
    }

    this.updateArchitectDisplay();
  },

  handleQuickFraction(fractionVal) {
    SoundEngine.playClick();
    // Add fraction to current whole inches
    const currentTotal = AppState.arch.totalInches;
    const whole = Math.floor(currentTotal);
    AppState.arch.totalInches = whole + fractionVal;
    const fit = MathEngine.toFeetInchesFraction(AppState.arch.totalInches, AppState.precision);
    AppState.arch.currentInputToken = MathEngine.formatFeetInches(fit);
    this.updateArchitectDisplay();
  },

  handleOperator(op) {
    if (AppState.arch.operator && AppState.arch.accumulator !== null) {
      this.calculate();
    } else {
      AppState.arch.accumulator = AppState.arch.totalInches;
    }

    const fit = MathEngine.toFeetInchesFraction(AppState.arch.accumulator, AppState.precision);
    AppState.arch.expression = `${MathEngine.formatFeetInches(fit)} ${op}`;
    AppState.arch.operator = op;
    AppState.arch.currentInputToken = '';
    AppState.arch.totalInches = 0;
    this.updateArchitectDisplay();
  },

  calculate() {
    if (AppState.arch.accumulator === null || !AppState.arch.operator) return;
    const prev = AppState.arch.accumulator;
    const current = AppState.arch.totalInches;
    let result = 0;

    switch (AppState.arch.operator) {
      case '+':
        result = prev + current;
        break;
      case '−':
      case '-':
        result = prev - current;
        break;
      case '×':
      case '*':
        result = (prev * current) / 12; // feet * inches result
        break;
      case '÷':
      case '/':
        result = current !== 0 ? prev / current : 0;
        break;
      case '^':
        result = Math.pow(prev, current);
        break;
      case 'mod':
        result = prev % current;
        break;
      case 'E':
        result = prev * Math.pow(10, current);
        break;
    }

    const prevFit = MathEngine.toFeetInchesFraction(prev, AppState.precision);
    const currFit = MathEngine.toFeetInchesFraction(current, AppState.precision);
    const resFit = MathEngine.toFeetInchesFraction(result, AppState.precision);

    const fullExpr = `${MathEngine.formatFeetInches(prevFit)} ${AppState.arch.operator} ${MathEngine.formatFeetInches(currFit)} =`;
    const resStr = MathEngine.formatFeetInches(resFit);

    AppState.arch.expression = fullExpr;
    AppState.arch.totalInches = result;
    AppState.arch.accumulator = null;
    AppState.arch.operator = null;
    AppState.arch.currentInputToken = '';

    this.updateArchitectDisplay();

    // Push to History Tape
    HistoryManager.add({
      mode: 'Feet & Inches',
      expression: fullExpr,
      result: resStr,
      subResult: `${(result / 12).toFixed(4)} ft · ${(result * 25.4).toFixed(1)} mm`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  },

  handleEquals() {
    this.calculate();
  },

  calculatePitch() {
    // Computes roof angle / slope based on rise in 12
    const rise = AppState.arch.totalInches || 6;
    const angleRad = Math.atan(rise / 12);
    const angleDeg = (angleRad * 180) / Math.PI;
    showToast(`Pitch: ${rise.toFixed(1)}/12 = ${angleDeg.toFixed(2)}° Slope`);
  },

  calculateDiagonal() {
    // Hypotenuse square check (A² + B²)
    if (AppState.arch.accumulator !== null) {
      const a = AppState.arch.accumulator;
      const b = AppState.arch.totalInches;
      const diag = Math.sqrt(a * a + b * b);
      const fit = MathEngine.toFeetInchesFraction(diag, AppState.precision);
      AppState.arch.totalInches = diag;
      AppState.arch.currentInputToken = MathEngine.formatFeetInches(fit);
      this.updateArchitectDisplay();
      showToast(`Diagonal (Hypotenuse): ${MathEngine.formatFeetInches(fit)}`);
    } else {
      showToast(`Enter 1st dimension, click DIAG, enter 2nd dimension, click =`);
    }
  },

  calculateArea() {
    if (AppState.arch.accumulator !== null) {
      const l = AppState.arch.accumulator / 12; // feet
      const w = AppState.arch.totalInches / 12; // feet
      const sqft = l * w;
      showToast(`Calculated Area: ${sqft.toFixed(2)} sq ft (${(sqft / 9).toFixed(2)} sq yd)`);
    }
  },

  saveCurrentToTape() {
    const fit = MathEngine.toFeetInchesFraction(AppState.arch.totalInches, AppState.precision);
    const resStr = MathEngine.formatFeetInches(fit);
    HistoryManager.add({
      mode: 'Architect Tape',
      expression: 'Saved Dimension',
      result: resStr,
      subResult: `${(AppState.arch.totalInches / 12).toFixed(4)} ft · ${(AppState.arch.totalInches * 25.4).toFixed(1)} mm`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    showToast(`Saved ${resStr} to History Paper Tape`);
  },

  updateArchitectDisplay() {
    const inches = AppState.arch.totalInches;
    const pVal = AppState.precision || 16;
    const precisionStr = pVal === 1 ? '1″' : `1/${pVal}″`;
    const isExactMode = (this.precisionMode === 'exact');

    // Calculate both exact and rounded representations
    const fitRounded = MathEngine.toFeetInchesFraction(inches, pVal);
    const textExact = MathEngine.formatFeetInchesExact(inches);
    const textRounded = MathEngine.formatFeetInches(fitRounded);

    // Primary Display based on user preference and exact/rounded mode
    if (this.displayEl) {
      switch (AppState.arch.currentUnitDisplay) {
        case 1: // Dec Feet
          this.displayEl.textContent = `${(inches / 12).toFixed(4)} ft`;
          break;
        case 2: // Total In
          this.displayEl.textContent = isExactMode
            ? MathEngine.formatTotalInchesExact(inches)
            : MathEngine.formatTotalInchesFrac(inches, pVal);
          break;
        case 3: // Metric mm
          this.displayEl.textContent = `${(inches * 25.4).toFixed(1)} mm`;
          break;
        case 4: // Meters
          this.displayEl.textContent = `${(inches * 0.0254).toFixed(3)} m`;
          break;
        default: // Ft-In-Fraction
          this.displayEl.textContent = isExactMode ? textExact : textRounded;
          break;
      }
    }

    if (this.exprEl) {
      if (AppState.arch.currentInputToken) {
        if (AppState.arch.operator && AppState.arch.accumulator !== null) {
          const accFit = MathEngine.toFeetInchesFraction(AppState.arch.accumulator, pVal);
          const accText = isExactMode
            ? MathEngine.formatFeetInchesExact(AppState.arch.accumulator)
            : MathEngine.formatFeetInches(accFit);
          this.exprEl.textContent = `${accText} ${AppState.arch.operator} ${AppState.arch.currentInputToken}`;
        } else {
          this.exprEl.textContent = AppState.arch.currentInputToken;
        }
      } else {
        this.exprEl.textContent = AppState.arch.expression || '0′ 0″';
      }
    }

    if (this.exactBadgeEl) {
      if (isExactMode) {
        this.exactBadgeEl.textContent = 'EXACT';
        this.exactBadgeEl.className = 'accuracy-badge exact';
        this.exactBadgeEl.title = `Displaying EXACT dimension. Click to cycle to ROUNDED TO ${precisionStr}`;
      } else {
        this.exactBadgeEl.textContent = `ROUNDED TO ${precisionStr}`;
        this.exactBadgeEl.className = 'accuracy-badge approx';
        this.exactBadgeEl.title = `Displaying dimension ROUNDED TO ${precisionStr}. Click to cycle to EXACT`;
      }
    }

    // Secondary Conversions Strip (Line 1: Imperial, Line 2: Metric)
    const decFtVal = (inches / 12).toFixed(2);
    const totalInVal = MathEngine.formatTotalInchesFrac(inches, AppState.precision);
    const decInVal = inches.toFixed(2);
    const mmVal = (inches * 25.4).toFixed(1);
    const cmVal = (inches * 2.54).toFixed(2);
    const mVal = (inches * 0.0254).toFixed(3);

    if (this.decFtEl) this.decFtEl.textContent = `${decFtVal}′`;
    if (this.totalInEl) this.totalInEl.textContent = `${totalInVal}`;
    if (this.decInEl) this.decInEl.textContent = `${decInVal}″`;
    if (this.mmEl) this.mmEl.textContent = `${mmVal} mm`;
    if (this.cmEl) this.cmEl.textContent = `${cmVal} cm`;
    if (this.mEl) this.mEl.textContent = `${mVal} m`;

    // Drawing scale calculation: paper inches = actual inches / scale
    if (this.paperDimEl) {
      const scaleFactor = AppState.arch.scale || 48;
      const paperInches = inches / scaleFactor;
      const paperFit = MathEngine.toFeetInchesFraction(paperInches, 32);
      this.paperDimEl.textContent = `${MathEngine.formatTotalInchesFrac(paperInches, 32)} (${paperInches.toFixed(2)}″)`;
    }

    // Re-render steel tape measure canvas if visible
    if (this.tapeWidgetEl && this.tapeWidgetEl.style.display !== 'none') {
      this.renderTape();
    }
  },

  renderTape() {
    if (!this.canvasEl) return;
    const ctx = this.canvasEl.getContext('2d');
    const width = this.canvasEl.width;
    const height = this.canvasEl.height;

    // Background Yellow Steel Blade
    ctx.clearRect(0, 0, width, height);
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(0.3, '#f59e0b');
    grad.addColorStop(1, '#d97706');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Top blade reflection highlight
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(0, 0, width, 4);

    // Compute pixel per inch
    const centerInch = AppState.arch.totalInches;
    const ppi = 24; // 24 pixels per inch
    const startInch = Math.max(0, centerInch - (width / (2 * ppi)));
    const endInch = startInch + (width / ppi);

    ctx.fillStyle = '#181d24';
    ctx.strokeStyle = '#181d24';

    const studSpacing = AppState.arch.studSpacing !== undefined ? AppState.arch.studSpacing : 16;

    for (let inch = Math.floor(startInch); inch <= Math.ceil(endInch); inch++) {
      const x = (inch - startInch) * ppi;

      // Foot marker
      if (inch > 0 && inch % 12 === 0) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(x - 1.5, 4, 3, height - 8);
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(`${inch / 12} FT`, x, height - 12);
      } else {
        // Inch tick
        ctx.fillStyle = '#181d24';
        ctx.fillRect(x - 0.75, 4, 1.5, 26);

        // Inch number: Check if too long and starts to overlap with adjacent numbers
        const str = String(inch);
        ctx.font = 'bold 11px sans-serif';
        const numWidth = ctx.measureText(str).width;
        // Turn to vertical alignment when numbers are 3 or more digits (e.g. 100, 584) or would overlap
        const isVertical = str.length >= 3 || numWidth > (ppi - 6);

        if (isVertical) {
          ctx.save();
          ctx.translate(x, 34);
          ctx.rotate(Math.PI / 2);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillStyle = '#181d24';
          ctx.fillText(str, 0, 0);
          ctx.restore();
        } else {
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = '#181d24';
          ctx.fillText(str, x, 42);
        }
      }

      // Fractions (1/2, 1/4, 1/8)
      const halfX = x + ppi * 0.5;
      ctx.fillStyle = '#181d24';
      ctx.fillRect(halfX - 0.5, 4, 1, 18);

      const q1X = x + ppi * 0.25;
      const q3X = x + ppi * 0.75;
      ctx.fillRect(q1X - 0.5, 4, 1, 12);
      ctx.fillRect(q3X - 0.5, 4, 1, 12);
    }

    // Framing Stud Indicators (drawn based on active studSpacing)
    if (studSpacing > 0) {
      const minS = Math.max(1, Math.ceil(startInch / studSpacing));
      const maxS = Math.floor(endInch / studSpacing);
      for (let s = minS; s <= maxS; s++) {
        const studInch = s * studSpacing;
        const sx = (studInch - startInch) * ppi;

        // Skip if exact foot marker (so foot marker stays clean)
        if (Math.abs(studInch % 12) < 0.001) continue;

        if (Math.abs(studSpacing - 19.2) < 0.05) {
          // Black Diamond mark for 19.2" truss layout
          ctx.fillStyle = '#111827';
          ctx.beginPath();
          ctx.moveTo(sx, 8);
          ctx.lineTo(sx + 5.5, 15);
          ctx.lineTo(sx, 22);
          ctx.lineTo(sx - 5.5, 15);
          ctx.closePath();
          ctx.fill();
        } else {
          // Red circle mark with spacing number
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(sx, 16, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(Math.round(studSpacing)), sx, 16.5);
        }
      }
    }

    // Target Marker in the Center
    const targetX = (centerInch - startInch) * ppi;
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(targetX, 0);
    ctx.lineTo(targetX, height);
    ctx.stroke();

    // Blue Arrow Head
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(targetX - 6, 0);
    ctx.lineTo(targetX + 6, 0);
    ctx.lineTo(targetX, 10);
    ctx.closePath();
    ctx.fill();
  }
};

// ==========================================================================
// 6. SCIENTIFIC CALCULATOR
// ==========================================================================
