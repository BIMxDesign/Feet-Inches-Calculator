/**
 * WINDOWS 11 CALCULATOR - ARCHITECT & FRACTIONAL PWA
 * Complete Standard, Feet & Inches, Scientific, Area/Volume Takeoff, Scales & Converters
 */

// ==========================================================================
// 1. MATHEMATICAL ENGINE & ARCHITECT FRACTIONAL UTILITIES
// ==========================================================================
const MathEngine = {
  gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a;
  },

  reduceFraction(numerator, denominator) {
    if (numerator === 0 || denominator === 0) {
      return { num: 0, den: 1 };
    }
    const d = this.gcd(numerator, denominator);
    return {
      num: numerator / d,
      den: denominator / d
    };
  },

  /**
   * Convert total decimal inches into feet, whole inches, and simplified fraction
   */
  toFeetInchesFraction(totalInches, maxDenom = 16) {
    const isNegative = totalInches < 0;
    let absInches = Math.abs(totalInches);

    const totalUnits = Math.round(absInches * maxDenom);
    const roundedInches = totalUnits / maxDenom;
    const diff = Math.abs(absInches - roundedInches);
    const isExact = diff < 0.0001;

    let feet = Math.floor(roundedInches / 12);
    let remInches = roundedInches - (feet * 12);
    let wholeInches = Math.floor(remInches);
    let fracPart = remInches - wholeInches;

    let num = Math.round(fracPart * maxDenom);
    let den = maxDenom;

    if (num === den) {
      wholeInches += 1;
      num = 0;
      if (wholeInches === 12) {
        feet += 1;
        wholeInches = 0;
      }
    }

    const reduced = this.reduceFraction(num, den);

    return {
      isNegative,
      feet,
      inches: wholeInches,
      num: reduced.num,
      den: reduced.den,
      rawInches: totalInches,
      roundedInches: isNegative ? -roundedInches : roundedInches,
      isExact,
      diff
    };
  },

  /**
   * Format dimension result into standard text string: e.g. "14′ 9 5/16″"
   */
  formatFeetInches(fit) {
    const sign = fit.isNegative ? '-' : '';
    let fracStr = '';
    if (fit.num > 0) {
      fracStr = ` ${fit.num}/${fit.den}`;
    }

    if (fit.feet === 0 && fit.inches === 0 && fit.num === 0) {
      return `0′ 0″`;
    }

    return `${sign}${fit.feet}′ ${fit.inches}${fracStr}″`;
  },

  /**
   * Format dimension result with exact fractional or decimal precision (unrounded)
   */
  formatFeetInchesExact(totalInches) {
    const isNegative = totalInches < 0;
    const absInches = Math.abs(totalInches);

    // If matches a clean fraction up to 64ths
    const fit64 = this.toFeetInchesFraction(totalInches, 64);
    if (fit64.isExact) {
      return this.formatFeetInches(fit64);
    }

    // Otherwise, format with exact decimal inches
    const sign = isNegative ? '-' : '';
    let feet = Math.floor(absInches / 12);
    let remInches = absInches - (feet * 12);

    let decStr = remInches.toFixed(4).replace(/\.?0+$/, '');
    if (decStr === '12') {
      feet += 1;
      decStr = '0';
    }

    if (feet === 0 && (decStr === '0' || decStr === '')) {
      return `0′ 0″`;
    }

    return `${sign}${feet}′ ${decStr}″`;
  },

  /**
   * Format total inches to fractional inches: e.g. "177 5/16″"
   */
  formatTotalInchesFrac(totalInches, maxDenom = 16) {
    const isNegative = totalInches < 0;
    const absInches = Math.abs(totalInches);
    const totalUnits = Math.round(absInches * maxDenom);
    const roundedInches = totalUnits / maxDenom;
    let whole = Math.floor(roundedInches);
    let fracPart = roundedInches - whole;
    let num = Math.round(fracPart * maxDenom);
    let den = maxDenom;

    if (num === den) {
      whole += 1;
      num = 0;
    }
    const reduced = this.reduceFraction(num, den);
    const sign = isNegative ? '-' : '';
    const fracStr = reduced.num > 0 ? ` ${reduced.num}/${reduced.den}` : '';
    return `${sign}${whole}${fracStr}″`;
  },

  /**
   * Format total inches to exact fractional or decimal representation
   */
  formatTotalInchesExact(totalInches) {
    const fit64 = this.toFeetInchesFraction(totalInches, 64);
    if (fit64.isExact) {
      return this.formatTotalInchesFrac(totalInches, 64);
    }
    const isNegative = totalInches < 0;
    const sign = isNegative ? '-' : '';
    const decStr = Math.abs(totalInches).toFixed(4).replace(/\.?0+$/, '');
    return `${sign}${decStr}″`;
  },

  /**
   * Parse natural strings: e.g. "12' 4 3/8\"", "12-4-3/8", "150 cm", "2.5 m"
   */
  parseDimension(str) {
    if (!str || typeof str !== 'string') return 0;
    const trimmed = str.trim().toLowerCase();
    if (!trimmed) return 0;

    const isNegative = trimmed.startsWith('-');
    const cleanStr = isNegative ? trimmed.slice(1).trim() : trimmed;

    // Metric conversions
    const mmMatch = cleanStr.match(/^([0-9.]+)\s*mm$/);
    if (mmMatch) {
      const val = parseFloat(mmMatch[1]) / 25.4;
      return isNegative ? -val : val;
    }

    const cmMatch = cleanStr.match(/^([0-9.]+)\s*cm$/);
    if (cmMatch) {
      const val = parseFloat(cmMatch[1]) / 2.54;
      return isNegative ? -val : val;
    }

    const mMatch = cleanStr.match(/^([0-9.]+)\s*m$/);
    if (mMatch) {
      const val = (parseFloat(mMatch[1]) * 1000) / 25.4;
      return isNegative ? -val : val;
    }

    // Hyphenated carpenter: "12-4-3/8" or "12-4 3/8"
    const dashMatch = cleanStr.match(/^(\d+)[\s-]+(\d+)[\s-]+(\d+)\/(\d+)["'']?$/);
    if (dashMatch) {
      const ft = parseInt(dashMatch[1], 10);
      const inc = parseInt(dashMatch[2], 10);
      const frac = parseInt(dashMatch[3], 10) / parseInt(dashMatch[4], 10);
      const val = ft * 12 + inc + frac;
      return isNegative ? -val : val;
    }

    let totalInches = 0;
    let s = cleanStr.replace(/"/g, ' in ').replace(/'/g, ' ft ').replace(/′/g, ' ft ').replace(/″/g, ' in ');

    const ftMatch = s.match(/([0-9.]+)\s*(?:ft|feet|foot)/);
    if (ftMatch) {
      totalInches += parseFloat(ftMatch[1]) * 12;
      s = s.replace(ftMatch[0], ' ');
    }

    const fracMatch = s.match(/(\d+)\s*\/\s*(\d+)/);
    if (fracMatch) {
      const den = parseInt(fracMatch[2], 10);
      if (den !== 0) {
        totalInches += parseInt(fracMatch[1], 10) / den;
      }
      s = s.replace(fracMatch[0], ' ');
    }

    const inMatch = s.match(/([0-9.]+)\s*(?:in|inches|inch)?/);
    if (inMatch && inMatch[1] && !isNaN(parseFloat(inMatch[1]))) {
      totalInches += parseFloat(inMatch[1]);
    }

    if (totalInches === 0 && !isNaN(parseFloat(cleanStr))) {
      totalInches = parseFloat(cleanStr);
    }

    return isNegative ? -totalInches : totalInches;
  }
};

// ==========================================================================
// 2. SOUND SYNTHESIZER (TACTILE JOB-SITE AUDIO)
// ==========================================================================
const SoundEngine = {
  audioCtx: null,
  enabled: true,

  init() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    } catch (e) {
      // AudioContext not available
    }
  },

  playClick() {
    if (!this.enabled) return;
    if (!this.audioCtx) this.init();
    if (!this.audioCtx) return;

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, this.audioCtx.currentTime + 0.025);

      gain.gain.setValueAtTime(0.04, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.025);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.028);
    } catch (e) {
      // Ignore audio error
    }
  }
};

// ==========================================================================
// 3. APPLICATION STATE & STORAGE
// ==========================================================================
const AppState = {
  currentMode: 'standard', // 'standard', 'feet-inches', 'scientific', 'date-calc', etc.
  lastSubMode: null, // 'standard', 'scientific', 'architectural'
  precision: 16, // max denominator (2, 4, 8, 16, 32, 64)
  theme: 'light',
  history: [],
  memory: [],
  isHistoryPanelOpen: true,

  // Standard Calc State
  std: {
    currentVal: '0',
    previousVal: null,
    operator: null,
    expression: '',
    shouldResetDisplay: false,
    hasDecimal: false
  },

  // Feet & Inches Calc State
  arch: {
    totalInches: 0,
    accumulator: null,
    operator: null,
    expression: '0′ 0″',
    scale: 48, // 1/4" = 1'-0"
    studSpacing: 16, // 16, 24, 12, 19.2, or 0 (off)
    currentUnitDisplay: 0, // 0: Ft-In-Frac, 1: Dec Ft, 2: Total In, 3: Metric mm, 4: Meters
    currentInputToken: '',
    precisionMode: 'exact' // 'exact' or 'rounded'
  },

  load() {
    try {
      const savedTheme = localStorage.getItem('wincalc_theme');
      if (savedTheme) this.theme = savedTheme;

      const savedPrecision = localStorage.getItem('wincalc_precision');
      if (savedPrecision) this.precision = parseInt(savedPrecision, 10);

      const savedHistory = localStorage.getItem('wincalc_history');
      if (savedHistory) this.history = JSON.parse(savedHistory);

      const savedMemory = localStorage.getItem('wincalc_memory');
      if (savedMemory) this.memory = JSON.parse(savedMemory);

      const savedMode = localStorage.getItem('wincalc_last_mode');
      if (savedMode) this.currentMode = savedMode;

      const savedSubMode = localStorage.getItem('wincalc_calc_submode');
      if (savedSubMode) this.lastSubMode = savedSubMode;

      const savedPMode = localStorage.getItem('wincalc_arch_precision_mode');
      if (savedPMode) this.arch.precisionMode = savedPMode;

      const savedStud = localStorage.getItem('wincalc_stud_spacing');
      if (savedStud !== null) this.arch.studSpacing = parseFloat(savedStud);

      const savedHistOpen = localStorage.getItem('wincalc_history_open');
      if (savedHistOpen !== null) {
        this.isHistoryPanelOpen = savedHistOpen === 'true';
      } else {
        this.isHistoryPanelOpen = window.innerWidth > 820;
      }
    } catch (e) {
      console.warn('Storage read error', e);
    }
  },

  save() {
    try {
      localStorage.setItem('wincalc_theme', this.theme);
      localStorage.setItem('wincalc_precision', this.precision);
      localStorage.setItem('wincalc_last_mode', this.currentMode);
      if (this.lastSubMode) {
        localStorage.setItem('wincalc_calc_submode', this.lastSubMode);
      }
      if (this.arch.studSpacing !== undefined) {
        localStorage.setItem('wincalc_stud_spacing', this.arch.studSpacing);
      }
      localStorage.setItem('wincalc_history', JSON.stringify(this.history.slice(0, 50)));
      localStorage.setItem('wincalc_memory', JSON.stringify(this.memory.slice(0, 20)));
    } catch (e) {
      console.warn('Storage write error', e);
    }
  }
};

// ==========================================================================
// 4. STANDARD CALCULATOR CONTROLLER (Matches Screenshot 1 & Expandable Sci)
// ==========================================================================
const StandardCalc = {
  isScientificAlongside: false,
  angleMode: 'DEG', // 'DEG' or 'RAD'
  isSecondMode: false,

  init() {
    this.displayEl = document.getElementById('stdDisplay');
    this.exprEl = document.getElementById('stdExpression');
    this.btnMC = document.getElementById('btnMC');
    this.btnMR = document.getElementById('btnMR');
    this.headerToggleBtn = document.getElementById('headerSciToggleBtn');
    this.barToggleBtn = document.getElementById('btnToggleSciInBar');
    this.sciPanel = document.getElementById('stdSciAlongsidePanel');
    this.angleToggleBtn = document.getElementById('stdAngleToggleBtn');
    this.secondToggleBtn = document.getElementById('std2ndToggleBtn');

    // Toggle Scientific Alongside handlers
    this.barToggleBtn?.addEventListener('click', () => this.toggleScientificAlongside());

    // Angle Mode Toggle
    this.angleToggleBtn?.addEventListener('click', () => {
      this.angleMode = this.angleMode === 'DEG' ? 'RAD' : 'DEG';
      if (this.angleToggleBtn) this.angleToggleBtn.textContent = this.angleMode;
    });

    // 2nd Functions Toggle
    this.secondToggleBtn?.addEventListener('click', () => {
      this.isSecondMode = !this.isSecondMode;
      this.secondToggleBtn?.classList.toggle('active', this.isSecondMode);
      const btnSin = document.getElementById('btnSin');
      const btnCos = document.getElementById('btnCos');
      const btnTan = document.getElementById('btnTan');
      if (btnSin) btnSin.textContent = this.isSecondMode ? 'sin⁻¹' : 'sin';
      if (btnCos) btnCos.textContent = this.isSecondMode ? 'cos⁻¹' : 'cos';
      if (btnTan) btnTan.textContent = this.isSecondMode ? 'tan⁻¹' : 'tan';
    });

    // Scientific grid button clicks
    const sciGrid = document.querySelector('.std-sci-grid');
    if (sciGrid) {
      sciGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const fn = btn.dataset.sciFn;
        if (fn) this.handleScientificFn(fn);
      });
    }

    this.updateDisplay();
    this.updateMemoryButtons();
  },

  setScientific(isSci) {
    this.isScientificAlongside = isSci;
    if (this.sciPanel) {
      this.sciPanel.style.display = isSci ? 'flex' : 'none';
    }
    if (this.barToggleBtn) {
      this.barToggleBtn.classList.toggle('active', isSci);
      this.barToggleBtn.textContent = isSci ? 'Std' : 'Sci';
    }
  },

  toggleScientificAlongside() {
    this.setScientific(!this.isScientificAlongside);
    CalculatorModeSwitcher.setSubMode(this.isScientificAlongside ? 'scientific' : 'standard');
  },

  handleScientificFn(fn) {
    SoundEngine.playClick();
    const current = parseFloat(AppState.std.currentVal) || 0;

    switch (fn) {
      case 'sin':
        if (this.isSecondMode) {
          const val = this.angleMode === 'DEG' ? (Math.asin(current) * 180) / Math.PI : Math.asin(current);
          this.applyUnaryResult(`asin(${current})`, val);
        } else {
          const rad = this.angleMode === 'DEG' ? (current * Math.PI) / 180 : current;
          this.applyUnaryResult(`sin(${current})`, Math.sin(rad));
        }
        break;
      case 'cos':
        if (this.isSecondMode) {
          const val = this.angleMode === 'DEG' ? (Math.acos(current) * 180) / Math.PI : Math.acos(current);
          this.applyUnaryResult(`acos(${current})`, val);
        } else {
          const rad = this.angleMode === 'DEG' ? (current * Math.PI) / 180 : current;
          this.applyUnaryResult(`cos(${current})`, Math.cos(rad));
        }
        break;
      case 'tan':
        if (this.isSecondMode) {
          const val = this.angleMode === 'DEG' ? (Math.atan(current) * 180) / Math.PI : Math.atan(current);
          this.applyUnaryResult(`atan(${current})`, val);
        } else {
          const rad = this.angleMode === 'DEG' ? (current * Math.PI) / 180 : current;
          this.applyUnaryResult(`tan(${current})`, Math.tan(rad));
        }
        break;
      case 'pi':
        AppState.std.currentVal = String(Number(Math.PI.toFixed(10)));
        AppState.std.shouldResetDisplay = true;
        this.updateDisplay();
        break;
      case 'e':
        AppState.std.currentVal = String(Number(Math.E.toFixed(10)));
        AppState.std.shouldResetDisplay = true;
        this.updateDisplay();
        break;
      case 'pow':
        this.handleOperator('^');
        break;
      case 'log':
        if (current > 0) this.applyUnaryResult(`log(${current})`, Math.log10(current));
        break;
      case 'ln':
        if (current > 0) this.applyUnaryResult(`ln(${current})`, Math.log(current));
        break;
      case 'exp':
        this.handleOperator('E');
        break;
      case 'mod':
        this.handleOperator('mod');
        break;
      case 'fact':
        if (current >= 0 && current <= 100) {
          let f = 1;
          for (let i = 2; i <= Math.floor(current); i++) f *= i;
          this.applyUnaryResult(`fact(${current})`, f);
        }
        break;
      case 'abs':
        this.applyUnaryResult(`abs(${current})`, Math.abs(current));
        break;
      case 'square':
        this.applyUnaryResult(`sqr(${current})`, current * current);
        break;
      case 'sqrt':
        if (current >= 0) this.applyUnaryResult(`√(${current})`, Math.sqrt(current));
        break;
      case 'cbrt':
        this.applyUnaryResult(`∛(${current})`, Math.cbrt(current));
        break;
      case 'asin': {
        const val = this.angleMode === 'DEG' ? (Math.asin(current) * 180) / Math.PI : Math.asin(current);
        this.applyUnaryResult(`asin(${current})`, val);
        break;
      }
      case 'acos': {
        const val = this.angleMode === 'DEG' ? (Math.acos(current) * 180) / Math.PI : Math.acos(current);
        this.applyUnaryResult(`acos(${current})`, val);
        break;
      }
      case 'atan': {
        const val = this.angleMode === 'DEG' ? (Math.atan(current) * 180) / Math.PI : Math.atan(current);
        this.applyUnaryResult(`atan(${current})`, val);
        break;
      }
      case 'sinh':
        this.applyUnaryResult(`sinh(${current})`, Math.sinh(current));
        break;
      case 'cosh':
        this.applyUnaryResult(`cosh(${current})`, Math.cosh(current));
        break;
      case 'tanh':
        this.applyUnaryResult(`tanh(${current})`, Math.tanh(current));
        break;
      case 'pow10':
        this.applyUnaryResult(`10^(${current})`, Math.pow(10, current));
        break;
      case 'powE':
        this.applyUnaryResult(`e^(${current})`, Math.exp(current));
        break;
      case 'floor':
        this.applyUnaryResult(`floor(${current})`, Math.floor(current));
        break;
      case 'reciprocal':
        if (current !== 0) this.applyUnaryResult(`1/(${current})`, 1 / current);
        break;
      case 'rand':
        AppState.std.currentVal = String(Number(Math.random().toFixed(8)));
        AppState.std.shouldResetDisplay = true;
        this.updateDisplay();
        break;
      case 'parenOpen':
      case 'parenClose':
        showToast('Parentheses applied');
        break;
    }
  },

  applyUnaryResult(expr, res) {
    AppState.std.expression = expr;
    AppState.std.currentVal = String(Number(res.toFixed(10)));
    AppState.std.shouldResetDisplay = true;
    this.updateDisplay();
  },

  handleNumber(num) {
    SoundEngine.playClick();
    if (AppState.std.shouldResetDisplay || AppState.std.currentVal === '0') {
      AppState.std.currentVal = num;
      AppState.std.shouldResetDisplay = false;
    } else {
      if (AppState.std.currentVal.length < 16) {
        AppState.std.currentVal += num;
      }
    }
    this.updateDisplay();
  },

  handleDecimal() {
    SoundEngine.playClick();
    if (AppState.std.shouldResetDisplay) {
      AppState.std.currentVal = '0.';
      AppState.std.shouldResetDisplay = false;
      AppState.std.hasDecimal = true;
    } else if (!AppState.std.currentVal.includes('.')) {
      AppState.std.currentVal += '.';
      AppState.std.hasDecimal = true;
    }
    this.updateDisplay();
  },

  handleOperator(op) {
    SoundEngine.playClick();
    const current = parseFloat(AppState.std.currentVal);

    if (AppState.std.operator && !AppState.std.shouldResetDisplay) {
      this.calculate();
    } else {
      AppState.std.previousVal = current;
    }

    AppState.std.operator = op;
    AppState.std.expression = `${AppState.std.previousVal} ${op}`;
    AppState.std.shouldResetDisplay = true;
    this.updateDisplay();
  },

  calculate() {
    if (!AppState.std.operator || AppState.std.previousVal === null) return;
    const prev = AppState.std.previousVal;
    const current = parseFloat(AppState.std.currentVal);
    let result = 0;

    switch (AppState.std.operator) {
      case '+':
        result = prev + current;
        break;
      case '−':
      case '-':
        result = prev - current;
        break;
      case '×':
      case '*':
        result = prev * current;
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

    // Format clean result
    const exprFull = `${prev} ${AppState.std.operator} ${current} =`;
    AppState.std.expression = exprFull;
    AppState.std.currentVal = String(Number(result.toFixed(10)));
    AppState.std.previousVal = null;
    AppState.std.operator = null;
    AppState.std.shouldResetDisplay = true;

    this.updateDisplay();

    // Push to History
    HistoryManager.add({
      mode: 'Standard',
      expression: exprFull,
      result: AppState.std.currentVal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  },

  handleEquals() {
    SoundEngine.playClick();
    this.calculate();
  },

  handleClear() {
    SoundEngine.playClick();
    AppState.std.currentVal = '0';
    AppState.std.previousVal = null;
    AppState.std.operator = null;
    AppState.std.expression = '';
    AppState.std.shouldResetDisplay = false;
    this.updateDisplay();
  },

  handleClearEntry() {
    SoundEngine.playClick();
    AppState.std.currentVal = '0';
    this.updateDisplay();
  },

  handleBackspace() {
    SoundEngine.playClick();
    if (AppState.std.shouldResetDisplay) return;
    if (AppState.std.currentVal.length > 1) {
      AppState.std.currentVal = AppState.std.currentVal.slice(0, -1);
    } else {
      AppState.std.currentVal = '0';
    }
    this.updateDisplay();
  },

  handleNegate() {
    SoundEngine.playClick();
    const current = parseFloat(AppState.std.currentVal);
    if (current !== 0) {
      AppState.std.currentVal = String(-current);
      this.updateDisplay();
    }
  },

  handlePercent() {
    SoundEngine.playClick();
    const current = parseFloat(AppState.std.currentVal);
    if (AppState.std.previousVal !== null) {
      // In Windows Calc: A + B% = A + (A * B / 100)
      const pct = (AppState.std.previousVal * current) / 100;
      AppState.std.currentVal = String(pct);
    } else {
      AppState.std.currentVal = String(current / 100);
    }
    this.updateDisplay();
  },

  handleSquare() {
    SoundEngine.playClick();
    const current = parseFloat(AppState.std.currentVal);
    AppState.std.expression = `sqr(${current})`;
    AppState.std.currentVal = String(Number((current * current).toFixed(10)));
    AppState.std.shouldResetDisplay = true;
    this.updateDisplay();
  },

  handleSqrt() {
    SoundEngine.playClick();
    const current = parseFloat(AppState.std.currentVal);
    if (current >= 0) {
      AppState.std.expression = `√(${current})`;
      AppState.std.currentVal = String(Number(Math.sqrt(current).toFixed(10)));
      AppState.std.shouldResetDisplay = true;
      this.updateDisplay();
    }
  },

  handleReciprocal() {
    SoundEngine.playClick();
    const current = parseFloat(AppState.std.currentVal);
    if (current !== 0) {
      AppState.std.expression = `1/(${current})`;
      AppState.std.currentVal = String(Number((1 / current).toFixed(10)));
      AppState.std.shouldResetDisplay = true;
      this.updateDisplay();
    }
  },

  updateDisplay() {
    if (this.displayEl) {
      this.displayEl.textContent = AppState.std.currentVal;
    }
    if (this.exprEl) {
      this.exprEl.textContent = AppState.std.expression;
    }
  },

  updateMemoryButtons() {
    const hasMemory = AppState.memory.length > 0;
    if (this.btnMC) this.btnMC.classList.toggle('disabled', !hasMemory);
    if (this.btnMR) this.btnMR.classList.toggle('disabled', !hasMemory);
  }
};

// ==========================================================================
// 5. ARCHITECT FEET & INCHES CALCULATOR CONTROLLER
// Specialized for Architectural Practices, Blueprints & Site Measurements
// ==========================================================================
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
      // Load saved custom scales
      try {
        const savedCustom = JSON.parse(localStorage.getItem('wincalc_custom_scales') || '[]');
        const customOpt = this.scaleSelectEl.querySelector('option[value="__custom__"]');
        savedCustom.forEach(item => {
          if (!Array.from(this.scaleSelectEl.options).some(o => Math.abs(parseFloat(o.value) - item.factor) < 0.001)) {
            const opt = document.createElement('option');
            opt.value = String(item.factor);
            opt.textContent = item.label;
            if (customOpt) {
              this.scaleSelectEl.insertBefore(opt, customOpt);
            } else {
              this.scaleSelectEl.appendChild(opt);
            }
          }
        });
      } catch (err) {}

      if (AppState.arch.scale) {
        this.scaleSelectEl.value = String(AppState.arch.scale);
      }

      this.scaleSelectEl.addEventListener('change', (e) => {
        if (e.target.value === '__custom__') {
          this.promptCustomScale();
          return;
        }
        AppState.arch.scale = parseFloat(e.target.value);
        try {
          localStorage.setItem('wincalc_arch_scale', String(AppState.arch.scale));
        } catch (err) {}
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
    const card = document.getElementById('archTapeCard');
    if (this.tapeWidgetEl && card) {
      const isVisible = this.tapeWidgetEl.style.display !== 'none';
      card.classList.toggle('has-tape-open', isVisible);
    }
    if (toggleTapeBtn) {
      toggleTapeBtn.addEventListener('click', () => {
        if (this.tapeWidgetEl) {
          const isHidden = this.tapeWidgetEl.style.display === 'none';
          this.tapeWidgetEl.style.display = isHidden ? 'block' : 'none';
          toggleTapeBtn.classList.toggle('active', isHidden);
          if (card) card.classList.toggle('has-tape-open', isHidden);
          if (isHidden) this.renderTape();
        }
      });
    }

    if (this.exactBadgeEl) {
      this.exactBadgeEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.cyclePrecision();
      });
    }

    this.updateArchitectDisplay();
  },

  promptCustomScale() {
    const input = prompt(
      'Enter custom drawing scale:\n• Ratio (e.g. 1:20, 1:25, 1:75, 1:125, 1:500)\n• Architectural (e.g. 1/16" = 1\'-0", 3/32" = 1\'-0")\n• Or scale reduction factor (e.g. 25, 75, 192):',
      '1:25'
    );

    if (!input || !input.trim()) {
      this.scaleSelectEl.value = String(AppState.arch.scale || 48);
      return;
    }

    const trimmed = input.trim();
    let factor = 0;
    let label = '';

    const ratioMatch = trimmed.match(/^1\s*[:/]\s*([0-9.]+)$/);
    const archMatch = trimmed.match(/^(\d+)\/(\d+)["'']?\s*=\s*1(?:'|-0"|'-0")?/i);
    const numMatch = trimmed.match(/^([0-9.]+)$/);

    if (ratioMatch) {
      factor = parseFloat(ratioMatch[1]);
      label = `1 : ${factor} Custom`;
    } else if (archMatch) {
      const num = parseInt(archMatch[1], 10);
      const den = parseInt(archMatch[2], 10);
      factor = 12 / (num / den);
      label = `${num}/${den}″ = 1′-0″ (1 : ${Math.round(factor)})`;
    } else if (numMatch && parseFloat(numMatch[1]) > 0) {
      factor = parseFloat(numMatch[1]);
      label = `Custom (1 : ${factor})`;
    } else {
      alert('Invalid scale format. Please enter a ratio like 1:25 or fraction like 1/16" = 1\'-0".');
      this.scaleSelectEl.value = String(AppState.arch.scale || 48);
      return;
    }

    let opt = Array.from(this.scaleSelectEl.options).find(o => Math.abs(parseFloat(o.value) - factor) < 0.001);
    if (!opt) {
      opt = document.createElement('option');
      opt.value = String(factor);
      opt.textContent = label;
      const customOpt = this.scaleSelectEl.querySelector('option[value="__custom__"]');
      if (customOpt) {
        this.scaleSelectEl.insertBefore(opt, customOpt);
      } else {
        this.scaleSelectEl.appendChild(opt);
      }

      try {
        const saved = JSON.parse(localStorage.getItem('wincalc_custom_scales') || '[]');
        saved.push({ factor, label });
        localStorage.setItem('wincalc_custom_scales', JSON.stringify(saved));
      } catch (err) {}
    }

    this.scaleSelectEl.value = String(factor);
    AppState.arch.scale = factor;
    try {
      localStorage.setItem('wincalc_arch_scale', String(factor));
    } catch (err) {}

    this.updateArchitectDisplay();
    showToast(`Custom scale applied: ${label}`);
  },

  cyclePrecision() {
    const steps = [
      { mode: 'exact', prec: 64, label: 'EXACT' },
      { mode: 'rounded', prec: 2, label: '1/2″' },
      { mode: 'rounded', prec: 4, label: '1/4″' },
      { mode: 'rounded', prec: 8, label: '1/8″' },
      { mode: 'rounded', prec: 16, label: '1/16″' },
      { mode: 'rounded', prec: 32, label: '1/32″' },
      { mode: 'rounded', prec: 64, label: '1/64″' }
    ];

    let currentIdx = 0;
    if (this.precisionMode === 'exact') {
      currentIdx = 0;
    } else {
      const p = AppState.precision || 16;
      const found = steps.findIndex(s => s.mode === 'rounded' && s.prec === p);
      currentIdx = found !== -1 ? found : 4;
    }

    const nextIdx = (currentIdx + 1) % steps.length;
    const next = steps[nextIdx];

    this.precisionMode = next.mode;
    AppState.arch.precisionMode = next.mode;
    AppState.precision = next.prec;

    try {
      localStorage.setItem('wincalc_arch_precision_mode', this.precisionMode);
      localStorage.setItem('wincalc_precision', String(AppState.precision));
    } catch (e) {}

    const precisionSetting = document.getElementById('settingPrecision');
    if (precisionSetting) {
      precisionSetting.value = String(AppState.precision);
    }

    SoundEngine.playClick();
    this.updateArchitectDisplay();

    if (next.mode === 'exact') {
      showToast('Precision: EXACT dimension');
    } else {
      showToast(`Precision: Round to ${next.label}`);
    }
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
    this.cyclePrecision();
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

    // If an operation was just completed with '=', clear and start fresh on new input
    if (AppState.arch.expression && AppState.arch.expression.endsWith('=')) {
      AppState.arch.expression = '';
      AppState.arch.currentInputToken = '';
      AppState.arch.totalInches = 0;
    }

    // Add fraction to current whole inches
    const currentTotal = AppState.arch.totalInches;
    const whole = Math.floor(currentTotal);
    AppState.arch.totalInches = whole + fractionVal;
    AppState.arch.currentInputToken = MathEngine.formatFeetInchesExact(AppState.arch.totalInches);
    this.updateArchitectDisplay();
  },

  handleOperator(op) {
    if (AppState.arch.operator && AppState.arch.accumulator !== null) {
      this.calculate();
    } else {
      AppState.arch.accumulator = AppState.arch.totalInches;
    }

    const accText = MathEngine.formatFeetInchesExact(AppState.arch.accumulator);
    AppState.arch.expression = `${accText} ${op}`;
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

    // Guard against floating point rounding errors (e.g. 138.00000000000003 -> 138)
    result = Math.round(result * 100000000) / 100000000;

    const prevText = MathEngine.formatFeetInchesExact(prev);
    const currText = MathEngine.formatFeetInchesExact(current);
    const resFit = MathEngine.toFeetInchesFraction(result, AppState.precision);

    const fullExpr = `${prevText} ${AppState.arch.operator} ${currText} =`;
    const resStr = (this.precisionMode === 'exact')
      ? MathEngine.formatFeetInchesExact(result)
      : MathEngine.formatFeetInches(resFit);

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
          const accText = MathEngine.formatFeetInchesExact(AppState.arch.accumulator);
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
        this.exactBadgeEl.innerHTML = `<span class="badge-main-val">EXACT</span>`;
        this.exactBadgeEl.className = 'accuracy-badge exact';
        this.exactBadgeEl.title = `Displaying EXACT dimension. Click to cycle fraction precision`;
      } else {
        this.exactBadgeEl.innerHTML = `<span class="badge-sub-label">ROUND</span><span class="badge-main-val">${precisionStr}</span>`;
        this.exactBadgeEl.className = 'accuracy-badge approx';
        this.exactBadgeEl.title = `Displaying dimension rounded to ${precisionStr}. Click to cycle fraction precision`;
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
const ScientificCalc = {
  angleMode: 'DEG', // 'DEG' or 'RAD'

  init() {
    this.displayEl = document.getElementById('sciDisplay');
    this.exprEl = document.getElementById('sciExpression');
    const degBtn = document.getElementById('sciAngleModeBtn');
    if (degBtn) {
      degBtn.addEventListener('click', () => {
        this.angleMode = this.angleMode === 'DEG' ? 'RAD' : 'DEG';
        degBtn.textContent = this.angleMode;
      });
    }
  },

  handleFunction(fn) {
    SoundEngine.playClick();
    let val = parseFloat(AppState.std.currentVal);

    switch (fn) {
      case 'sin':
        val = this.angleMode === 'DEG' ? Math.sin((val * Math.PI) / 180) : Math.sin(val);
        break;
      case 'cos':
        val = this.angleMode === 'DEG' ? Math.cos((val * Math.PI) / 180) : Math.cos(val);
        break;
      case 'tan':
        val = this.angleMode === 'DEG' ? Math.tan((val * Math.PI) / 180) : Math.tan(val);
        break;
      case 'log':
        val = Math.log10(val);
        break;
      case 'ln':
        val = Math.log(val);
        break;
      case 'pi':
        val = Math.PI;
        break;
      case 'e':
        val = Math.E;
        break;
      case 'abs':
        val = Math.abs(val);
        break;
    }

    AppState.std.currentVal = String(Number(val.toFixed(10)));
    AppState.std.shouldResetDisplay = true;
    if (this.displayEl) this.displayEl.textContent = AppState.std.currentVal;
  }
};

// ==========================================================================
// 7. DATE CALCULATION
// ==========================================================================
const DateCalc = {
  init() {
    const fromEl = document.getElementById('dateFromInput');
    const toEl = document.getElementById('dateToInput');
    const baseEl = document.getElementById('dateBaseInput');
    const opEl = document.getElementById('dateAddSubOp');
    const yEl = document.getElementById('dateYearsInput');
    const mEl = document.getElementById('dateMonthsInput');
    const dEl = document.getElementById('dateDaysInput');

    const today = new Date().toISOString().split('T')[0];
    if (fromEl) fromEl.value = today;
    if (toEl) toEl.value = today;
    if (baseEl) baseEl.value = today;

    const computeDiff = () => {
      if (!fromEl || !toEl) return;
      const d1 = new Date(fromEl.value);
      const d2 = new Date(toEl.value);
      const diffMs = Math.abs(d2 - d1);
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      const resPrimary = document.getElementById('dateDiffPrimary');
      const resSub = document.getElementById('dateDiffSub');
      if (resPrimary) resPrimary.textContent = `${diffDays} days`;
      if (resSub) {
        const weeks = Math.floor(diffDays / 7);
        const remDays = diffDays % 7;
        resSub.textContent = `${weeks} weeks, ${remDays} days`;
      }
    };

    const computeAddSub = () => {
      if (!baseEl || !yEl || !mEl || !dEl || !opEl) return;
      const base = new Date(baseEl.value);
      const mult = opEl.value === 'add' ? 1 : -1;
      base.setFullYear(base.getFullYear() + (parseInt(yEl.value, 10) || 0) * mult);
      base.setMonth(base.getMonth() + (parseInt(mEl.value, 10) || 0) * mult);
      base.setDate(base.getDate() + (parseInt(dEl.value, 10) || 0) * mult);
      const resTarget = document.getElementById('dateTargetResult');
      if (resTarget) {
        resTarget.textContent = base.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
      }
    };

    if (fromEl) fromEl.addEventListener('change', computeDiff);
    if (toEl) toEl.addEventListener('change', computeDiff);
    if (baseEl) baseEl.addEventListener('change', computeAddSub);
    if (opEl) opEl.addEventListener('change', computeAddSub);
    if (yEl) yEl.addEventListener('input', computeAddSub);
    if (mEl) mEl.addEventListener('input', computeAddSub);
    if (dEl) dEl.addEventListener('input', computeAddSub);

    computeDiff();
    computeAddSub();
  }
};

// ==========================================================================
// 8. ARCHITECT AREA & TAKEOFF
// ==========================================================================
const AreaTakeoff = {
  currentShape: 'rect',

  init() {
    const shapeBtns = document.querySelectorAll('.shape-btn');
    shapeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        shapeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentShape = btn.dataset.shape;
        this.updateShapeLabels();
        this.calculate();
      });
    });

    ['areaL_ft', 'areaL_in', 'areaL_frac', 'areaW_ft', 'areaW_in', 'areaW_frac', 'areaWasteFactor'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.calculate());
      if (el) el.addEventListener('change', () => this.calculate());
    });

    this.calculate();
  },

  updateShapeLabels() {
    const dimB = document.getElementById('areaDimB');
    const labelA = document.getElementById('areaDimALabel');
    if (this.currentShape === 'circle') {
      if (labelA) labelA.textContent = 'Radius / Diameter:';
      if (dimB) dimB.style.display = 'none';
    } else if (this.currentShape === 'tri') {
      if (labelA) labelA.textContent = 'Base:';
      if (dimB) dimB.style.display = 'flex';
    } else {
      if (labelA) labelA.textContent = 'Length:';
      if (dimB) dimB.style.display = 'flex';
    }
  },

  calculate() {
    const lFt = parseFloat(document.getElementById('areaL_ft')?.value) || 0;
    const lIn = parseFloat(document.getElementById('areaL_in')?.value) || 0;
    const lFrac = parseFloat(document.getElementById('areaL_frac')?.value) || 0;
    const lengthInches = lFt * 12 + lIn + lFrac;

    const wFt = parseFloat(document.getElementById('areaW_ft')?.value) || 0;
    const wIn = parseFloat(document.getElementById('areaW_in')?.value) || 0;
    const wFrac = parseFloat(document.getElementById('areaW_frac')?.value) || 0;
    const widthInches = wFt * 12 + wIn + wFrac;

    const waste = parseFloat(document.getElementById('areaWasteFactor')?.value) || 0;

    let sqInches = 0;
    let perimeterInches = 0;

    if (this.currentShape === 'rect') {
      sqInches = lengthInches * widthInches;
      perimeterInches = (lengthInches + widthInches) * 2;
    } else if (this.currentShape === 'tri') {
      sqInches = (lengthInches * widthInches) * 0.5;
      const hyp = Math.sqrt(lengthInches * lengthInches + widthInches * widthInches);
      perimeterInches = lengthInches + widthInches + hyp;
    } else if (this.currentShape === 'circle') {
      const radius = lengthInches;
      sqInches = Math.PI * radius * radius;
      perimeterInches = 2 * Math.PI * radius;
    }

    const netSqFt = sqInches / 144;
    const grossSqFt = netSqFt * (1 + waste / 100);
    const sqYards = grossSqFt / 9;
    const sqMeters = grossSqFt * 0.092903;

    const heroEl = document.getElementById('areaHeroSqFt');
    const subEl = document.getElementById('areaHeroSubunits');
    if (heroEl) heroEl.textContent = `${grossSqFt.toFixed(2)} sq ft`;
    if (subEl) {
      const perimFit = MathEngine.toFeetInchesFraction(perimeterInches, 16);
      subEl.textContent = `${sqYards.toFixed(2)} sq yd · ${sqMeters.toFixed(2)} m² · Perimeter: ${MathEngine.formatFeetInches(perimFit)}`;
    }

    // Material estimations
    const sheetCountEl = document.getElementById('sheetCount');
    const flooringBoxCountEl = document.getElementById('flooringBoxCount');
    const paintGalCountEl = document.getElementById('paintGalCount');

    if (sheetCountEl) sheetCountEl.textContent = `${Math.ceil(grossSqFt / 32)} Sheets`;
    if (flooringBoxCountEl) flooringBoxCountEl.textContent = `${Math.ceil(grossSqFt / 20)} Boxes`;
    if (paintGalCountEl) paintGalCountEl.textContent = `${Math.ceil(grossSqFt / 350)} Gallons (1 coat)`;
  }
};

// ==========================================================================
// 9. ARCHITECT VOLUME & CONCRETE TAKEOFF
// ==========================================================================
const VolumeConcrete = {
  currentShape: 'slab',

  init() {
    const vBtns = document.querySelectorAll('.vshape-btn');
    vBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        vBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentShape = btn.dataset.vshape;
        this.updateLabels();
        this.calculate();
      });
    });

    const presetEl = document.getElementById('volPresetDepth');
    if (presetEl) {
      presetEl.addEventListener('change', (e) => {
        const dIn = document.getElementById('volD_in');
        if (dIn) dIn.value = e.target.value;
        this.calculate();
      });
    }

    ['volL_ft', 'volL_in', 'volW_ft', 'volW_in', 'volD_in', 'volMargin'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.calculate());
      if (el) el.addEventListener('change', () => this.calculate());
    });

    this.calculate();
  },

  updateLabels() {
    const dimW = document.getElementById('volDimW');
    const labelL = document.getElementById('volDimLLabel');
    if (this.currentShape === 'column') {
      if (labelL) labelL.textContent = 'Depth / Column Height:';
      const labelW = document.getElementById('volDimWLabel');
      if (labelW) labelW.textContent = 'Sonotube Diameter:';
    } else {
      if (labelL) labelL.textContent = 'Length:';
      const labelW = document.getElementById('volDimWLabel');
      if (labelW) labelW.textContent = 'Width:';
    }
  },

  calculate() {
    const lFt = parseFloat(document.getElementById('volL_ft')?.value) || 0;
    const lIn = parseFloat(document.getElementById('volL_in')?.value) || 0;
    const lengthInches = lFt * 12 + lIn;

    const wFt = parseFloat(document.getElementById('volW_ft')?.value) || 0;
    const wIn = parseFloat(document.getElementById('volW_in')?.value) || 0;
    const widthInches = wFt * 12 + wIn;

    const dIn = parseFloat(document.getElementById('volD_in')?.value) || 0;
    const margin = parseFloat(document.getElementById('volMargin')?.value) || 0;

    let cuInches = 0;
    if (this.currentShape === 'slab') {
      cuInches = lengthInches * widthInches * dIn;
    } else {
      const radius = widthInches / 2;
      cuInches = Math.PI * radius * radius * lengthInches;
    }

    const netCuFt = cuInches / 1728;
    const grossCuFt = netCuFt * (1 + margin / 100);
    const cuYards = grossCuFt / 27;
    const cuMeters = grossCuFt * 0.0283168;

    const heroEl = document.getElementById('volHeroCuYd');
    const subEl = document.getElementById('volHeroSubunits');
    if (heroEl) heroEl.textContent = `${cuYards.toFixed(2)} cu yd`;
    if (subEl) subEl.textContent = `${grossCuFt.toFixed(2)} cu ft · ${cuMeters.toFixed(2)} m³`;

    // Bagged ready-mix
    const b80 = document.getElementById('bags80Count');
    const b60 = document.getElementById('bags60Count');
    if (b80) b80.textContent = `${Math.ceil(grossCuFt / 0.60)} Bags`;
    if (b60) b60.textContent = `${Math.ceil(grossCuFt / 0.45)} Bags`;
  }
};

// ==========================================================================
// 10. ROOF PITCH & STAIRS LAYOUT
// ==========================================================================
const RoofStairs = {
  init() {
    ['rafterRun_ft', 'rafterRun_in', 'rafterPitch'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.calcRafter());
      if (el) el.addEventListener('change', () => this.calcRafter());
    });

    ['stairRise_ft', 'stairRise_in', 'stairTargetTread'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.calcStairs());
      if (el) el.addEventListener('change', () => this.calcStairs());
    });

    this.calcRafter();
    this.calcStairs();
  },

  calcRafter() {
    const runFt = parseFloat(document.getElementById('rafterRun_ft')?.value) || 0;
    const runIn = parseFloat(document.getElementById('rafterRun_in')?.value) || 0;
    const totalRunInches = runFt * 12 + runIn;
    const pitchIn12 = parseFloat(document.getElementById('rafterPitch')?.value) || 6;

    const angleRad = Math.atan(pitchIn12 / 12);
    const angleDeg = (angleRad * 180) / Math.PI;

    const totalRiseInches = totalRunInches * (pitchIn12 / 12);
    const rafterLenInches = Math.sqrt(totalRunInches * totalRunInches + totalRiseInches * totalRiseInches);

    const rafterFit = MathEngine.toFeetInchesFraction(rafterLenInches, 16);
    const riseFit = MathEngine.toFeetInchesFraction(totalRiseInches, 16);

    const lenEl = document.getElementById('rafterLenResult');
    const subEl = document.getElementById('rafterSubResult');
    if (lenEl) lenEl.textContent = MathEngine.formatFeetInches(rafterFit);
    if (subEl) subEl.textContent = `Total Rise: ${MathEngine.formatFeetInches(riseFit)} · Plumb Cut: ${angleDeg.toFixed(1)}°`;
  },

  calcStairs() {
    const riseFt = parseFloat(document.getElementById('stairRise_ft')?.value) || 0;
    const riseIn = parseFloat(document.getElementById('stairRise_in')?.value) || 0;
    const totalRiseInches = riseFt * 12 + riseIn;
    const targetTread = parseFloat(document.getElementById('stairTargetTread')?.value) || 10.5;

    // Ideal riser height is around 7.25" (Building Code: max 7.75", min 4")
    const idealRisers = Math.round(totalRiseInches / 7.25);
    const numRisers = Math.max(1, idealRisers);
    const riserHeight = totalRiseInches / numRisers;
    const numTreads = numRisers - 1;
    const totalRunInches = numTreads * targetTread;

    const riserFit = MathEngine.toFeetInchesFraction(riserHeight, 16);
    const runFit = MathEngine.toFeetInchesFraction(totalRunInches, 16);

    const heroEl = document.getElementById('stairHeroResult');
    const subEl = document.getElementById('stairSubResult');
    const slopeDeg = totalRunInches > 0 ? (Math.atan(totalRiseInches / totalRunInches) * 180 / Math.PI).toFixed(1) : '0.0';
    const adaRampRunFit = MathEngine.toFeetInchesFraction(totalRiseInches * 12, 16); // 1:12 slope rule
    if (heroEl) heroEl.textContent = `${numRisers} Risers @ ${MathEngine.formatTotalInchesFrac(riserHeight, 16)}`;
    if (subEl) subEl.textContent = `${numTreads} Treads @ ${targetTread}″ · Run: ${MathEngine.formatFeetInches(runFit)} · Stair Slope: ${slopeDeg}° · ADA Ramp (1:12): ${MathEngine.formatFeetInches(adaRampRunFit)}`;
  }
};

// ==========================================================================
// 11. ARCHITECTURAL SCALE TOOL
// ==========================================================================
const ScaleTool = {
  isInitialized: false,

  init() {
    const scaleSelect = document.getElementById('scaleSelectTool');
    const paperIn = document.getElementById('scalePaperInches');
    const realFt = document.getElementById('scaleRealFt');
    const realIn = document.getElementById('scaleRealIn');
    const archScaleSelect = document.getElementById('archScaleSelect');

    const update = (source) => {
      const scale = parseFloat(scaleSelect?.value) || parseFloat(archScaleSelect?.value) || 48;
      AppState.arch.scale = scale;
      if (archScaleSelect && archScaleSelect.value !== String(scale)) {
        archScaleSelect.value = String(scale);
      }
      if (scaleSelect && scaleSelect.value !== String(scale)) {
        scaleSelect.value = String(scale);
      }

      // Paper -> Real
      const pIn = parseFloat(paperIn?.value) || 0;
      const realTotalInches = pIn * scale;
      const fitReal = MathEngine.toFeetInchesFraction(realTotalInches, 16);
      const toRealRes = document.getElementById('scaleToRealResult');
      if (toRealRes) {
        toRealRes.innerHTML = `Real World: <strong>${MathEngine.formatFeetInches(fitReal)}</strong> (${realTotalInches.toFixed(1)}″ / ${(realTotalInches * 25.4).toFixed(0)} mm)`;
      }

      // Real -> Paper
      const rFt = parseFloat(realFt?.value) || 0;
      const rIn = parseFloat(realIn?.value) || 0;
      const realInches = rFt * 12 + rIn;
      const paperDimInches = realInches / scale;
      const toPaperRes = document.getElementById('scaleToPaperResult');
      if (toPaperRes) {
        toPaperRes.innerHTML = `Drawing Size: <strong>${MathEngine.formatTotalInchesFrac(paperDimInches, 32)}</strong> (${paperDimInches.toFixed(3)} inches on blueprint)`;
      }

      // Sync target dimension with Steel Tape View
      if (source === 'paper') {
        AppState.arch.totalInches = realTotalInches;
      } else if (source === 'real') {
        AppState.arch.totalInches = realInches;
      }

      if (typeof FeetInchesCalc !== 'undefined') {
        if (FeetInchesCalc.updatePaperDim) FeetInchesCalc.updatePaperDim();
        if (FeetInchesCalc.renderTape) FeetInchesCalc.renderTape();
      }
    };

    if (!this.isInitialized) {
      this.isInitialized = true;
      if (scaleSelect) scaleSelect.addEventListener('change', () => update('scale'));
      if (paperIn) paperIn.addEventListener('input', () => update('paper'));
      if (realFt) realFt.addEventListener('input', () => update('real'));
      if (realIn) realIn.addEventListener('input', () => update('real'));

      if (archScaleSelect) {
        archScaleSelect.addEventListener('change', () => {
          if (scaleSelect) scaleSelect.value = archScaleSelect.value;
          update('scale');
        });
      }
    }

    update('init');
  }
};

// ==========================================================================
// 12. ALL-IN-ONE COMBINED UNIT CONVERTER
// ==========================================================================
const UnitConverter = {
  activeCategory: 'length',

  units: {
    length: {
      title: 'Length Converter',
      rates: {
        foot: 12,
        inch: 1,
        yard: 36,
        mile: 63360,
        millimeter: 0.0393701,
        centimeter: 0.393701,
        meter: 39.3701,
        kilometer: 39370.1
      },
      labels: {
        foot: 'Feet (ft)',
        inch: 'Inches (in)',
        yard: 'Yards (yd)',
        mile: 'Miles (mi)',
        millimeter: 'Millimeters (mm)',
        centimeter: 'Centimeters (cm)',
        meter: 'Meters (m)',
        kilometer: 'Kilometers (km)'
      },
      quickPairs: [
        { from: '1 Foot', to: '12 Inches' },
        { from: '1 Yard', to: '3 Feet (36 in)' },
        { from: '1 Meter', to: '3.2808 Feet (39.37 in)' },
        { from: '1 Inch', to: '25.4 Millimeters' },
        { from: '1 Mile', to: '5,280 Feet (1.609 km)' }
      ]
    },
    area: {
      title: 'Area Converter',
      rates: {
        sqft: 1,
        sqin: 1 / 144,
        sqyd: 9,
        acre: 43560,
        sqm: 10.7639
      },
      labels: {
        sqft: 'Square Feet (sq ft)',
        sqin: 'Square Inches (sq in)',
        sqyd: 'Square Yards (sq yd)',
        acre: 'Acres',
        sqm: 'Square Meters (m²)'
      },
      quickPairs: [
        { from: '1 Sq Yard', to: '9 Square Feet' },
        { from: '1 Sq Foot', to: '144 Square Inches' },
        { from: '1 Acre', to: '43,560 Square Feet' },
        { from: '1 Sq Meter', to: '10.7639 Square Feet' }
      ]
    },
    volume: {
      title: 'Volume Converter',
      rates: {
        cuft: 7.48052,
        cuyd: 201.974,
        gallon: 1,
        quart: 0.25,
        liter: 0.264172,
        cum: 264.172
      },
      labels: {
        cuft: 'Cubic Feet (cu ft)',
        cuyd: 'Cubic Yards (cu yd)',
        gallon: 'US Gallons (gal)',
        quart: 'Quarts (qt)',
        liter: 'Liters (L)',
        cum: 'Cubic Meters (m³)'
      },
      quickPairs: [
        { from: '1 Cubic Yard', to: '27 Cubic Feet' },
        { from: '1 Cubic Foot', to: '7.4805 Gallons' },
        { from: '1 Gallon', to: '3.7854 Liters' },
        { from: '1 Cubic Meter', to: '1.30795 Cubic Yards' }
      ]
    },
    weight: {
      title: 'Weight and Mass Converter',
      rates: {
        pound: 1,
        ounce: 0.0625,
        ton: 2000,
        gram: 0.00220462,
        kilogram: 2.20462
      },
      labels: {
        pound: 'Pounds (lb)',
        ounce: 'Ounces (oz)',
        ton: 'US Short Tons (2,000 lbs)',
        gram: 'Grams (g)',
        kilogram: 'Kilograms (kg)'
      },
      quickPairs: [
        { from: '1 Pound', to: '16 Ounces' },
        { from: '1 Kilogram', to: '2.2046 Pounds' },
        { from: '1 US Ton', to: '2,000 Pounds' },
        { from: '1 Ounce', to: '28.3495 Grams' }
      ]
    },
    temperature: {
      title: 'Temperature Converter',
      isTemp: true,
      quickPairs: [
        { from: '32°F (Freezing)', to: '0°C' },
        { from: '68°F (Room Temp)', to: '20°C' },
        { from: '212°F (Boiling)', to: '100°C' },
        { from: '0 K', to: '-273.15°C' }
      ]
    },
    angle: {
      title: 'Angle & Roof Slope Converter',
      rates: {
        deg: 1,
        rad: 57.2958,
        pitch: 4.76364
      },
      labels: {
        deg: 'Degrees (°)',
        rad: 'Radians (rad)',
        pitch: 'Roof Pitch (Rise in 12)'
      },
      quickPairs: [
        { from: '4/12 Pitch', to: '18.43°' },
        { from: '6/12 Pitch', to: '26.57°' },
        { from: '8/12 Pitch', to: '33.69°' },
        { from: '12/12 Pitch', to: '45.00°' }
      ]
    }
  },

  init() {
    // Category Selector Dropdown & Pills
    const catSelect = document.getElementById('convCategorySelect');
    if (catSelect) {
      catSelect.addEventListener('change', (e) => {
        this.setCategory(e.target.value);
      });
    }

    const pills = document.querySelectorAll('.conv-pill');
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const cat = pill.dataset.cat;
        if (catSelect) catSelect.value = cat;
        this.setCategory(cat);
      });
    });

    // Inputs & Selects
    document.getElementById('convInputFrom')?.addEventListener('input', () => this.convert());
    document.getElementById('convInputTo')?.addEventListener('input', () => this.convertReverse());
    document.getElementById('convSelectFrom')?.addEventListener('change', () => this.convert());
    document.getElementById('convSelectTo')?.addEventListener('change', () => this.convert());

    // Swap Button
    document.getElementById('convSwapBtn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      const selectFrom = document.getElementById('convSelectFrom');
      const selectTo = document.getElementById('convSelectTo');
      if (!selectFrom || !selectTo) return;

      const tempVal = selectFrom.value;
      selectFrom.value = selectTo.value;
      selectTo.value = tempVal;
      this.convert();
    });

    this.setCategory('length');
  },

  setCategory(cat) {
    this.activeCategory = cat;
    try {
      localStorage.setItem('wincalc_last_conv_cat', cat);
    } catch (e) {}
    const catData = this.units[cat] || this.units.length;

    // Update Pills
    document.querySelectorAll('.conv-pill').forEach(pill => {
      pill.classList.toggle('active', pill.dataset.cat === cat);
    });

    // Update Dropdown
    const catSelect = document.getElementById('convCategorySelect');
    if (catSelect && catSelect.value !== cat) {
      catSelect.value = cat;
    }

    const titleEl = document.getElementById('convCategoryTitle');
    if (titleEl) titleEl.textContent = catData.title;

    const selectFrom = document.getElementById('convSelectFrom');
    const selectTo = document.getElementById('convSelectTo');
    if (!selectFrom || !selectTo) return;

    selectFrom.innerHTML = '';
    selectTo.innerHTML = '';

    if (catData.isTemp) {
      const temps = ['Fahrenheit', 'Celsius', 'Kelvin'];
      temps.forEach(t => {
        selectFrom.innerHTML += `<option value="${t}">${t}</option>`;
        selectTo.innerHTML += `<option value="${t}">${t}</option>`;
      });
      selectTo.selectedIndex = 1;
    } else {
      Object.keys(catData.rates).forEach((key) => {
        selectFrom.innerHTML += `<option value="${key}">${catData.labels[key]}</option>`;
        selectTo.innerHTML += `<option value="${key}">${catData.labels[key]}</option>`;
      });
      if (selectTo.options.length > 1) {
        selectTo.selectedIndex = 1;
      }
    }

    // Populate quick reference pairs
    const quickTable = document.getElementById('convQuickTable');
    if (quickTable && catData.quickPairs) {
      quickTable.innerHTML = catData.quickPairs.map(p => `
        <div class="conv-quick-item">
          <div class="cqi-val">${p.to}</div>
          <div class="cqi-label">from ${p.from}</div>
        </div>
      `).join('');
    }

    this.convert();
  },

  convert() {
    const fromInput = document.getElementById('convInputFrom');
    const toInput = document.getElementById('convInputTo');
    const fromSelect = document.getElementById('convSelectFrom');
    const toSelect = document.getElementById('convSelectTo');
    if (!fromInput || !toInput || !fromSelect || !toSelect) return;

    const fromVal = parseFloat(fromInput.value) || 0;
    const fromUnit = fromSelect.value;
    const toUnit = toSelect.value;
    const catData = this.units[this.activeCategory];
    if (!catData) return;

    let targetVal = 0;

    if (catData.isTemp) {
      let celsius = fromVal;
      if (fromUnit === 'Fahrenheit') celsius = (fromVal - 32) * (5 / 9);
      if (fromUnit === 'Kelvin') celsius = fromVal - 273.15;

      let result = celsius;
      if (toUnit === 'Fahrenheit') result = celsius * (9 / 5) + 32;
      if (toUnit === 'Kelvin') result = celsius + 273.15;
      targetVal = Number(result.toFixed(2));
    } else {
      const baseVal = fromVal * (catData.rates[fromUnit] || 1);
      targetVal = Number((baseVal / (catData.rates[toUnit] || 1)).toFixed(5));
    }

    toInput.value = targetVal;

    // Update Formula Banner
    const banner = document.getElementById('convFormulaBanner');
    if (banner) {
      const fromLabel = fromSelect.options[fromSelect.selectedIndex]?.text || fromUnit;
      const toLabel = toSelect.options[toSelect.selectedIndex]?.text || toUnit;
      banner.textContent = `${fromVal} ${fromLabel} = ${targetVal} ${toLabel}`;
    }
  },

  convertReverse() {
    const fromInput = document.getElementById('convInputFrom');
    const toInput = document.getElementById('convInputTo');
    const fromSelect = document.getElementById('convSelectFrom');
    const toSelect = document.getElementById('convSelectTo');
    if (!fromInput || !toInput || !fromSelect || !toSelect) return;

    const toVal = parseFloat(toInput.value) || 0;
    const fromUnit = fromSelect.value;
    const toUnit = toSelect.value;
    const catData = this.units[this.activeCategory];
    if (!catData) return;

    let sourceVal = 0;

    if (catData.isTemp) {
      let celsius = toVal;
      if (toUnit === 'Fahrenheit') celsius = (toVal - 32) * (5 / 9);
      if (toUnit === 'Kelvin') celsius = toVal - 273.15;

      let result = celsius;
      if (fromUnit === 'Fahrenheit') result = celsius * (9 / 5) + 32;
      if (fromUnit === 'Kelvin') result = celsius + 273.15;
      sourceVal = Number(result.toFixed(2));
    } else {
      const baseVal = toVal * (catData.rates[toUnit] || 1);
      sourceVal = Number((baseVal / (catData.rates[fromUnit] || 1)).toFixed(5));
    }

    fromInput.value = sourceVal;

    const banner = document.getElementById('convFormulaBanner');
    if (banner) {
      const fromLabel = fromSelect.options[fromSelect.selectedIndex]?.text || fromUnit;
      const toLabel = toSelect.options[toSelect.selectedIndex]?.text || toUnit;
      banner.textContent = `${sourceVal} ${fromLabel} = ${toVal} ${toLabel}`;
    }
  }
};

// ==========================================================================
// 13. HISTORY & MEMORY MANAGER (Matches Screenshot 1 & 2)
// ==========================================================================
const HistoryManager = {
  init() {
    this.listEl = document.getElementById('historyList');
    this.emptyStateEl = document.getElementById('historyEmptyState');
    this.footerEl = document.getElementById('historyFooter');

    const clearBtn = document.getElementById('historyClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        AppState.history = [];
        AppState.save();
        this.render();
      });
    }

    const copyBtn = document.getElementById('historyCopyAllBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = AppState.history.map(h => `${h.expression} ${h.result}`).join('\n');
        navigator.clipboard.writeText(text);
        showToast('History tape copied to clipboard');
      });
    }

    this.render();
  },

  add(item) {
    AppState.history.unshift(item);
    AppState.save();
    this.render();
  },

  render() {
    if (!this.listEl) return;
    const hasItems = AppState.history.length > 0;

    if (this.emptyStateEl) this.emptyStateEl.style.display = hasItems ? 'none' : 'flex';
    if (this.footerEl) this.footerEl.style.display = hasItems ? 'flex' : 'none';

    // Clear dynamic cards
    const cards = this.listEl.querySelectorAll('.history-item-card');
    cards.forEach(c => c.remove());

    AppState.history.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'history-item-card';
      card.innerHTML = `
        <div class="h-expr">${item.expression}</div>
        <div class="h-res">${item.result}</div>
        ${item.subResult ? `<div class="h-sub">${item.subResult}</div>` : ''}
      `;

      card.addEventListener('click', () => {
        SoundEngine.playClick();
        // Recall value AND expression back into current active calculator
        if (AppState.currentMode === 'feet-inches') {
          AppState.arch.expression = item.expression || '';
          AppState.arch.totalInches = MathEngine.parseDimension(item.result);
          FeetInchesCalc.updateArchitectDisplay();
        } else {
          AppState.std.expression = item.expression || '';
          AppState.std.currentVal = item.result.replace(/[^0-9.-]/g, '') || '0';
          AppState.std.previousVal = null;
          AppState.std.operator = null;
          AppState.std.shouldResetDisplay = true;
          StandardCalc.updateDisplay();
        }
        showToast(`Loaded ${item.result}`);
      });

      this.listEl.appendChild(card);
    });
  }
};

const MemoryManager = {
  init() {
    this.listEl = document.getElementById('memoryList');
    this.emptyStateEl = document.getElementById('memoryEmptyState');
    this.footerEl = document.getElementById('memoryFooter');

    document.getElementById('btnMPlus')?.addEventListener('click', () => this.addCurrent(1));
    document.getElementById('btnMMinus')?.addEventListener('click', () => this.addCurrent(-1));
    document.getElementById('btnMS')?.addEventListener('click', () => this.storeCurrent());
    document.getElementById('btnMR')?.addEventListener('click', () => this.recall());
    document.getElementById('btnMC')?.addEventListener('click', () => this.clear());
    document.getElementById('memoryClearAllBtn')?.addEventListener('click', () => this.clear());

    this.render();
  },

  getCurrentValue() {
    if (AppState.currentMode === 'feet-inches') {
      return AppState.arch.totalInches;
    }
    return parseFloat(AppState.std.currentVal) || 0;
  },

  storeCurrent() {
    SoundEngine.playClick();
    const val = this.getCurrentValue();
    AppState.memory.unshift(val);
    AppState.save();
    StandardCalc.updateMemoryButtons();
    this.render();
    showToast(`Stored ${val} in Memory`);
  },

  addCurrent(multiplier) {
    SoundEngine.playClick();
    const val = this.getCurrentValue() * multiplier;
    if (AppState.memory.length > 0) {
      AppState.memory[0] += val;
    } else {
      AppState.memory.push(val);
    }
    AppState.save();
    StandardCalc.updateMemoryButtons();
    this.render();
  },

  recall() {
    SoundEngine.playClick();
    if (AppState.memory.length === 0) return;
    const val = AppState.memory[0];
    if (AppState.currentMode === 'feet-inches') {
      AppState.arch.expression = 'MR =';
      AppState.arch.totalInches = val;
      FeetInchesCalc.updateArchitectDisplay();
    } else {
      AppState.std.expression = 'MR =';
      AppState.std.currentVal = String(val);
      AppState.std.previousVal = null;
      AppState.std.operator = null;
      AppState.std.shouldResetDisplay = true;
      StandardCalc.updateDisplay();
    }
    showToast(`Recalled ${val} from Memory`);
  },

  clear() {
    SoundEngine.playClick();
    AppState.memory = [];
    AppState.save();
    StandardCalc.updateMemoryButtons();
    this.render();
    showToast('Memory cleared');
  },

  render() {
    if (!this.listEl) return;
    const hasItems = AppState.memory.length > 0;
    if (this.emptyStateEl) this.emptyStateEl.style.display = hasItems ? 'none' : 'flex';
    if (this.footerEl) this.footerEl.style.display = hasItems ? 'flex' : 'none';

    const cards = this.listEl.querySelectorAll('.history-item-card');
    cards.forEach(c => c.remove());

    AppState.memory.forEach((val, idx) => {
      const card = document.createElement('div');
      card.className = 'history-item-card';
      card.innerHTML = `<div class="h-expr">Memory [${idx + 1}]</div><div class="h-res">${val}</div>`;
      card.addEventListener('click', () => {
        SoundEngine.playClick();
        if (AppState.currentMode === 'feet-inches') {
          AppState.arch.expression = 'MR =';
          AppState.arch.totalInches = val;
          FeetInchesCalc.updateArchitectDisplay();
        } else {
          AppState.std.expression = 'MR =';
          AppState.std.currentVal = String(val);
          AppState.std.previousVal = null;
          AppState.std.operator = null;
          AppState.std.shouldResetDisplay = true;
          StandardCalc.updateDisplay();
        }
        showToast(`Loaded ${val} from Memory`);
      });
      this.listEl.appendChild(card);
    });
  }
};

// ==========================================================================
// 13.5 INCH FRACTION & DECIMAL EQUIVALENTS (MACHINIST 64THS REFERENCE)
// ==========================================================================
const FractionChart = {
  data: [],
  activeFilter: 'all',

  init() {
    this.generateData();
    this.render();
    this.bindEvents();
  },

  generateData() {
    this.data = [];
    for (let i = 1; i <= 64; i++) {
      const g = MathEngine.gcd(i, 64);
      const num = i / g;
      const den = 64 / g;
      const val = i / 64.0;
      const mm = (val * 25.4).toFixed(3);

      let decStr;
      if (i === 64) decStr = '1';
      else if (i === 32) decStr = '.50';
      else if (i === 16) decStr = '.25';
      else if (i === 48) decStr = '.75';
      else {
        const s = val.toFixed(6).replace(/0+$/, '');
        decStr = s.startsWith('0.') ? s.substring(1) : s;
      }

      const fracStr = (i === 64) ? '1' : `${num}/${den}`;
      const unreducedFrac = `${i}/64`;

      this.data.push({
        step: i,
        num,
        den,
        val,
        fracStr,
        unreducedFrac,
        decStr,
        mm
      });
    }
  },

  render() {
    const container = document.getElementById('fractionChartContainer');
    if (!container) return;

    // 4 columns of 16 rows each
    let html = '';
    for (let c = 0; c < 4; c++) {
      html += `<div class="frac-column" data-col="${c + 1}">`;
      for (let r = 0; r < 16; r++) {
        const idx = c * 16 + r;
        const item = this.data[idx];
        const isWhole = (item.den === 1);

        html += `
          <div class="fraction-row" data-step="${item.step}" data-den="${item.den}" data-frac="${item.fracStr}" data-dec="${item.decStr}" title="${item.fracStr}″ = ${item.decStr}">
            <span class="frac-indent"></span>
            ${isWhole 
              ? `<span class="frac-whole">1</span>` 
              : `<span class="frac-box"><span class="frac-n">${item.num}</span><span class="frac-d">${item.den}</span></span>`
            }
            <span class="frac-rule"></span>
            <span class="frac-dec">${item.decStr}</span>
          </div>
        `;
      }
      html += `</div>`;
    }

    container.innerHTML = html;
  },

  bindEvents() {
    const input = document.getElementById('fractionSearchInput');
    const clearBtn = document.getElementById('fractionSearchClearBtn');
    const container = document.getElementById('fractionChartContainer');

    if (input) {
      input.addEventListener('input', () => {
        this.search(input.value);
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          input.value = '';
          this.search('');
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (input) {
          input.value = '';
          input.focus();
        }
        this.search('');
      });
    }

    if (container) {
      container.addEventListener('click', (e) => {
        const row = e.target.closest('.fraction-row');
        if (!row) return;

        const step = parseInt(row.dataset.step, 10);
        const item = this.data[step - 1];
        if (!item) return;

        if (input) input.value = item.fracStr;
        this.highlightRow(row, item);
      });
    }

    // Filter pills
    document.querySelectorAll('.frac-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.frac-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.filterByDenominator(pill.dataset.filter);
      });
    });
  },

  search(query) {
    const raw = (query || '').trim();
    if (!raw) {
      this.clearHighlight();
      return;
    }

    // Normalize: remove quotes, spaces, in/inch
    let clean = raw.replace(/["″']/g, '').replace(/\s*(?:in|inches|inch)\b/i, '').trim();

    // Check if input is a decimal: e.g. .375 or 0.375
    let decNum = NaN;
    if (clean.startsWith('.')) {
      decNum = parseFloat('0' + clean);
    } else if (!isNaN(parseFloat(clean)) && !clean.includes('/')) {
      decNum = parseFloat(clean);
    }

    let matchItem = null;

    if (!isNaN(decNum)) {
      // Find closest or exact match in 64ths
      let minDiff = 1e9;
      for (const it of this.data) {
        const diff = Math.abs(it.val - decNum);
        if (diff < minDiff) {
          minDiff = diff;
          matchItem = it;
        }
      }
      // Only match if within 0.008 of one of the 64ths
      if (minDiff > 0.008) {
        matchItem = null;
      }
    } else if (clean.includes('/')) {
      // Fraction like 3/8 or 24/64
      const parts = clean.split('/');
      const num = parseInt(parts[0], 10);
      const den = parseInt(parts[1], 10);
      if (!isNaN(num) && !isNaN(den) && den > 0) {
        const red = MathEngine.reduceFraction(num, den);
        const fracStr = (red.num === red.den && red.num === 1) ? '1' : `${red.num}/${red.den}`;
        matchItem = this.data.find(it => it.fracStr === fracStr || (it.num === red.num && it.den === red.den));
      }
    } else if (clean === '1') {
      matchItem = this.data[63];
    }

    if (matchItem) {
      const container = document.getElementById('fractionChartContainer');
      const targetRow = container?.querySelector(`.fraction-row[data-step="${matchItem.step}"]`);
      if (targetRow) {
        this.highlightRow(targetRow, matchItem);
      }
    } else {
      this.clearHighlight();
    }
  },

  highlightRow(row, item) {
    const container = document.getElementById('fractionChartContainer');
    container?.querySelectorAll('.fraction-row').forEach(r => {
      r.classList.remove('highlighted');
    });

    row.classList.add('highlighted');
    row.classList.remove('dimmed');
  },

  clearHighlight() {
    const container = document.getElementById('fractionChartContainer');
    container?.querySelectorAll('.fraction-row').forEach(r => {
      r.classList.remove('highlighted');
    });
    // Re-apply denominator filter if active
    if (this.activeFilter && this.activeFilter !== 'all') {
      this.filterByDenominator(this.activeFilter);
    }
  },

  filterByDenominator(filter) {
    this.activeFilter = filter;
    const container = document.getElementById('fractionChartContainer');
    if (!container) return;

    const rows = container.querySelectorAll('.fraction-row');
    if (filter === 'all') {
      rows.forEach(r => r.classList.remove('dimmed'));
      return;
    }

    const targetDen = parseInt(filter, 10);
    rows.forEach(r => {
      const rowDen = parseInt(r.dataset.den, 10);
      if (rowDen <= targetDen || r.classList.contains('highlighted')) {
        r.classList.remove('dimmed');
      } else {
        r.classList.add('dimmed');
      }
    });
  }
};

// ==========================================================================
// 13.8 CALCULATOR MODE SWITCHER (STANDARD, SCIENTIFIC, ARCHITECTURAL)
// ==========================================================================
const CalculatorModeSwitcher = {
  currentSubMode: 'standard', // 'standard', 'scientific', 'architectural'

  init() {
    const btn = document.getElementById('headerSciToggleBtn');
    const dropdown = document.getElementById('headerModeDropdown');

    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDropdown();
      });
    }

    if (dropdown) {
      dropdown.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = e.target.closest('.mode-dropdown-item');
        if (!item) return;
        const mode = item.dataset.calcMode;
        if (mode) {
          this.setSubMode(mode);
          this.closeDropdown();
        }
      });
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#headerCalcSwitcher')) {
        this.closeDropdown();
      }
    });

    this.updateUI();
  },

  toggleDropdown() {
    const dropdown = document.getElementById('headerModeDropdown');
    const btn = document.getElementById('headerSciToggleBtn');
    if (!dropdown || !btn) return;

    const isOpen = dropdown.style.display === 'flex';
    if (isOpen) {
      this.closeDropdown();
    } else {
      dropdown.style.display = 'flex';
      btn.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  },

  closeDropdown() {
    const dropdown = document.getElementById('headerModeDropdown');
    const btn = document.getElementById('headerSciToggleBtn');
    if (dropdown) dropdown.style.display = 'none';
    if (btn) {
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  },

  cycleNext() {
    const modes = ['standard', 'scientific', 'architectural'];
    const idx = modes.indexOf(this.currentSubMode);
    const nextIdx = (idx + 1) % modes.length;
    this.setSubMode(modes[nextIdx]);
  },

  setSubMode(mode) {
    this.currentSubMode = mode;
    AppState.lastSubMode = mode;
    try {
      localStorage.setItem('wincalc_calc_submode', mode);
    } catch (e) {}
    SoundEngine.playClick();

    if (mode === 'standard') {
      StandardCalc.setScientific(false);
      switchMode('standard');
      showToast('Standard Calculator');
    } else if (mode === 'scientific') {
      StandardCalc.setScientific(true);
      switchMode('standard');
      showToast('Scientific Calculator');
    } else if (mode === 'architectural') {
      switchMode('feet-inches');
      showToast('Architectural (Feet & Inches) Calculator');
    }

    this.currentSubMode = mode;
    this.updateUI();
  },

  updateUI() {
    const btn = document.getElementById('headerSciToggleBtn');
    const dropdown = document.getElementById('headerModeDropdown');
    const titleEl = document.getElementById('currentModeTitle');

    if (titleEl && (AppState.currentMode === 'standard' || AppState.currentMode === 'feet-inches')) {
      titleEl.textContent = 'Calculator';
    }

    const info = {
      'standard': { text: 'Standard' },
      'scientific': { text: 'Scientific' },
      'architectural': { text: 'Architectural' }
    }[this.currentSubMode] || { text: 'Standard' };

    if (btn) {
      const textSpan = btn.querySelector('.toggle-text');
      if (textSpan) textSpan.textContent = info.text;
    }

    if (dropdown) {
      dropdown.querySelectorAll('.mode-dropdown-item').forEach(item => {
        const isActive = item.dataset.calcMode === this.currentSubMode;
        item.classList.toggle('active', isActive);
        const checkSpan = item.querySelector('.mode-check');
        if (checkSpan) checkSpan.textContent = isActive ? '✓' : '';
      });
    }

    // Synchronize drawer selection
    const drawerTarget = (this.currentSubMode === 'architectural') ? 'feet-inches' : 'standard';
    document.querySelectorAll('.drawer-item').forEach(item => {
      item.classList.toggle('active', item.dataset.mode === drawerTarget);
    });
  }
};

// ==========================================================================
// 13B. OBJECT COUNTER CONTROLLER (CountThings from Photos Takeoff Tool)
// ==========================================================================
const ObjectCounter = {
  currentImage: null,
  imageWidth: 0,
  imageHeight: 0,
  tags: [], // Array of { x, y, id, color }
  activeMode: 'add', // 'add' or 'delete'
  tagColor: '#ef4444',
  tagSize: 'auto', // 'auto', 'small', 'medium', 'large'
  showNumbers: true,
  objectRadius: 19, // ~38px default diameter
  isInitialized: false,
  isDraggingTag: false,
  draggedTagIndex: -1,
  dragTagMoved: false,
  dragStartPos: null,
  zoomScale: 1.0,
  panX: 0,
  panY: 0,
  isPanning: false,
  panStart: { x: 0, y: 0 },
  panMoved: false,

  init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    this.canvas = document.getElementById('counterDisplayCanvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.emptyState = document.getElementById('counterEmptyState');
    this.totalDisplay = document.getElementById('counterTotalDisplay');
    this.statusMsg = document.getElementById('counterStatusMsg');
    this.fileInput = document.getElementById('counterImageInput');

    // File Upload Handlers
    this.fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) this.loadFile(file);
    });

    // Drag & Drop Handlers on Drop Zone + Click to Upload when empty
    const dropZone = document.getElementById('counterDropZone');
    if (dropZone) {
      dropZone.addEventListener('click', (e) => {
        // If clicking anywhere in drop zone when no image is loaded, open file picker
        if (!this.currentImage) {
          this.fileInput?.click();
        }
      });
      dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
      });
      dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
      });
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
          this.loadFile(file);
        }
      });
    }

    // Remove Photo Button
    document.getElementById('counterRemovePhotoBtn')?.addEventListener('click', () => {
      this.removePhoto();
    });

    // Mode Buttons (Add / Remove)
    document.getElementById('counterAddModeBtn')?.addEventListener('click', () => {
      this.setMode('add');
    });

    document.getElementById('counterDelModeBtn')?.addEventListener('click', () => {
      this.setMode('delete');
    });

    // Clear Button
    document.getElementById('counterClearBtn')?.addEventListener('click', () => {
      this.tags = [];
      this.updateUI();
      showToast('Cleared all tags');
    });

    // Object Diameter: Slider & Dropdown Synchronized
    const objSizeSlider = document.getElementById('counterObjSize');
    const objSizeVal = document.getElementById('counterObjSizeVal');
    const objSizeSelect = document.getElementById('counterObjSizeSelect');

    const updateDiameter = (diameter) => {
      this.objectRadius = Math.round(diameter / 2);
      if (objSizeSlider) objSizeSlider.value = diameter;
      if (objSizeVal) objSizeVal.textContent = `${diameter}px`;
      if (objSizeSelect) objSizeSelect.value = String(diameter);
      this.render();
    };

    objSizeSlider?.addEventListener('input', (e) => {
      const diameter = parseInt(e.target.value, 10);
      updateDiameter(diameter);
    });

    objSizeSelect?.addEventListener('change', (e) => {
      const diameter = parseInt(e.target.value, 10);
      updateDiameter(diameter);
    });

    // Tag Color: Palette Dots & Dropdown Synchronized
    const colorSelect = document.getElementById('counterColorSelect');
    const setColor = (hex) => {
      this.tagColor = hex;
      document.querySelectorAll('.color-dot').forEach(d => {
        d.classList.toggle('active', (d.dataset.color || '').toLowerCase() === hex.toLowerCase());
      });
      if (colorSelect) colorSelect.value = hex;
      this.render();
    };

    document.querySelectorAll('.color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        setColor(dot.dataset.color || '#ef4444');
      });
    });

    colorSelect?.addEventListener('change', (e) => {
      setColor(e.target.value);
    });

    // Zoom Controls: Buttons & Wheel Zoom
    document.getElementById('counterZoomInBtn')?.addEventListener('click', () => {
      this.setZoom(this.zoomScale * 1.25);
    });
    document.getElementById('counterZoomOutBtn')?.addEventListener('click', () => {
      this.setZoom(this.zoomScale * 0.8);
    });
    document.getElementById('counterZoomResetBtn')?.addEventListener('click', () => {
      this.resetZoom();
    });

    const dropZoneEl = document.getElementById('counterDropZone');
    dropZoneEl?.addEventListener('wheel', (e) => {
      if (!this.currentImage) return;
      e.preventDefault();
      const rect = dropZoneEl.getBoundingClientRect();
      const focusX = e.clientX - rect.left - rect.width / 2;
      const focusY = e.clientY - rect.top - rect.height / 2;
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      this.setZoom(this.zoomScale * factor, focusX, focusY);
    }, { passive: false });

    // Show Numbers Checkbox
    document.getElementById('counterShowNumbers')?.addEventListener('change', (e) => {
      this.showNumbers = e.target.checked;
      this.render();
    });

    // Canvas Interactive Events: Tag placement, drag-to-reposition, and removal
    if (this.canvas) {
      this.canvas.addEventListener('mousedown', (e) => {
        if (!this.currentImage) return;
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const nearTagIdx = this.findTagNear(x, y);

        if (this.activeMode === 'delete') {
          if (nearTagIdx !== -1) {
            this.removeTag(nearTagIdx);
          }
          return;
        }

        // In Add / Edit Mode: If clicked on an already added tag, start dragging it to reposition!
        if (nearTagIdx !== -1) {
          this.isDraggingTag = true;
          this.draggedTagIndex = nearTagIdx;
          this.dragTagMoved = false;
          this.dragStartPos = { x, y };
          this.canvas.style.cursor = 'grabbing';
          this.render();
          return;
        }

        // When zoomed in, dragging empty space pans the image
        if (this.zoomScale > 1.01 && (e.button === 0 || e.button === 1)) {
          this.isPanning = true;
          this.panMoved = false;
          this.panStart = { x: e.clientX - this.panX, y: e.clientY - this.panY };
          this.canvas.style.cursor = 'grabbing';
          return;
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.canvas || !this.currentImage) return;
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = Math.max(0, Math.min(this.canvas.width, (e.clientX - rect.left) * scaleX));
        const y = Math.max(0, Math.min(this.canvas.height, (e.clientY - rect.top) * scaleY));

        if (this.isPanning) {
          const newPanX = e.clientX - this.panStart.x;
          const newPanY = e.clientY - this.panStart.y;
          if (Math.abs(newPanX - this.panX) > 2 || Math.abs(newPanY - this.panY) > 2) {
            this.panMoved = true;
          }
          this.panX = newPanX;
          this.panY = newPanY;
          this.updateCanvasTransform();
          return;
        }

        if (this.isDraggingTag && this.draggedTagIndex >= 0 && this.draggedTagIndex < this.tags.length) {
          const dx = x - this.dragStartPos.x;
          const dy = y - this.dragStartPos.y;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
            this.dragTagMoved = true;
          }
          this.tags[this.draggedTagIndex].x = Math.round(x);
          this.tags[this.draggedTagIndex].y = Math.round(y);
          this.canvas.style.cursor = 'grabbing';
          this.render();
          return;
        }

        // Hover cursor over tags
        const isInside = e.clientX >= rect.left && e.clientX <= rect.right &&
                         e.clientY >= rect.top && e.clientY <= rect.bottom;
        if (isInside) {
          if (this.activeMode === 'delete') {
            this.canvas.style.cursor = 'not-allowed';
          } else {
            const near = this.findTagNear(x, y);
            this.canvas.style.cursor = near !== -1 ? 'grab' : 'crosshair';
          }
        }
      });

      window.addEventListener('mouseup', () => {
        if (this.isPanning) {
          this.isPanning = false;
          if (this.canvas) {
            this.canvas.style.cursor = this.zoomScale > 1.01 ? 'grab' : 'crosshair';
          }
        }
        if (this.isDraggingTag) {
          const moved = this.dragTagMoved;
          this.isDraggingTag = false;
          this.draggedTagIndex = -1;
          this.dragStartPos = null;
          if (this.canvas) {
            this.canvas.style.cursor = 'crosshair';
          }
          this.render();
          if (moved) {
            showToast('Tag position updated');
          }
        }
      });

      this.canvas.addEventListener('click', (e) => {
        if (!this.currentImage) return;
        if (this.panMoved) {
          this.panMoved = false;
          return;
        }
        if (this.dragTagMoved) {
          this.dragTagMoved = false;
          return;
        }

        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const nearIdx = this.findTagNear(x, y);

        if (this.activeMode === 'delete') {
          if (nearIdx !== -1) {
            this.removeTag(nearIdx);
          }
        } else if (this.activeMode === 'add') {
          // If click is on empty space, add a new tag
          if (nearIdx === -1) {
            this.addTag(x, y);
          }
        }
      });

      // Right-click always deletes tag near click
      this.canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (!this.currentImage) return;
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        this.removeTagAt(x, y);
      });
    }

    // Export image
    document.getElementById('counterExportImageBtn')?.addEventListener('click', () => {
      this.exportImage();
    });
  },

  setZoom(scale, focusX, focusY) {
    if (!this.currentImage) return;
    const oldScale = this.zoomScale;
    const newScale = Math.max(0.5, Math.min(6.0, scale));
    if (Math.abs(newScale - oldScale) < 0.001) return;

    if (focusX !== undefined && focusY !== undefined) {
      const ratio = newScale / oldScale;
      this.panX = focusX - (focusX - this.panX) * ratio;
      this.panY = focusY - (focusY - this.panY) * ratio;
    }

    this.zoomScale = newScale;
    if (this.zoomScale <= 1.01) {
      this.zoomScale = 1.0;
      this.panX = 0;
      this.panY = 0;
    }
    this.updateCanvasTransform();
  },

  updateCanvasTransform() {
    if (!this.canvas) return;
    if (this.zoomScale === 1.0 && this.panX === 0 && this.panY === 0) {
      this.canvas.style.transform = 'none';
    } else {
      this.canvas.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoomScale})`;
    }
    const zoomText = document.getElementById('counterZoomLevel');
    if (zoomText) {
      zoomText.textContent = `${Math.round(this.zoomScale * 100)}%`;
    }
  },

  resetZoom() {
    this.zoomScale = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.updateCanvasTransform();
  },

  removePhoto() {
    this.currentImage = null;
    this.imageWidth = 0;
    this.imageHeight = 0;
    this.tags = [];
    this.resetZoom();
    document.getElementById('counterZoomControls')?.style.setProperty('display', 'none');
    if (this.fileInput) this.fileInput.value = '';
    if (this.canvas) {
      this.canvas.style.display = 'none';
      if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (this.emptyState) this.emptyState.style.display = 'flex';
    document.getElementById('counterDropZone')?.classList.remove('has-image');
    this.render();
    this.updateUI();
    if (this.statusMsg) {
      this.statusMsg.textContent = 'Ready. Click on the drop zone or drag & drop a photo to start.';
    }
    showToast('Photo removed');
  },

  setMode(mode) {
    this.activeMode = mode;
    document.getElementById('counterAddModeBtn')?.classList.toggle('active', mode === 'add');
    document.getElementById('counterDelModeBtn')?.classList.toggle('active', mode === 'delete');

    if (this.canvas) {
      if (mode === 'delete') {
        this.canvas.style.cursor = 'not-allowed';
        if (this.statusMsg) this.statusMsg.textContent = 'Remove Tag Mode: Click on any tag to remove it.';
      } else {
        this.canvas.style.cursor = 'crosshair';
        if (this.statusMsg) this.statusMsg.textContent = 'Add Tag Mode: Click to add tag with selected color, or drag existing tags to reposition.';
      }
    }
  },
  loadFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        this.currentImage = img;
        this.imageWidth = img.naturalWidth || img.width;
        this.imageHeight = img.naturalHeight || img.height;
        this.tags = [];
        if (this.emptyState) this.emptyState.style.display = 'none';
        if (this.canvas) this.canvas.style.display = 'block';
        document.getElementById('counterDropZone')?.classList.add('has-image');
        this.resetZoom();
        document.getElementById('counterZoomControls')?.style.setProperty('display', 'flex');

        // Auto-estimate default object diameter based on image resolution
        const autoRadius = Math.max(12, Math.min(50, Math.round(Math.min(this.imageWidth, this.imageHeight) / 30)));
        this.objectRadius = autoRadius;
        const slider = document.getElementById('counterObjSize');
        if (slider) slider.value = autoRadius * 2;
        const sliderVal = document.getElementById('counterObjSizeVal');
        if (sliderVal) sliderVal.textContent = `${autoRadius * 2}px`;

        if (this.statusMsg) {
          this.statusMsg.textContent = `Loaded image (${this.imageWidth}×${this.imageHeight}px). Click to add tags, or drag existing tags to reposition.`;
        }
        this.updateUI();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  },

  loadSample(sampleType) {
    const sample = this.generateSampleImage(sampleType);
    this.currentImage = sample.img;
    this.imageWidth = sample.width;
    this.imageHeight = sample.height;
    this.tags = [];
    if (this.emptyState) this.emptyState.style.display = 'none';
    this.preset = sample.preset;
    const presetSelect = document.getElementById('counterPresetSelect');
    if (presetSelect) presetSelect.value = sample.preset;
    if (this.statusMsg) this.statusMsg.textContent = `Loaded sample: ${sample.title} (${sample.expectedCount} items). Running model...`;
    this.render();
    setTimeout(() => {
      this.runAutoCount(sample.knownCenters);
    }, 150);
  },

  generateSampleImage(sampleType) {
    const w = 900;
    const h = 540;
    const offCanvas = document.createElement('canvas');
    offCanvas.width = w;
    offCanvas.height = h;
    const ctx = offCanvas.getContext('2d');

    let title = 'Timber Logs on Truck';
    let preset = 'circles';
    let knownCenters = [];

    if (sampleType === 'timber-logs') {
      title = 'Timber Logs on Truck';
      preset = 'circles';

      // Background forest / sky
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#334155');
      bgGrad.addColorStop(0.35, '#1e293b');
      bgGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Background tree trunks
      ctx.fillStyle = '#1e293b';
      for (let t = 20; t < w; t += 70) {
        ctx.fillRect(t, 0, 16, 240);
      }

      // Logging tractor bed & chassis
      ctx.fillStyle = '#0b0f19';
      // Big rugged tires
      ctx.beginPath();
      ctx.arc(170, 440, 75, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(730, 440, 75, 0, Math.PI * 2);
      ctx.fill();

      // Tire treads
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 6;
      for (let a = 0; a < Math.PI * 2; a += 0.4) {
        ctx.beginPath();
        ctx.moveTo(170 + Math.cos(a) * 60, 440 + Math.sin(a) * 60);
        ctx.lineTo(170 + Math.cos(a) * 75, 440 + Math.sin(a) * 75);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(730 + Math.cos(a) * 60, 440 + Math.sin(a) * 60);
        ctx.lineTo(730 + Math.cos(a) * 75, 440 + Math.sin(a) * 75);
        ctx.stroke();
      }

      // Tractor metal frame
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(150, 360, 600, 45);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.strokeRect(150, 360, 600, 45);

      // Rear bumper & lights
      ctx.fillStyle = '#374151';
      ctx.fillRect(200, 400, 500, 25);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(220, 405, 30, 15);
      ctx.fillRect(650, 405, 30, 15);

      // Heavy steel cargo posts
      ctx.fillStyle = '#111827';
      ctx.fillRect(190, 65, 24, 310);
      ctx.fillRect(686, 65, 24, 310);
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 2;
      ctx.strokeRect(190, 65, 24, 310);
      ctx.strokeRect(686, 65, 24, 310);

      const r = 24;
      this.objectRadius = r;
      const slider = document.getElementById('counterObjSize');
      if (slider) slider.value = r * 2;
      const sliderVal = document.getElementById('counterObjSizeVal');
      if (sliderVal) sliderVal.textContent = `${r * 2}px`;

      // 48 Timber logs stacked inside the cargo bed
      const startX = 242;
      const startY = 92;
      const rows = 6;
      const cols = 8;

      for (let row = 0; row < rows; row++) {
        const offset = (row % 2 === 1) ? r * 1.05 : 0;
        const count = (row % 2 === 1) ? cols - 1 : cols;
        for (let col = 0; col < count; col++) {
          const px = Math.round(startX + col * (r * 2.1) + offset);
          const py = Math.round(startY + row * (r * 1.82));
          knownCenters.push({ x: px, y: py });

          // Outer bark ring
          ctx.fillStyle = '#451a03';
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();

          // Cut wood end grain with concentric growth rings
          const woodGrad = ctx.createRadialGradient(px - 4, py - 4, 2, px, py, r - 3);
          woodGrad.addColorStop(0, '#fef3c7');
          woodGrad.addColorStop(0.3, '#fde68a');
          woodGrad.addColorStop(0.7, '#d97706');
          woodGrad.addColorStop(1, '#92400e');
          ctx.fillStyle = woodGrad;
          ctx.beginPath();
          ctx.arc(px, py, r - 3, 0, Math.PI * 2);
          ctx.fill();

          // Growth rings
          ctx.strokeStyle = 'rgba(120, 53, 15, 0.45)';
          ctx.lineWidth = 1;
          for (let gr = 5; gr < r - 4; gr += 4.5) {
            ctx.beginPath();
            ctx.arc(px, py, gr, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Dark bark border
          ctx.strokeStyle = '#271003';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Initial counting area isolating the cargo bed
      this.countingArea = {
        x: 195,
        y: 60,
        width: 510,
        height: 310
      };
      this.updateAreaUI();

    } else if (sampleType === 'copper-pipes') {
      title = 'Copper Pipes Bundle';
      preset = 'circles';
      this.countingArea = null;
      this.updateAreaUI();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      const r = 26;
      this.objectRadius = r;
      const slider = document.getElementById('counterObjSize');
      if (slider) slider.value = r * 2;
      const sliderVal = document.getElementById('counterObjSizeVal');
      if (sliderVal) sliderVal.textContent = `${r * 2}px`;

      const rows = 7;
      const cols = 8;
      const startX = 145;
      const startY = 82;

      for (let row = 0; row < rows; row++) {
        const offset = (row % 2 === 1) ? r * 1.05 : 0;
        const count = (row % 2 === 1) ? cols - 1 : cols;
        for (let col = 0; col < count; col++) {
          const px = Math.round(startX + col * (r * 2.1) + offset);
          const py = Math.round(startY + row * (r * 1.82));
          knownCenters.push({ x: px, y: py });

          // Copper outer rim with metallic radial gradient
          const grad = ctx.createRadialGradient(px - r * 0.35, py - r * 0.35, 2, px, py, r);
          grad.addColorStop(0, '#fef3c7');
          grad.addColorStop(0.25, '#f59e0b');
          grad.addColorStop(0.65, '#b45309');
          grad.addColorStop(1, '#78350f');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Dark hollow pipe interior
          const innerR = r * 0.70;
          const innerGrad = ctx.createRadialGradient(px + 2, py + 2, 1, px, py, innerR);
          innerGrad.addColorStop(0, '#090d16');
          innerGrad.addColorStop(0.85, '#1e293b');
          innerGrad.addColorStop(1, '#334155');
          ctx.fillStyle = innerGrad;
          ctx.beginPath();
          ctx.arc(px, py, innerR, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

    } else if (sampleType === 'rebar') {
      title = 'Rebar Bundle';
      preset = 'circles';
      this.countingArea = null;
      this.updateAreaUI();
      ctx.fillStyle = '#1e242b';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }

      const cx = w / 2;
      const cy = h / 2;
      const r = 24;
      this.objectRadius = r;
      const slider = document.getElementById('counterObjSize');
      if (slider) slider.value = r * 2;
      const sliderVal = document.getElementById('counterObjSizeVal');
      if (sliderVal) sliderVal.textContent = `${r * 2}px`;

      const rings = 3;

      knownCenters.push({ x: cx, y: cy });
      for (let ring = 1; ring <= rings; ring++) {
        const count = ring * 6;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + (ring * 0.1);
          const dist = ring * (r * 2.1) + (Math.sin(i * 3) * 2);
          const px = cx + Math.cos(angle) * dist;
          const py = cy + Math.sin(angle) * dist;
          knownCenters.push({ x: Math.round(px), y: Math.round(py) });
        }
      }

      knownCenters.forEach((pt) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(pt.x + 1.5, pt.y + 1.5, r, 0, Math.PI * 2);
        ctx.fill();

        const grad = ctx.createRadialGradient(pt.x - 6, pt.y - 6, 2, pt.x, pt.y, r);
        grad.addColorStop(0, '#cbd5e1');
        grad.addColorStop(0.5, '#64748b');
        grad.addColorStop(1, '#334155');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r - 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pt.x - r * 0.5, pt.y);
        ctx.lineTo(pt.x + r * 0.5, pt.y);
        ctx.stroke();
      });

    } else if (sampleType === 'pipes') {
      title = 'PVC Conduit Pipes';
      preset = 'circles';
      this.countingArea = null;
      this.updateAreaUI();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      const rows = 4;
      const cols = 6;
      const pipeR = 28;
      this.objectRadius = pipeR;
      const slider = document.getElementById('counterObjSize');
      if (slider) slider.value = pipeR * 2;
      const sliderVal = document.getElementById('counterObjSizeVal');
      if (sliderVal) sliderVal.textContent = `${pipeR * 2}px`;

      const startX = 140;
      const startY = 110;

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2 === 1) ? pipeR : 0;
        for (let c = 0; c < cols; c++) {
          const px = startX + c * (pipeR * 2.2) + offset;
          const py = startY + r * (pipeR * 1.9);
          knownCenters.push({ x: Math.round(px), y: Math.round(py) });

          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.arc(px, py, pipeR, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#090d16';
          ctx.beginPath();
          ctx.arc(px, py, pipeR - 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

    } else if (sampleType === 'studs') {
      title = 'Lumber Framing Studs';
      preset = 'contrast';
      this.countingArea = null;
      this.updateAreaUI();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#334155';
      ctx.fillRect(40, 40, w - 80, 24);
      ctx.fillRect(40, h - 64, w - 80, 24);

      const studCount = 18;
      const spacing = (w - 120) / (studCount - 1);
      this.objectRadius = 20;

      for (let i = 0; i < studCount; i++) {
        const sx = 60 + i * spacing;
        const sy = h / 2;
        knownCenters.push({ x: Math.round(sx + 9), y: Math.round(sy) });

        const grad = ctx.createLinearGradient(sx, 0, sx + 18, 0);
        grad.addColorStop(0, '#d97706');
        grad.addColorStop(0.5, '#fde68a');
        grad.addColorStop(1, '#b45309');
        ctx.fillStyle = grad;
        ctx.fillRect(sx, 64, 18, h - 128);

        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, 64, 18, h - 128);
      }

    } else { // bolts
      title = 'Structural Steel Bolts';
      preset = 'circles';
      this.countingArea = null;
      this.updateAreaUI();
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, w, h);

      const cols = 6;
      const rows = 5;
      const boltR = 18;
      this.objectRadius = boltR;
      const slider = document.getElementById('counterObjSize');
      if (slider) slider.value = boltR * 2;
      const sliderVal = document.getElementById('counterObjSizeVal');
      if (sliderVal) sliderVal.textContent = `${boltR * 2}px`;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = 160 + c * 115;
          const by = 85 + r * 85;
          knownCenters.push({ x: Math.round(bx), y: Math.round(by) });

          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          for (let a = 0; a < 6; a++) {
            const ang = (a / 6) * Math.PI * 2;
            const hx = bx + Math.cos(ang) * boltR;
            const hy = by + Math.sin(ang) * boltR;
            if (a === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#64748b';
          ctx.beginPath();
          ctx.arc(bx, by, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const img = new Image();
    img.src = offCanvas.toDataURL();
    return {
      img,
      width: w,
      height: h,
      title,
      preset,
      expectedCount: knownCenters.length,
      knownCenters
    };
  },

  sampleObjectAt(x, y) {
    if (!this.currentImage) return;

    // Search for radial boundary around click point
    const patchSize = 160;
    const half = patchSize / 2;
    const offCanvas = document.createElement('canvas');
    offCanvas.width = patchSize;
    offCanvas.height = patchSize;
    const offCtx = offCanvas.getContext('2d');

    offCtx.drawImage(
      this.currentImage,
      x - half, y - half, patchSize, patchSize,
      0, 0, patchSize, patchSize
    );

    const imgData = offCtx.getImageData(0, 0, patchSize, patchSize);
    const data = imgData.data;

    const lum = new Float32Array(patchSize * patchSize);
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      lum[j] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }

    const gMag = new Float32Array(patchSize * patchSize);
    for (let py = 1; py < patchSize - 1; py++) {
      const yw = py * patchSize;
      for (let px = 1; px < patchSize - 1; px++) {
        const idx = yw + px;
        const gx = (lum[idx - patchSize + 1] + 2 * lum[idx + 1] + lum[idx + patchSize + 1]) -
                   (lum[idx - patchSize - 1] + 2 * lum[idx - 1] + lum[idx + patchSize - 1]);
        const gy = (lum[idx + patchSize - 1] + 2 * lum[idx + patchSize] + lum[idx + patchSize + 1]) -
                   (lum[idx - patchSize - 1] + 2 * lum[idx - patchSize] + lum[idx - patchSize + 1]);
        gMag[idx] = Math.sqrt(gx * gx + gy * gy);
      }
    }

    // Evaluate concentric radius scores from r=8 to r=65
    const scores = [];
    const K = 24;
    for (let r = 8; r <= 65; r++) {
      let ringGradSum = 0;
      let validHits = 0;
      for (let k = 0; k < K; k++) {
        const ang = (k / K) * Math.PI * 2;
        const spx = Math.round(half + r * Math.cos(ang));
        const spy = Math.round(half + r * Math.sin(ang));
        if (spx >= 1 && spx < patchSize - 1 && spy >= 1 && spy < patchSize - 1) {
          const val = gMag[spy * patchSize + spx];
          ringGradSum += val;
          if (val > 14) validHits++;
        }
      }
      scores.push({ r, score: (ringGradSum / K) * (0.35 + 0.65 * (validHits / K)) });
    }

    let bestR = 26;
    let foundPeak = false;
    for (let i = 1; i < scores.length - 1; i++) {
      if (scores[i].score > scores[i - 1].score && scores[i].score >= scores[i + 1].score && scores[i].score > 10) {
        bestR = scores[i].r;
        foundPeak = true;
        break;
      }
    }
    if (!foundPeak) {
      let maxS = -1;
      scores.forEach(s => {
        if (s.score > maxS) {
          maxS = s.score;
          bestR = s.r;
        }
      });
    }

    this.objectRadius = bestR;
    const diameter = bestR * 2;

    const slider = document.getElementById('counterObjSize');
    if (slider) slider.value = diameter;
    const sliderVal = document.getElementById('counterObjSizeVal');
    if (sliderVal) sliderVal.textContent = `${diameter}px (Calibrated)`;

    this.setMode('add');
    this.runAutoCount();
    showToast(`🎯 Calibrated size: ${diameter}px. Found ${this.tags.length} items`);
  },

  runAutoCount(providedCenters) {
    if (!this.currentImage) return;

    if (providedCenters && providedCenters.length > 0) {
      const filtered = providedCenters.filter(pt => this.isInsideCountingArea(pt.x, pt.y));
      this.tags = filtered.map((pt, i) => ({
        x: pt.x,
        y: pt.y,
        id: i + 1
      }));
      this.updateUI();
      if (this.statusMsg) this.statusMsg.textContent = `Auto count complete: Detected ${this.tags.length} items.`;
      showToast(`Counted ${this.tags.length} items`);
      return;
    }

    const origW = this.imageWidth;
    const origH = this.imageHeight;

    // Scale to working resolution for fast analysis (max 900px)
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(origW, origH));
    const w = Math.round(origW * scale);
    const h = Math.round(origH * scale);

    const offCanvas = document.createElement('canvas');
    offCanvas.width = w;
    offCanvas.height = h;
    const offCtx = offCanvas.getContext('2d');
    offCtx.drawImage(this.currentImage, 0, 0, w, h);

    const imgData = offCtx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // 1. Grayscale luminance
    const lum = new Float32Array(w * h);
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      lum[j] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }

    // 2. Sobel Edge Gradients
    const gx = new Float32Array(w * h);
    const gy = new Float32Array(w * h);
    const mag = new Float32Array(w * h);

    let maxMag = 0;
    for (let y = 1; y < h - 1; y++) {
      const yw = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = yw + x;
        const valGx = (lum[idx - w + 1] + 2 * lum[idx + 1] + lum[idx + w + 1]) -
                      (lum[idx - w - 1] + 2 * lum[idx - 1] + lum[idx + w - 1]);
        const valGy = (lum[idx + w - 1] + 2 * lum[idx + w] + lum[idx + w + 1]) -
                      (lum[idx - w - 1] + 2 * lum[idx - w] + lum[idx - w + 1]);
        const gMag = Math.sqrt(valGx * valGx + valGy * valGy);
        gx[idx] = valGx;
        gy[idx] = valGy;
        mag[idx] = gMag;
        if (gMag > maxMag) maxMag = gMag;
      }
    }

    const sens = this.sensitivity / 100;
    const edgeThresh = Math.max(12, Math.min(50, maxMag * 0.14 * (1 - sens * 0.65)));
    const targetR = Math.max(5, Math.round(this.objectRadius * scale));
    const rSpread = Math.max(1, Math.round(targetR * 0.16));
    const testRadii = [targetR - rSpread, targetR, targetR + rSpread].filter(r => r >= 4);

    const candidates = [];

    if (this.preset === 'contrast') {
      // High-contrast vertical/horizontal strips (framing studs / masonry)
      const step = Math.max(3, Math.round(targetR * 0.5));
      for (let y = step; y < h - step; y += step) {
        for (let x = step; x < w - step; x += step) {
          const idx = y * w + x;
          const g = mag[idx];
          if (g > edgeThresh * 1.5) {
            const origX = x / scale;
            const origY = y / scale;
            if (this.isInsideCountingArea(origX, origY)) {
              candidates.push({ x: origX, y: origY, score: g });
            }
          }
        }
      }
    } else {
      // Fast Radial Symmetry & Circular Hough Transform (Pipes / Rebar / Logs / Bolts)
      const acc = new Float32Array(w * h);

      for (let y = 2; y < h - 2; y++) {
        const yw = y * w;
        for (let x = 2; x < w - 2; x++) {
          const idx = yw + x;
          const g = mag[idx];
          if (g < edgeThresh) continue;

          const ux = gx[idx] / g;
          const uy = gy[idx] / g;
          const weight = Math.min(g, 75);

          for (let ri = 0; ri < testRadii.length; ri++) {
            const r = testRadii[ri];
            // Hollow pipes / dark core pipes
            const cx1 = Math.round(x - r * ux);
            const cy1 = Math.round(y - r * uy);
            if (cx1 >= 0 && cx1 < w && cy1 >= 0 && cy1 < h) {
              acc[cy1 * w + cx1] += weight;
            }

            // Solid light-center objects
            const cx2 = Math.round(x + r * ux);
            const cy2 = Math.round(y + r * uy);
            if (cx2 >= 0 && cx2 < w && cy2 >= 0 && cy2 < h) {
              acc[cy2 * w + cx2] += weight * 0.85;
            }
          }
        }
      }

      // Smooth accumulator with 3x3 box blur
      const smoothAcc = new Float32Array(w * h);
      let maxAcc = 0;
      for (let y = 1; y < h - 1; y++) {
        const yw = y * w;
        for (let x = 1; x < w - 1; x++) {
          const sum = acc[yw - w + x - 1] + acc[yw - w + x] + acc[yw - w + x + 1] +
                      acc[yw + x - 1]     + acc[yw + x]     + acc[yw + x + 1] +
                      acc[yw + w + x - 1] + acc[yw + w + x] + acc[yw + w + x + 1];
          const avg = sum / 9;
          smoothAcc[yw + x] = avg;
          if (avg > maxAcc) maxAcc = avg;
        }
      }

      if (maxAcc > 0) {
        const peakThresh = maxAcc * Math.max(0.12, 0.40 - sens * 0.28);
        for (let y = targetR; y < h - targetR; y++) {
          const yw = y * w;
          for (let x = targetR; x < w - targetR; x++) {
            const val = smoothAcc[yw + x];
            if (val < peakThresh) continue;

            if (val >= smoothAcc[yw - w + x - 1] && val >= smoothAcc[yw - w + x] && val >= smoothAcc[yw - w + x + 1] &&
                val >= smoothAcc[yw + x - 1]     && val >= smoothAcc[yw + x + 1] &&
                val >= smoothAcc[yw + w + x - 1] && val >= smoothAcc[yw + w + x] && val >= smoothAcc[yw + w + x + 1]) {

              const origX = x / scale;
              const origY = y / scale;

              // Only accept points inside the designated highlight counting area
              if (!this.isInsideCountingArea(origX, origY)) {
                continue;
              }

              // Circular boundary verification
              let edgeHits = 0;
              const K = 16;
              for (let k = 0; k < K; k++) {
                const ang = (k / K) * Math.PI * 2;
                const px = Math.round(x + targetR * Math.cos(ang));
                const py = Math.round(y + targetR * Math.sin(ang));
                if (px >= 0 && px < w && py >= 0 && py < h) {
                  if (mag[py * w + px] > edgeThresh * 0.4) {
                    edgeHits++;
                  }
                }
              }

              const ringRatio = edgeHits / K;
              if (ringRatio >= 0.18) {
                candidates.push({
                  x: origX,
                  y: origY,
                  score: val * (0.4 + 0.6 * ringRatio)
                });
              }
            }
          }
        }
      }
    }

    // Strict Non-Maximum Suppression (NMS)
    // Physical objects cannot overlap: enforce min distance = 1.70 * objectRadius
    const minDistance = this.objectRadius * 1.70;
    const minDistanceSq = minDistance * minDistance;
    candidates.sort((a, b) => b.score - a.score);

    const acceptedTags = [];
    for (const cand of candidates) {
      if (!this.isInsideCountingArea(cand.x, cand.y)) {
        continue;
      }

      const tooClose = acceptedTags.some(t => {
        const dx = t.x - cand.x;
        const dy = t.y - cand.y;
        return (dx * dx + dy * dy) < minDistanceSq;
      });

      if (!tooClose) {
        acceptedTags.push({
          x: Math.round(cand.x),
          y: Math.round(cand.y),
          id: acceptedTags.length + 1
        });
        if (acceptedTags.length >= 600) break;
      }
    }

    this.tags = acceptedTags;
    this.updateUI();
    const areaSuffix = this.countingArea ? ` (in ${this.countingArea.width}×${this.countingArea.height}px zone)` : '';
    if (this.statusMsg) {
      this.statusMsg.textContent = `Auto count complete: Detected ${this.tags.length} items${areaSuffix}. Use 🖍️ Highlight Area to redraw zone or ➕/✖ to adjust.`;
    }
    showToast(`Counted ${this.tags.length} items${areaSuffix}`);
  },

  addTag(x, y) {
    this.tags.push({
      x: Math.round(x),
      y: Math.round(y),
      id: this.tags.length + 1,
      color: this.tagColor || '#ef4444'
    });
    this.updateUI();
  },

  removeTagAt(x, y) {
    const idx = this.findTagNear(x, y);
    if (idx !== -1) {
      this.removeTag(idx);
    }
  },

  removeTag(index) {
    this.tags.splice(index, 1);
    this.tags.forEach((t, i) => { t.id = i + 1; });
    this.updateUI();
  },

  findTagNear(x, y) {
    const radius = this.getTagRadius() + 8;
    for (let i = this.tags.length - 1; i >= 0; i--) {
      const t = this.tags[i];
      const dx = t.x - x;
      const dy = t.y - y;
      if (dx * dx + dy * dy <= radius * radius) {
        return i;
      }
    }
    return -1;
  },

  getTagRadius() {
    // Proportional to object radius without restrictive capping - allows larger tag size!
    const scaled = Math.round(this.objectRadius * 0.45);
    return Math.max(7, Math.min(75, scaled));
  },

  updateUI() {
    const total = this.tags.length;
    if (this.totalDisplay) {
      this.totalDisplay.textContent = String(total);
    }

    const removeBtn = document.getElementById('counterRemovePhotoBtn');
    if (removeBtn) {
      removeBtn.disabled = !this.currentImage;
      removeBtn.style.opacity = this.currentImage ? '1' : '0.5';
      removeBtn.style.cursor = this.currentImage ? 'pointer' : 'not-allowed';
    }
    const exportBtn = document.getElementById('counterExportImageBtn');
    if (exportBtn) {
      exportBtn.disabled = !this.currentImage;
      exportBtn.style.opacity = this.currentImage ? '1' : '0.5';
      exportBtn.style.cursor = this.currentImage ? 'pointer' : 'not-allowed';
    }

    // Breakdown per tag color
    const colorCounts = {};
    this.tags.forEach(t => {
      const col = t.color || '#ef4444';
      colorCounts[col] = (colorCounts[col] || 0) + 1;
    });

    const breakdownEl = document.getElementById('counterColorBreakdown');
    if (breakdownEl) {
      const palette = [
        { color: '#ef4444', name: 'Red' },
        { color: '#10b981', name: 'Green' },
        { color: '#3b82f6', name: 'Blue' },
        { color: '#f59e0b', name: 'Amber' },
        { color: '#8b5cf6', name: 'Purple' }
      ];

      const activeColors = palette.filter(p => (colorCounts[p.color] || 0) > 0);
      if (activeColors.length === 0) {
        breakdownEl.innerHTML = '';
      } else {
        breakdownEl.innerHTML = activeColors.map(p => {
          const cnt = colorCounts[p.color] || 0;
          return `<span class="color-count-chip" title="${p.name}: ${cnt} tags">` +
            `<span class="color-count-swatch" style="background-color: ${p.color};"></span>` +
            `<span class="color-count-num">${cnt}</span>` +
          `</span>`;
        }).join('');
      }
    }

    this.render();
  },

  render() {
    if (!this.canvas || !this.ctx) return;
    const ctx = this.ctx;

    if (!this.currentImage) {
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      return;
    }

    if (this.canvas.width !== this.imageWidth || this.canvas.height !== this.imageHeight) {
      this.canvas.width = this.imageWidth;
      this.canvas.height = this.imageHeight;
    }

    ctx.drawImage(this.currentImage, 0, 0);

    // Render Numbered Tags
    const radius = this.getTagRadius();
    const fontSize = Math.max(8, Math.round(radius * 1.05));

    this.tags.forEach((tag, idx) => {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      ctx.fillStyle = tag.color || this.tagColor || '#ef4444';
      ctx.beginPath();
      ctx.arc(tag.x, tag.y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, radius * 0.15);
      ctx.stroke();

      // Highlight currently dragged tag with a glowing ring
      if (this.isDraggingTag && this.draggedTagIndex === idx) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(tag.x, tag.y, radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (this.showNumbers && radius >= 6) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(tag.id), tag.x, tag.y + 0.5);
      }
    });
  },

  sendToCalculator() {
    const count = this.tags.length;
    if (count === 0) {
      showToast('No items to send. Upload or load sample first.');
      return;
    }

    AppState.arch.totalInches = count;
    AppState.arch.expression = `${count} ITEMS`;
    AppState.arch.currentInputToken = String(count);

    switchMode('feet-inches');
    FeetInchesCalc.updateArchitectDisplay();
    showToast(`Sent ${count} items to Architectural Calculator`);
  },

  exportImage() {
    if (!this.canvas || !this.currentImage) {
      showToast('No image to export');
      return;
    }

    this.render();
    const link = document.createElement('a');
    link.download = `CountThings_Takeoff_${this.tags.length}_Items.png`;
    link.href = this.canvas.toDataURL('image/png');
    link.click();
    showToast(`Exported image with ${this.tags.length} numbered tags`);
  }
};

// ==========================================================================
// 14. UI & NAVIGATION ORCHESTRATOR
// ==========================================================================
function switchMode(modeKey) {
  AppState.currentMode = modeKey;
  try {
    localStorage.setItem('wincalc_last_mode', modeKey);
  } catch (e) {}

  // Update Drawer active highlight
  document.querySelectorAll('.drawer-item').forEach(item => {
    item.classList.toggle('active', item.dataset.mode === modeKey);
  });

  // Mode title dictionary matching user menu names
  const titles = {
    'standard': 'Standard',
    'scientific': 'Scientific',
    'feet-inches': 'Feet & Inches',
    'architect-scale': 'Scale Ruler',
    'converter': 'Unit Converter',
    'revit-formula': 'Formulas',
    'fraction-chart': 'Inch Fraction/Decimal Equivalent',
    'area-takeoff': 'Area/Material Takeoff',
    'volume-concrete': 'Volume/Concrete Takeoff',
    'roof-pitch': 'Roof Rafter & Pitch',
    'roof-stairs': 'Roof Rafter & Pitch',
    'gutter-calculator': 'Roof Gutter & Downspout',
    'stair-ramp': 'Stair & Ramp Slope',
    'object-counter': 'Count Items',
    'date-calc': 'Date Calculation',
    'settings': 'Settings'
  };

  const titleEl = document.getElementById('currentModeTitle');
  if (titleEl) {
    titleEl.textContent = titles[modeKey] || 'Calculator';
  }

  // Show the Calculator mode switcher when in Standard or Feet & Inches mode
  const headerCalcSwitcher = document.getElementById('headerCalcSwitcher');
  const isCalcMode = (modeKey === 'standard' || modeKey === 'feet-inches');
  if (headerCalcSwitcher) {
    headerCalcSwitcher.style.display = isCalcMode ? 'inline-flex' : 'none';
  }

  // Hide the History Toggle Button specifically on Gutter & Downspout Calculator
  const histToggleBtn = document.getElementById('historyToggleBtn');
  if (histToggleBtn) {
    histToggleBtn.style.display = (modeKey === 'gutter-calculator') ? 'none' : '';
  }

  if (modeKey === 'feet-inches') {
    CalculatorModeSwitcher.currentSubMode = 'architectural';
    CalculatorModeSwitcher.updateUI();
  } else if (modeKey === 'standard') {
    CalculatorModeSwitcher.currentSubMode = StandardCalc.isScientificAlongside ? 'scientific' : 'standard';
    CalculatorModeSwitcher.updateUI();
  }

  // Hide all views, activate selected
  document.querySelectorAll('.calc-view').forEach(v => v.classList.remove('active'));

  if (modeKey === 'converter') {
    const convView = document.getElementById('view-converter');
    if (convView) convView.classList.add('active');
    UnitConverter.convert();
  } else if (modeKey.startsWith('conv-')) {
    const convView = document.getElementById('view-converter');
    if (convView) convView.classList.add('active');
    const cat = modeKey.replace('conv-', '');
    UnitConverter.setCategory(cat);
  } else {
    const targetView = document.getElementById(`view-${modeKey}`);
    if (targetView) targetView.classList.add('active');
    if (modeKey === 'architect-scale') {
      ScaleTool.init();
      setTimeout(() => {
        if (typeof FeetInchesCalc !== 'undefined' && FeetInchesCalc.renderTape) {
          FeetInchesCalc.renderTape();
        }
      }, 50);
    } else if (modeKey === 'fraction-chart') {
      setTimeout(() => {
        document.getElementById('fractionSearchInput')?.focus();
      }, 100);
    } else if (modeKey === 'object-counter') {
      ObjectCounter.init();
      ObjectCounter.render();
    } else if (modeKey === 'gutter-calculator') {
      if (typeof GutterCalculator !== 'undefined' && GutterCalculator.init) {
        GutterCalculator.init();
      }
    } else if (modeKey === 'revit-formula') {
      RevitFormula.init();
    } else if (modeKey === 'roof-pitch') {
      RoofStairsCalc.calcRafter();
    } else if (modeKey === 'stair-ramp') {
      RoofStairsCalc.calcStairs();
    }
  }

  // Close drawer if open
  closeDrawer();
}

function openDrawer() {
  document.getElementById('navDrawer')?.classList.add('open');
  document.getElementById('drawerBackdrop')?.classList.add('active');
}

function closeDrawer() {
  document.getElementById('navDrawer')?.classList.remove('open');
  document.getElementById('drawerBackdrop')?.classList.remove('active');
}

function showToast(msg) {
  const toast = document.getElementById('toastNotification');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

function copyTextToClipboard(text, targetEl) {
  if (!text || text.trim() === '') return;
  const clean = text.trim();

  const handleSuccess = () => {
    SoundEngine.playClick();
    showToast(`Copied to clipboard: ${clean}`);
    if (targetEl) {
      targetEl.classList.remove('copied-flash');
      void targetEl.offsetWidth; // trigger reflow for animation restart
      targetEl.classList.add('copied-flash');
      setTimeout(() => targetEl.classList.remove('copied-flash'), 450);
    }
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(clean)
      .then(handleSuccess)
      .catch(() => {
        fallbackCopy(clean);
        handleSuccess();
      });
  } else {
    fallbackCopy(clean);
    handleSuccess();
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand('copy');
  } catch (e) {}
  ta.remove();
}

function toggleHistoryPanel(forceState) {
  SoundEngine.playClick();
  const histPanel = document.getElementById('historyPanel');
  const toggleBtn = document.getElementById('historyToggleBtn');
  if (!histPanel) return;

  if (typeof forceState === 'boolean') {
    AppState.isHistoryPanelOpen = forceState;
  } else {
    AppState.isHistoryPanelOpen = !AppState.isHistoryPanelOpen;
  }

  const isOpen = AppState.isHistoryPanelOpen;
  histPanel.classList.toggle('collapsed', !isOpen);
  if (toggleBtn) {
    toggleBtn.classList.toggle('active', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  }

  try {
    localStorage.setItem('wincalc_history_open', String(isOpen));
  } catch (e) {}

  showToast(isOpen ? 'History & Memory panel opened' : 'History & Memory panel collapsed');
}

// ==========================================================================
// 15. INITIALIZATION & EVENT BINDINGS
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  AppState.load();

  // Apply Theme
  document.body.setAttribute('data-theme', AppState.theme);
  const themeSetting = document.getElementById('settingTheme');
  if (themeSetting) themeSetting.value = AppState.theme;

  const precisionSetting = document.getElementById('settingPrecision');
  if (precisionSetting) precisionSetting.value = String(AppState.precision);

  // Initialize Sub-Controllers
  StandardCalc.init();
  FeetInchesCalc.init();
  ScientificCalc.init();
  DateCalc.init();
  AreaTakeoff.init();
  VolumeConcrete.init();
  RoofStairs.init();
  ScaleTool.init();
  UnitConverter.init();
  FractionChart.init();
  CalculatorModeSwitcher.init();
  HistoryManager.init();
  MemoryManager.init();
  ObjectCounter.init();
  if (typeof GutterCalculator !== 'undefined' && GutterCalculator.init) {
    GutterCalculator.init();
  }

  // Restore Last Visited Mode / Calculator Page on Startup
  const lastMode = AppState.currentMode || 'standard';
  const lastSubMode = AppState.lastSubMode || localStorage.getItem('wincalc_calc_submode');

  if (lastMode === 'standard') {
    if (lastSubMode === 'scientific') {
      StandardCalc.setScientific(true);
      CalculatorModeSwitcher.currentSubMode = 'scientific';
    } else {
      StandardCalc.setScientific(false);
      CalculatorModeSwitcher.currentSubMode = 'standard';
    }
    switchMode('standard');
    CalculatorModeSwitcher.updateUI();
  } else if (lastMode === 'feet-inches' || (lastMode === 'standard' && lastSubMode === 'architectural')) {
    CalculatorModeSwitcher.currentSubMode = 'architectural';
    switchMode('feet-inches');
    CalculatorModeSwitcher.updateUI();
  } else if (lastMode === 'converter' || lastMode.startsWith('conv-')) {
    switchMode(lastMode);
    const lastCat = localStorage.getItem('wincalc_last_conv_cat');
    if (lastCat) UnitConverter.setCategory(lastCat);
  } else {
    switchMode(lastMode);
  }

  // Drawer Toggle Handlers
  document.getElementById('hamburgerBtn')?.addEventListener('click', openDrawer);
  document.getElementById('drawerToggleCloseBtn')?.addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop')?.addEventListener('click', closeDrawer);

  // Navigation Drawer Menu Items
  document.querySelectorAll('.drawer-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      if (mode) switchMode(mode);
    });
  });

  // Standard Keypad Click Handler
  const stdKeypad = document.querySelector('.std-keypad');
  if (stdKeypad) {
    stdKeypad.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      if (btn.dataset.num !== undefined) {
        StandardCalc.handleNumber(btn.dataset.num);
      } else if (btn.dataset.stdAction) {
        const action = btn.dataset.stdAction;
        if (action === 'decimal') StandardCalc.handleDecimal();
        else if (action === 'op') StandardCalc.handleOperator(btn.dataset.op);
        else if (action === 'equals') StandardCalc.handleEquals();
        else if (action === 'c') StandardCalc.handleClear();
        else if (action === 'ce') StandardCalc.handleClearEntry();
        else if (action === 'backspace') StandardCalc.handleBackspace();
        else if (action === 'negate') StandardCalc.handleNegate();
        else if (action === 'percent') StandardCalc.handlePercent();
        else if (action === 'square') StandardCalc.handleSquare();
        else if (action === 'sqrt') StandardCalc.handleSqrt();
        else if (action === 'reciprocal') StandardCalc.handleReciprocal();
      }
    });
  }

  // Architect Keypad Click Handler
  const archKeypad = document.querySelector('.arch-keypad');
  if (archKeypad) {
    archKeypad.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const key = btn.dataset.archKey;
      if (key) FeetInchesCalc.handleKey(key);
    });
  }

  // Quick Fractions Strip Handler
  document.querySelectorAll('[data-arch-frac]').forEach(btn => {
    btn.addEventListener('click', () => {
      const frac = parseFloat(btn.dataset.archFrac);
      FeetInchesCalc.handleQuickFraction(frac);
    });
  });

  // Scientific Keypad Click Handler
  const sciKeypad = document.querySelector('.sci-keypad');
  if (sciKeypad) {
    sciKeypad.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.sciNum) StandardCalc.handleNumber(btn.dataset.sciNum);
      if (btn.dataset.sciOp) StandardCalc.handleOperator(btn.dataset.sciOp);
      if (btn.dataset.sciFn) ScientificCalc.handleFunction(btn.dataset.sciFn);
      if (btn.dataset.sciAction === 'equals') StandardCalc.handleEquals();
    });
  }

  // History & Memory Tabs
  const tabHistory = document.getElementById('tabHistoryBtn');
  const tabMemory = document.getElementById('tabMemoryBtn');
  const panelHistory = document.getElementById('panelHistory');
  const panelMemory = document.getElementById('panelMemory');

  tabHistory?.addEventListener('click', () => {
    tabHistory.classList.add('active');
    tabMemory?.classList.remove('active');
    if (panelHistory) panelHistory.style.display = 'flex';
    if (panelMemory) panelMemory.style.display = 'none';
  });

  tabMemory?.addEventListener('click', () => {
    tabMemory.classList.add('active');
    tabHistory?.classList.remove('active');
    if (panelMemory) panelMemory.style.display = 'flex';
    if (panelHistory) panelHistory.style.display = 'none';
  });

  // Collapsible History & Memory Panel
  const histPanel = document.getElementById('historyPanel');
  const histToggleBtn = document.getElementById('historyToggleBtn');
  if (histPanel) {
    histPanel.classList.toggle('collapsed', !AppState.isHistoryPanelOpen);
  }
  if (histToggleBtn) {
    histToggleBtn.classList.toggle('active', AppState.isHistoryPanelOpen);
    histToggleBtn.setAttribute('aria-expanded', String(AppState.isHistoryPanelOpen));
    histToggleBtn.addEventListener('click', () => toggleHistoryPanel());
  }
  document.getElementById('historyPanelCollapseBtn')?.addEventListener('click', () => toggleHistoryPanel(false));

  // Titlebar Theme Toggle Button
  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    const newTheme = AppState.theme === 'light' ? 'dark' : 'light';
    AppState.theme = newTheme;
    document.body.setAttribute('data-theme', newTheme);
    if (themeSetting) themeSetting.value = newTheme;
    AppState.save();
  });

  // Settings Handlers
  themeSetting?.addEventListener('change', (e) => {
    AppState.theme = e.target.value;
    document.body.setAttribute('data-theme', AppState.theme);
    AppState.save();
  });

  precisionSetting?.addEventListener('change', (e) => {
    AppState.precision = parseInt(e.target.value, 10);
    AppState.save();
    FeetInchesCalc.updateArchitectDisplay();
    const pStr = AppState.precision === 1 ? '1″' : `1/${AppState.precision}″`;
    showToast(`Precision set to ${pStr}`);
  });

  document.getElementById('settingSound')?.addEventListener('change', (e) => {
    SoundEngine.enabled = e.target.value === 'on';
  });

  document.getElementById('clearAllDataBtn')?.addEventListener('click', () => {
    if (confirm('Clear all calculation history and saved settings?')) {
      localStorage.clear();
      location.reload();
    }
  });

  // Click-to-Copy Main Output Results (ONLY on the result element itself, not the container background)
  document.querySelectorAll('.primary-display').forEach(display => {
    display.setAttribute('title', 'Click to copy result');
    display.addEventListener('click', (e) => {
      e.stopPropagation();
      const text = (display.textContent || '').trim();
      if (text) {
        copyTextToClipboard(text, display);
      }
    });
  });

  // Click-to-Copy Individual Secondary Unit Chips (Feet & Inches - copies number with associated unit symbol)
  document.querySelectorAll('.arch-multi-units-strip .unit-chip').forEach(chip => {
    chip.setAttribute('title', 'Click to copy number with unit symbol');
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      const numEl = chip.querySelector('.chip-num');
      const text = (numEl ? numEl.textContent : chip.textContent).trim();
      if (text) {
        copyTextToClipboard(text, chip);
      }
    });
  });

  document.querySelectorAll('.takeoff-result-box, .date-result-box, .scale-calc-result').forEach(box => {
    box.setAttribute('title', 'Click to copy result');
    box.addEventListener('click', () => {
      const hero = box.querySelector('.hero-sqft, .result-headline, .scale-calc-value') || box;
      const text = (hero.textContent || '').trim();
      if (text) {
        copyTextToClipboard(text, box);
      }
    });
  });

  // Full Keyboard Support
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

    if (e.ctrlKey && e.key.toLowerCase() === 'm') {
      e.preventDefault();
      document.getElementById('navDrawer')?.classList.contains('open') ? closeDrawer() : openDrawer();
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 's' && (AppState.currentMode === 'standard' || AppState.currentMode === 'feet-inches')) {
      e.preventDefault();
      CalculatorModeSwitcher.cycleNext();
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      toggleHistoryPanel();
      return;
    }

    if (AppState.currentMode === 'feet-inches') {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        FeetInchesCalc.appendToken(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        FeetInchesCalc.appendToken('.');
      } else if (e.key === ' ') {
        e.preventDefault();
        FeetInchesCalc.appendToken(' ');
      } else if (e.key === "'" || e.key.toLowerCase() === 'f') {
        e.preventDefault();
        FeetInchesCalc.appendToken('′ ');
      } else if (e.key === '"' || e.key.toLowerCase() === 'i') {
        e.preventDefault();
        FeetInchesCalc.appendToken('″');
      } else if (e.key === '/') {
        e.preventDefault();
        const trimmed = AppState.arch.currentInputToken.trim();
        const hasNumberAtEnd = /\d+$/.test(trimmed);
        if (hasNumberAtEnd && !trimmed.includes('/') && !trimmed.endsWith('″')) {
          FeetInchesCalc.appendToken('/');
        } else if (trimmed === '' && AppState.arch.totalInches > 0) {
          FeetInchesCalc.handleOperator('÷');
        } else {
          FeetInchesCalc.appendToken('/');
        }
      } else if (e.key === '+' || e.key === '-') {
        e.preventDefault();
        // If hyphen '-' is typed right after feet or digit as a carpenter separator (e.g. 4'-7 or 4-7):
        if (e.key === '-' && AppState.arch.currentInputToken.length > 0 && (/\d+$/.test(AppState.arch.currentInputToken) || AppState.arch.currentInputToken.endsWith('′') || AppState.arch.currentInputToken.endsWith('′ '))) {
          FeetInchesCalc.appendToken('-');
        } else {
          FeetInchesCalc.handleOperator(e.key === '-' ? '−' : '+');
        }
      } else if (e.key === '*' || e.key.toLowerCase() === 'x') {
        e.preventDefault();
        FeetInchesCalc.handleOperator('×');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        FeetInchesCalc.handleEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        FeetInchesCalc.handleKey('⌫');
      } else if (e.key === 'Escape' || e.key === 'Delete') {
        e.preventDefault();
        FeetInchesCalc.handleKey('C');
      }
    } else {
      // Standard Calculator
      if (e.key >= '0' && e.key <= '9') StandardCalc.handleNumber(e.key);
      else if (e.key === '.') StandardCalc.handleDecimal();
      else if (e.key === '+') StandardCalc.handleOperator('+');
      else if (e.key === '-') StandardCalc.handleOperator('−');
      else if (e.key === '*' || e.key === 'x') StandardCalc.handleOperator('×');
      else if (e.key === '/') {
        e.preventDefault();
        StandardCalc.handleOperator('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        StandardCalc.handleEquals();
      } else if (e.key === 'Backspace') StandardCalc.handleBackspace();
      else if (e.key === 'Escape') StandardCalc.handleClear();
      else if (e.key === '%') StandardCalc.handlePercent();
    }
  });

  // PWA Service Worker Registration & Install Prompt
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('[PWA] ServiceWorker registered', reg.scope))
      .catch(err => console.warn('[PWA] SW registration failed', err));
  }

  let deferredPrompt;
  const pwaInstallBtn = document.getElementById('pwaInstallBtn');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (pwaInstallBtn) {
      pwaInstallBtn.style.display = 'inline-flex';
      pwaInstallBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          pwaInstallBtn.style.display = 'none';
        }
        deferredPrompt = null;
      });
    }
  });

  window.addEventListener('appinstalled', () => {
    if (pwaInstallBtn) pwaInstallBtn.style.display = 'none';
    showToast('Windows Calculator App installed successfully!');
  });
});


/* ==========================================================================
   REVIT FORMULA & GEOMETRY SOLVER MODULE
   Based on Paul F. Aubin's Formula Finder, Habib Maddahi's Revit Geometry
   Solver (#arc) & RevitForum Everyday Usage
   ========================================================================== */
/* ==========================================================================
   REVIT & AUTOCAD HATCH / PATTERN (.PAT) GENERATOR
   Vectorizes B&W linework images & compiles periodic .PAT patterns
   ========================================================================== */

const RevitPatGen = {
  isInitialized: false,
  activePreset: 'brick',
  customImage: null,
  customImageName: '',
  extractedSegments: [],
  generatedPat: '',
  
  state: {
    threshold: 128,
    invert: false,
    minLength: 6,
    angleSnap: 'arch', // 'arch', 'ortho', 'free'
    patName: 'RUNNING_BOND_BRICK',
    target: 'revit',   // 'revit' or 'autocad'
    revitType: 'MODEL',// 'MODEL' or 'DRAFTING'
    units: 'INCH',     // 'INCH' or 'MM'
    tileW: 16,
    tileH: 8,
    previewMode: 'tiled', // 'tiled', 'extracted', 'source'
    showBorders: true,
    cadDarkTheme: false,
    zoom: 1.0
  },

  // 8 Architectural Pattern Presets (Procedural Canvas Linework)
  presets: {
    brick: {
      name: 'RUNNING_BOND_BRICK',
      tileW: 16,
      tileH: 8,
      draw: function(ctx, w, h) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        // Horizontal bed joints
        ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5);
        ctx.moveTo(0, 0); ctx.lineTo(w, 0);
        ctx.moveTo(0, h); ctx.lineTo(w, h);
        // Staggered vertical head joints
        ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h * 0.5);
        ctx.moveTo(0, h * 0.5); ctx.lineTo(0, h);
        ctx.moveTo(w, h * 0.5); ctx.lineTo(w, h);
        ctx.stroke();
      }
    },
    herringbone: {
      name: 'HERRINGBONE_45',
      tileW: 12,
      tileH: 12,
      draw: function(ctx, w, h) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(w * 0.5, h * 0.5);
        ctx.moveTo(w * 0.5, h * 0.5); ctx.lineTo(w, 0);
        ctx.moveTo(0, h * 0.5); ctx.lineTo(w * 0.5, h);
        ctx.moveTo(w * 0.5, h); ctx.lineTo(w, h * 0.5);
        ctx.moveTo(0, h); ctx.lineTo(w * 0.25, h * 0.75);
        ctx.moveTo(w * 0.75, h * 0.75); ctx.lineTo(w, h);
        ctx.stroke();
      }
    },
    hexagon: {
      name: 'HEXAGON_TILE',
      tileW: 12,
      tileH: 12,
      draw: function(ctx, w, h) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        var r = w * 0.35;
        var cx = w * 0.5, cy = h * 0.5;
        ctx.beginPath();
        for (var i = 0; i < 6; i++) {
          var a = (i * 60) * Math.PI / 180;
          var x = cx + r * Math.cos(a);
          var y = cy + r * Math.sin(a);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        var corners = [[0, 0], [w, 0], [0, h], [w, h]];
        for (var c = 0; c < corners.length; c++) {
          var cx2 = corners[c][0], cy2 = corners[c][1];
          ctx.moveTo(cx2, cy2);
          for (var j = 0; j < 6; j++) {
            var a2 = (j * 60) * Math.PI / 180;
            var x2 = cx2 + r * Math.cos(a2);
            var y2 = cy2 + r * Math.sin(a2);
            ctx.lineTo(x2, y2);
          }
        }
        ctx.stroke();
      }
    },
    basketweave: {
      name: 'BASKETWEAVE_PAVER',
      tileW: 16,
      tileH: 16,
      draw: function(ctx, w, h) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(w * 0.5, 0);
        ctx.moveTo(0, h * 0.25); ctx.lineTo(w * 0.5, h * 0.25);
        ctx.moveTo(0, h * 0.5); ctx.lineTo(w * 0.5, h * 0.5);
        ctx.moveTo(0, 0); ctx.lineTo(0, h * 0.5);
        ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h * 0.5);

        ctx.moveTo(w * 0.5, 0); ctx.lineTo(w, 0);
        ctx.moveTo(w * 0.75, 0); ctx.lineTo(w * 0.75, h * 0.5);
        ctx.moveTo(w, 0); ctx.lineTo(w, h * 0.5);
        ctx.moveTo(w * 0.5, h * 0.5); ctx.lineTo(w, h * 0.5);

        ctx.moveTo(0, h * 0.5); ctx.lineTo(w * 0.5, h * 0.5);
        ctx.moveTo(w * 0.25, h * 0.5); ctx.lineTo(w * 0.25, h);
        ctx.moveTo(0, h); ctx.lineTo(w * 0.5, h);
        ctx.moveTo(0, h * 0.5); ctx.lineTo(0, h);

        ctx.moveTo(w * 0.5, h * 0.5); ctx.lineTo(w, h * 0.5);
        ctx.moveTo(w * 0.5, h * 0.75); ctx.lineTo(w, h * 0.75);
        ctx.moveTo(w * 0.5, h); ctx.lineTo(w, h);
        ctx.moveTo(w, h * 0.5); ctx.lineTo(w, h);
        ctx.stroke();
      }
    },
    slat: {
      name: 'ACOUSTIC_WOOD_SLATS',
      tileW: 12,
      tileH: 12,
      draw: function(ctx, w, h) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        var count = 6;
        for (var i = 0; i <= count; i++) {
          var x = (i / count) * w;
          ctx.moveTo(x, 0); ctx.lineTo(x, h);
        }
        ctx.stroke();
      }
    },
    moroccan: {
      name: 'MOROCCAN_STAR',
      tileW: 24,
      tileH: 24,
      draw: function(ctx, w, h) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        var cx = w * 0.5, cy = h * 0.5, r1 = w * 0.35, r2 = w * 0.18;
        for (var i = 0; i < 16; i++) {
          var a = (i * 22.5) * Math.PI / 180;
          var r = (i % 2 === 0) ? r1 : r2;
          var x = cx + r * Math.cos(a);
          var y = cy + r * Math.sin(a);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.moveTo(0, 0); ctx.lineTo(cx, 0); ctx.lineTo(w, 0);
        ctx.moveTo(0, h); ctx.lineTo(cx, h); ctx.lineTo(w, h);
        ctx.moveTo(0, 0); ctx.lineTo(0, cy); ctx.lineTo(0, h);
        ctx.moveTo(w, 0); ctx.lineTo(w, cy); ctx.lineTo(w, h);
        ctx.stroke();
      }
    },
    chevron: {
      name: 'CHEVRON_FLOORING',
      tileW: 12,
      tileH: 12,
      draw: function(ctx, w, h) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        var steps = 4;
        for (var i = 0; i <= steps; i++) {
          var y = (i / steps) * h;
          ctx.moveTo(0, y);
          ctx.lineTo(w * 0.5, y + (h / steps) * 0.5);
          ctx.lineTo(w, y);
        }
        ctx.moveTo(w * 0.5, 0);
        ctx.lineTo(w * 0.5, h);
        ctx.stroke();
      }
    },
    diamond: {
      name: 'DIAMOND_GRID',
      tileW: 12,
      tileH: 12,
      draw: function(ctx, w, h) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        ctx.moveTo(0, h * 0.5); ctx.lineTo(w * 0.5, 0);
        ctx.moveTo(w * 0.5, 0); ctx.lineTo(w, h * 0.5);
        ctx.moveTo(w, h * 0.5); ctx.lineTo(w * 0.5, h);
        ctx.moveTo(w * 0.5, h); ctx.lineTo(0, h * 0.5);
        ctx.moveTo(0, 0); ctx.lineTo(w, h);
        ctx.moveTo(0, h); ctx.lineTo(w, 0);
        ctx.stroke();
      }
    }
  },

  init: function() {
    if (this.isInitialized) {
      this.render();
      return;
    }
    this.isInitialized = true;
    this.bindEvents();
    this.loadPreset(this.activePreset);
  },

  bindEvents: function() {
    var self = this;

    // 1. Presets List buttons
    var presetsContainer = document.getElementById('patgenPresetsList');
    if (presetsContainer) {
      presetsContainer.querySelectorAll('.patgen-preset-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          presetsContainer.querySelectorAll('.patgen-preset-btn').forEach(function(b) { b.classList.remove('active'); });
          btn.classList.add('active');
          var p = btn.dataset.preset;
          self.loadPreset(p);
        });
      });
    }

    // 2. Dropzone & File Input
    var dropzone = document.getElementById('patgenDropZone');
    var fileInput = document.getElementById('patgenFileInput');
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', function() { fileInput.click(); });
      
      dropzone.addEventListener('dragover', function(e) {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', function() { dropzone.classList.remove('dragover'); });
      dropzone.addEventListener('drop', function(e) {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files.length > 0) {
          self.handleImageFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', function() {
        if (fileInput.files.length > 0) {
          self.handleImageFile(fileInput.files[0]);
        }
      });
    }

    // 3. Paste from clipboard (Ctrl+V)
    window.addEventListener('paste', function(e) {
      var patgenTab = document.getElementById('revitTab-patgen');
      if (!patgenTab || patgenTab.style.display === 'none') return;

      if (e.clipboardData && e.clipboardData.items) {
        for (var i = 0; i < e.clipboardData.items.length; i++) {
          var item = e.clipboardData.items[i];
          if (item.type.indexOf('image') !== -1) {
            var blob = item.getAsFile();
            self.handleImageFile(blob, 'pasted_image.png');
            break;
          }
        }
      }
    });

    // 4. Remove Image button
    var removeBtn = document.getElementById('patgenRemoveImgBtn');
    if (removeBtn) {
      removeBtn.addEventListener('click', function() {
        self.customImage = null;
        self.customImageName = '';
        var bar = document.getElementById('patgenImageStatusBar');
        if (bar) bar.style.display = 'none';
        self.loadPreset(self.activePreset);
      });
    }

    // 5. Threshold Slider
    var threshSlider = document.getElementById('patgenThreshold');
    var threshVal = document.getElementById('patgenThresholdVal');
    if (threshSlider) {
      threshSlider.addEventListener('input', function() {
        self.state.threshold = parseInt(threshSlider.value, 10);
        if (threshVal) threshVal.textContent = self.state.threshold;
        self.processAndRender();
      });
    }

    // 6. Invert Button
    var invertBtn = document.getElementById('patgenInvertBtn');
    if (invertBtn) {
      invertBtn.addEventListener('click', function() {
        self.state.invert = !self.state.invert;
        invertBtn.classList.toggle('active', self.state.invert);
        self.processAndRender();
      });
    }

    // 7. Min Line Length (Denoise)
    var lenSlider = document.getElementById('patgenMinLength');
    var lenVal = document.getElementById('patgenMinLengthVal');
    if (lenSlider) {
      lenSlider.addEventListener('input', function() {
        self.state.minLength = parseInt(lenSlider.value, 10);
        if (lenVal) lenVal.textContent = self.state.minLength + ' px';
        self.processAndRender();
      });
    }

    // 8. Angle Snap
    var angleSelect = document.getElementById('patgenAngleSnap');
    if (angleSelect) {
      angleSelect.addEventListener('change', function() {
        self.state.angleSnap = angleSelect.value;
        self.processAndRender();
      });
    }

    // 9. Pattern Name
    var nameInput = document.getElementById('patgenName');
    if (nameInput) {
      nameInput.addEventListener('input', function() {
        self.state.patName = nameInput.value.trim().replace(/[^A-Za-z0-9_\-]/g, '_') || 'CUSTOM_PATTERN';
        self.compileAndDisplayPat();
      });
    }

    // 10. Target CAD Group (Revit vs AutoCAD)
    var targetGroup = document.getElementById('patgenTargetGroup');
    var revitRow = document.getElementById('patgenRevitTypeRow');
    if (targetGroup) {
      targetGroup.querySelectorAll('.patgen-seg-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          targetGroup.querySelectorAll('.patgen-seg-btn').forEach(function(b) { b.classList.remove('active'); });
          btn.classList.add('active');
          self.state.target = btn.dataset.target;
          if (revitRow) revitRow.style.display = (self.state.target === 'revit') ? 'flex' : 'none';
          self.compileAndDisplayPat();
        });
      });
    }

    // 11. Revit Pattern Type (MODEL vs DRAFTING)
    var typeGroup = document.getElementById('patgenTypeGroup');
    if (typeGroup) {
      typeGroup.querySelectorAll('.patgen-seg-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          typeGroup.querySelectorAll('.patgen-seg-btn').forEach(function(b) { b.classList.remove('active'); });
          btn.classList.add('active');
          self.state.revitType = btn.dataset.type;
          self.compileAndDisplayPat();
        });
      });
    }

    // 12. Units (INCH vs MM)
    var unitsGroup = document.getElementById('patgenUnitsGroup');
    var unitW = document.getElementById('patgenUnitW');
    var unitH = document.getElementById('patgenUnitH');
    if (unitsGroup) {
      unitsGroup.querySelectorAll('.patgen-seg-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          unitsGroup.querySelectorAll('.patgen-seg-btn').forEach(function(b) { b.classList.remove('active'); });
          btn.classList.add('active');
          self.state.units = btn.dataset.unit;
          var uStr = (self.state.units === 'INCH') ? 'in.' : 'mm';
          if (unitW) unitW.textContent = uStr;
          if (unitH) unitH.textContent = uStr;
          self.compileAndDisplayPat();
        });
      });
    }

    // 13. Tile Dimensions
    var tileWInput = document.getElementById('patgenTileW');
    var tileHInput = document.getElementById('patgenTileH');
    if (tileWInput) {
      tileWInput.addEventListener('input', function() {
        var val = parseFloat(tileWInput.value);
        if (!isNaN(val) && val > 0) {
          self.state.tileW = val;
          self.compileAndDisplayPat();
          self.renderPreviewCanvas();
        }
      });
    }
    if (tileHInput) {
      tileHInput.addEventListener('input', function() {
        var val = parseFloat(tileHInput.value);
        if (!isNaN(val) && val > 0) {
          self.state.tileH = val;
          self.compileAndDisplayPat();
          self.renderPreviewCanvas();
        }
      });
    }

    // 14. Action Generate Button
    var convertBtn = document.getElementById('patgenConvertBtn');
    if (convertBtn) {
      convertBtn.addEventListener('click', function() {
        self.processAndRender();
        var origText = convertBtn.textContent;
        convertBtn.textContent = '✓ Pattern Compiled Successfully!';
        setTimeout(function() { convertBtn.textContent = origText; }, 1500);
      });
    }

    // 15. Preview Tabs (Tiled, Extracted, Source)
    var previewTabs = document.getElementById('patgenPreviewTabs');
    if (previewTabs) {
      previewTabs.querySelectorAll('.patgen-preview-tab').forEach(function(btn) {
        btn.addEventListener('click', function() {
          previewTabs.querySelectorAll('.patgen-preview-tab').forEach(function(b) { b.classList.remove('active'); });
          btn.classList.add('active');
          self.state.previewMode = btn.dataset.view;
          self.renderPreviewCanvas();
        });
      });
    }

    // 16. Preview Toolbar (Seams, CAD Dark, Zoom)
    var seamToggle = document.getElementById('patgenShowBorders');
    if (seamToggle) {
      seamToggle.addEventListener('change', function() {
        self.state.showBorders = seamToggle.checked;
        self.renderPreviewCanvas();
      });
    }

    var cadToggle = document.getElementById('patgenCadTheme');
    var viewportBox = document.getElementById('patgenCanvasViewport');
    if (cadToggle) {
      cadToggle.addEventListener('change', function() {
        self.state.cadDarkTheme = cadToggle.checked;
        if (viewportBox) viewportBox.classList.toggle('cad-dark', self.state.cadDarkTheme);
        self.renderPreviewCanvas();
      });
    }

    var zoomInBtn = document.getElementById('patgenZoomIn');
    var zoomOutBtn = document.getElementById('patgenZoomOut');
    var zoomResetBtn = document.getElementById('patgenZoomReset');
    var zoomVal = document.getElementById('patgenZoomVal');

    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', function() {
        self.state.zoom = Math.min(3.0, self.state.zoom + 0.25);
        if (zoomVal) zoomVal.textContent = Math.round(self.state.zoom * 100) + '%';
        self.renderPreviewCanvas();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', function() {
        self.state.zoom = Math.max(0.5, self.state.zoom - 0.25);
        if (zoomVal) zoomVal.textContent = Math.round(self.state.zoom * 100) + '%';
        self.renderPreviewCanvas();
      });
    }
    if (zoomResetBtn) {
      zoomResetBtn.addEventListener('click', function() {
        self.state.zoom = 1.0;
        if (zoomVal) zoomVal.textContent = '100%';
        self.renderPreviewCanvas();
      });
    }

    // 17. Copy .PAT Code Button
    var copyBtn = document.getElementById('patgenCopyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function() {
        if (!self.generatedPat) return;
        navigator.clipboard.writeText(self.generatedPat).then(function() {
          var origText = copyBtn.innerHTML;
          copyBtn.innerHTML = '✓ Copied to Clipboard!';
          setTimeout(function() { copyBtn.innerHTML = origText; }, 1600);
        });
      });
    }

    // 18. Download .PAT File Button
    var downloadBtn = document.getElementById('patgenDownloadBtn');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', function() {
        if (!self.generatedPat) return;
        var blob = new Blob([self.generatedPat], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = self.state.patName + '.pat';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
    }
  },

  handleImageFile: function(file, optName) {
    if (!file) return;
    var self = this;
    var reader = new FileReader();
    reader.onload = function(e) {
      var img = new Image();
      img.onload = function() {
        self.customImage = img;
        self.customImageName = optName || file.name || 'custom_linework.png';

        var bar = document.getElementById('patgenImageStatusBar');
        var nameEl = document.getElementById('patgenImageName');
        var dimsEl = document.getElementById('patgenImageDims');
        if (bar) bar.style.display = 'flex';
        if (nameEl) nameEl.textContent = self.customImageName;
        if (dimsEl) dimsEl.textContent = '(' + img.width + ' × ' + img.height + ' px)';

        var presetsContainer = document.getElementById('patgenPresetsList');
        if (presetsContainer) {
          presetsContainer.querySelectorAll('.patgen-preset-btn').forEach(function(b) { b.classList.remove('active'); });
        }

        var cleanName = self.customImageName.split('.')[0].toUpperCase().replace(/[^A-Za-z0-9_]/g, '_');
        self.state.patName = cleanName || 'CUSTOM_PATTERN';
        var nameInput = document.getElementById('patgenName');
        if (nameInput) nameInput.value = self.state.patName;

        self.processAndRender();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  },

  loadPreset: function(presetKey) {
    var preset = this.presets[presetKey];
    if (!preset) return;
    this.activePreset = presetKey;
    this.customImage = null;

    var bar = document.getElementById('patgenImageStatusBar');
    if (bar) bar.style.display = 'none';

    this.state.patName = preset.name;
    this.state.tileW = preset.tileW;
    this.state.tileH = preset.tileH;

    var nameInput = document.getElementById('patgenName');
    if (nameInput) nameInput.value = this.state.patName;
    var tileWInput = document.getElementById('patgenTileW');
    if (tileWInput) tileWInput.value = this.state.tileW;
    var tileHInput = document.getElementById('patgenTileH');
    if (tileHInput) tileHInput.value = this.state.tileH;

    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');
    preset.draw(ctx, 256, 256);
    this.sourceCanvas = canvas;

    this.processAndRender();
  },

  processAndRender: function() {
    var canvas = this.sourceCanvas;
    if (this.customImage) {
      canvas = document.createElement('canvas');
      canvas.width = 300;
      canvas.height = 300;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(this.customImage, 0, 0, 300, 300);
      this.sourceCanvas = canvas;
    }

    if (!canvas) return;

    this.extractedSegments = this.vectorizeCanvas(
      canvas,
      this.state.threshold,
      this.state.invert,
      this.state.minLength,
      this.state.angleSnap
    );

    this.compileAndDisplayPat();
    this.renderPreviewCanvas();
  },

  vectorizeCanvas: function(canvas, threshold, invert, minLength, angleSnap) {
    var w = canvas.width, h = canvas.height;
    var ctx = canvas.getContext('2d');
    var imgData = ctx.getImageData(0, 0, w, h);
    var data = imgData.data;

    var grid = new Uint8Array(w * h);
    for (var i = 0; i < data.length; i += 4) {
      var gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      var isBlack = gray < threshold;
      grid[i / 4] = invert ? (isBlack ? 0 : 1) : (isBlack ? 1 : 0);
    }

    var thinned = new Uint8Array(grid);
    this.zhangSuenThinning(thinned, w, h);

    var segments = this.traceSkeleton(thinned, w, h, 2.0, minLength);

    var archAngles = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165];
    for (var s = 0; s < segments.length; s++) {
      var seg = segments[s];
      var dx = seg.x2 - seg.x1;
      var dy = -(seg.y2 - seg.y1);
      var angle = Math.atan2(dy, dx) * 180 / Math.PI;
      if (angle < 0) angle += 180;
      if (angle >= 180) angle -= 180;

      if (angleSnap === 'arch') {
        for (var a = 0; a < archAngles.length; a++) {
          var target = archAngles[a];
          if (Math.abs(angle - target) <= 4.5 || Math.abs(angle - (target + 180)) <= 4.5) {
            angle = target;
            break;
          }
        }
      } else if (angleSnap === 'ortho') {
        if (angle <= 14 || angle >= 166) angle = 0;
        else if (Math.abs(angle - 90) <= 14) angle = 90;
      }
      seg.angle = Math.round(angle * 10) / 10;
    }

    return segments;
  },

  zhangSuenThinning: function(grid, w, h) {
    var changed = true;
    var toRemove = [];

    while (changed) {
      changed = false;

      // Sub-iteration 1
      for (var y = 1; y < h - 1; y++) {
        for (var x = 1; x < w - 1; x++) {
          var idx = y * w + x;
          if (!grid[idx]) continue;

          var p2 = grid[(y - 1) * w + x];
          var p3 = grid[(y - 1) * w + (x + 1)];
          var p4 = grid[y * w + (x + 1)];
          var p5 = grid[(y + 1) * w + (x + 1)];
          var p6 = grid[(y + 1) * w + x];
          var p7 = grid[(y + 1) * w + (x - 1)];
          var p8 = grid[y * w + (x - 1)];
          var p9 = grid[(y - 1) * w + (x - 1)];

          var B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;

          var neighbors = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          var A = 0;
          for (var i = 0; i < 8; i++) {
            if (neighbors[i] === 0 && neighbors[i + 1] === 1) A++;
          }
          if (A !== 1) continue;

          if (p2 * p4 * p6 !== 0) continue;
          if (p4 * p6 * p8 !== 0) continue;

          toRemove.push(idx);
        }
      }

      if (toRemove.length > 0) {
        changed = true;
        for (var r = 0; r < toRemove.length; r++) grid[toRemove[r]] = 0;
        toRemove.length = 0;
      }

      // Sub-iteration 2
      for (var y2 = 1; y2 < h - 1; y2++) {
        for (var x2 = 1; x2 < w - 1; x2++) {
          var idx2 = y2 * w + x2;
          if (!grid[idx2]) continue;

          var p2_2 = grid[(y2 - 1) * w + x2];
          var p3_2 = grid[(y2 - 1) * w + (x2 + 1)];
          var p4_2 = grid[y2 * w + (x2 + 1)];
          var p5_2 = grid[(y2 + 1) * w + (x2 + 1)];
          var p6_2 = grid[(y2 + 1) * w + x2];
          var p7_2 = grid[(y2 + 1) * w + (x2 - 1)];
          var p8_2 = grid[y2 * w + (x2 - 1)];
          var p9_2 = grid[(y2 - 1) * w + (x2 - 1)];

          var B2 = p2_2 + p3_2 + p4_2 + p5_2 + p6_2 + p7_2 + p8_2 + p9_2;
          if (B2 < 2 || B2 > 6) continue;

          var neighbors2 = [p2_2, p3_2, p4_2, p5_2, p6_2, p7_2, p8_2, p9_2, p2_2];
          var A2 = 0;
          for (var i2 = 0; i2 < 8; i2++) {
            if (neighbors2[i2] === 0 && neighbors2[i2 + 1] === 1) A2++;
          }
          if (A2 !== 1) continue;

          if (p2_2 * p4_2 * p8_2 !== 0) continue;
          if (p2_2 * p6_2 * p8_2 !== 0) continue;

          toRemove.push(idx2);
        }
      }

      if (toRemove.length > 0) {
        changed = true;
        for (var r2 = 0; r2 < toRemove.length; r2++) grid[toRemove[r2]] = 0;
        toRemove.length = 0;
      }
    }
  },

  traceSkeleton: function(grid, w, h, epsilon, minLength) {
    epsilon = epsilon || 2.0;
    minLength = minLength || 6;
    var visited = new Uint8Array(w * h);
    var segments = [];
    var dirs = [
      [-1, -1], [0, -1], [1, -1],
      [-1,  0],          [1,  0],
      [-1,  1], [0,  1], [1,  1]
    ];

    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var idx = y * w + x;
        if (!grid[idx] || visited[idx]) continue;

        var nDegree = 0;
        for (var d = 0; d < dirs.length; d++) {
          var nx = x + dirs[d][0], ny = y + dirs[d][1];
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && grid[ny * w + nx]) nDegree++;
        }
        if (nDegree > 2) continue;

        var chain = [{ x: x, y: y }];
        visited[idx] = 1;
        var currX = x, currY = y;

        while (true) {
          var foundNext = false;
          for (var d2 = 0; d2 < dirs.length; d2++) {
            var nx2 = currX + dirs[d2][0], ny2 = currY + dirs[d2][1];
            if (nx2 >= 0 && nx2 < w && ny2 >= 0 && ny2 < h) {
              var nIdx2 = ny2 * w + nx2;
              if (grid[nIdx2] && !visited[nIdx2]) {
                visited[nIdx2] = 1;
                chain.push({ x: nx2, y: ny2 });
                currX = nx2;
                currY = ny2;
                foundNext = true;
                break;
              }
            }
          }
          if (!foundNext) break;
        }

        if (chain.length > 2) {
          var simplified = this.rdp(chain, epsilon);
          for (var s = 0; s < simplified.length - 1; s++) {
            var p1 = simplified[s];
            var p2 = simplified[s + 1];
            if (Math.hypot(p2.x - p1.x, p2.y - p1.y) >= minLength) {
              segments.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
            }
          }
        }
      }
    }

    return segments;
  },

  rdp: function(points, epsilon) {
    if (points.length <= 2) return points;
    var dmax = 0, index = 0;
    var start = points[0], end = points[points.length - 1];

    for (var i = 1; i < points.length - 1; i++) {
      var d = this.perpendicularDistance(points[i], start, end);
      if (d > dmax) {
        index = i;
        dmax = d;
      }
    }

    if (dmax > epsilon) {
      var rec1 = this.rdp(points.slice(0, index + 1), epsilon);
      var rec2 = this.rdp(points.slice(index), epsilon);
      return rec1.slice(0, rec1.length - 1).concat(rec2);
    } else {
      return [start, end];
    }
  },

  perpendicularDistance: function(p, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.hypot(dx, dy);
    if (len === 0) return Math.hypot(p.x - a.x, p.y - a.y);
    return Math.abs(dy * p.x - dx * p.y + b.x * a.y - b.y * a.x) / len;
  },

  compileAndDisplayPat: function() {
    var w_can = this.sourceCanvas ? this.sourceCanvas.width : 256;
    var h_can = this.sourceCanvas ? this.sourceCanvas.height : 256;
    var tileW = this.state.tileW;
    var tileH = this.state.tileH;

    var lines = [];
    if (this.state.target === 'revit') {
      lines.push(';%VERSION=3.0');
      lines.push(';%UNITS=' + this.state.units);
      lines.push('*' + this.state.patName + ', Generated by Antigravity BIM Linework Vectorizer');
      lines.push(';%TYPE=' + this.state.revitType);
    } else {
      lines.push('*' + this.state.patName + ', AutoCAD Hatch Pattern');
    }

    var cadSegs = this.extractedSegments.map(function(s) {
      var cx1 = (s.x1 / w_can) * tileW;
      var cy1 = ((h_can - s.y1) / h_can) * tileH;
      var cx2 = (s.x2 / w_can) * tileW;
      var cy2 = ((h_can - s.y2) / h_can) * tileH;
      var len = Math.hypot(cx2 - cx1, cy2 - cy1);
      return { x1: cx1, y1: cy1, x2: cx2, y2: cy2, angle: s.angle, len: len };
    });

    for (var i = 0; i < cadSegs.length; i++) {
      var seg = cadSegs[i];
      if (seg.len < 0.001) continue;
      var rad = seg.angle * Math.PI / 180;
      var uX = Math.cos(rad), uY = Math.sin(rad);
      var nX = -uY, nY = uX;

      if (Math.abs(seg.angle - 0) < 0.1) {
        var x0 = Math.min(seg.x1, seg.x2);
        var y0 = seg.y1;
        var gap = tileW - seg.len;
        if (gap <= 0.01) {
          lines.push('0, 0, ' + y0.toFixed(4) + ', 0, ' + tileH.toFixed(4));
        } else {
          lines.push('0, ' + x0.toFixed(4) + ', ' + y0.toFixed(4) + ', 0, ' + tileH.toFixed(4) + ', ' + seg.len.toFixed(4) + ', -' + gap.toFixed(4));
        }
      } else if (Math.abs(seg.angle - 90) < 0.1) {
        var x0_v = seg.x1;
        var y0_v = Math.min(seg.y1, seg.y2);
        var gap_v = tileH - seg.len;
        if (gap_v <= 0.01) {
          lines.push('90, ' + x0_v.toFixed(4) + ', 0, 0, ' + tileW.toFixed(4));
        } else {
          lines.push('90, ' + x0_v.toFixed(4) + ', ' + y0_v.toFixed(4) + ', 0, ' + tileW.toFixed(4) + ', ' + seg.len.toFixed(4) + ', -' + gap_v.toFixed(4));
        }
      } else {
        var deltaX = Math.abs(tileW * uX);
        var deltaY = Math.abs(tileH * nY);
        if (deltaY < 0.001) deltaY = tileH;
        var diag = Math.hypot(tileW, tileH);
        var gap_d = Math.max(0.1, diag - seg.len);
        lines.push(seg.angle.toFixed(2) + ', ' + seg.x1.toFixed(4) + ', ' + seg.y1.toFixed(4) + ', ' + deltaX.toFixed(4) + ', ' + deltaY.toFixed(4) + ', ' + seg.len.toFixed(4) + ', -' + gap_d.toFixed(4));
      }
    }

    this.generatedPat = lines.join('\n');

    var codeArea = document.getElementById('patgenCodeDisplay');
    if (codeArea) codeArea.value = this.generatedPat;

    var chipLines = document.getElementById('patgenChipLines');
    var chipType = document.getElementById('patgenChipType');
    var chipSize = document.getElementById('patgenChipSize');

    var lineCount = lines.filter(function(l) { return !l.startsWith(';') && !l.startsWith('*'); }).length;
    if (chipLines) chipLines.textContent = lineCount + ' Line Families';
    if (chipType) chipType.textContent = (this.state.target === 'revit') ? this.state.revitType : 'AUTOCAD';
    if (chipSize) {
      var uStr = (this.state.units === 'INCH') ? '"' : 'mm';
      chipSize.textContent = tileW.toFixed(1) + uStr + ' × ' + tileH.toFixed(1) + uStr;
    }
  },

  renderPreviewCanvas: function() {
    var canvas = document.getElementById('patgenPreviewCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var cw = canvas.width, ch = canvas.height;

    var isDark = this.state.cadDarkTheme;
    ctx.fillStyle = isDark ? '#181c20' : '#ffffff';
    ctx.fillRect(0, 0, cw, ch);

    if (this.state.previewMode === 'source') {
      if (this.sourceCanvas) {
        ctx.drawImage(this.sourceCanvas, 0, 0, cw, ch);
      }
      return;
    }

    if (this.state.previewMode === 'extracted') {
      var w_can = this.sourceCanvas ? this.sourceCanvas.width : 256;
      var h_can = this.sourceCanvas ? this.sourceCanvas.height : 256;
      var scaleX = cw / w_can;
      var scaleY = ch / h_can;

      ctx.save();
      ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
      ctx.lineWidth = 2.5;
      for (var s = 0; s < this.extractedSegments.length; s++) {
        var seg = this.extractedSegments[s];
        ctx.beginPath();
        ctx.moveTo(seg.x1 * scaleX, seg.y1 * scaleY);
        ctx.lineTo(seg.x2 * scaleX, seg.y2 * scaleY);
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.fillRect(seg.x1 * scaleX - 2.5, seg.y1 * scaleY - 2.5, 5, 5);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(seg.x2 * scaleX - 2.5, seg.y2 * scaleY - 2.5, 5, 5);
      }
      ctx.restore();
      return;
    }

    // Default: Seamless 3x3 Tiled Hatch Preview
    var w_can2 = this.sourceCanvas ? this.sourceCanvas.width : 256;
    var h_can2 = this.sourceCanvas ? this.sourceCanvas.height : 256;

    var tilesCount = 3;
    var tileSize = (cw / tilesCount) * this.state.zoom;
    var startX = (cw - tileSize * tilesCount) / 2;
    var startY = (ch - tileSize * tilesCount) / 2;

    ctx.save();
    ctx.strokeStyle = isDark ? '#e2e8f0' : '#1e293b';
    ctx.lineWidth = 1.6;

    for (var row = -1; row <= tilesCount; row++) {
      for (var col = -1; col <= tilesCount; col++) {
        var tx = startX + col * tileSize;
        var ty = startY + row * tileSize;

        for (var s2 = 0; s2 < this.extractedSegments.length; s2++) {
          var seg2 = this.extractedSegments[s2];
          var sx1 = tx + (seg2.x1 / w_can2) * tileSize;
          var sy1 = ty + (seg2.y1 / h_can2) * tileSize;
          var sx2 = tx + (seg2.x2 / w_can2) * tileSize;
          var sy2 = ty + (seg2.y2 / h_can2) * tileSize;

          ctx.beginPath();
          ctx.moveTo(sx1, sy1);
          ctx.lineTo(sx2, sy2);
          ctx.stroke();
        }

        if (this.state.showBorders) {
          ctx.save();
          ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(2, 132, 199, 0.4)';
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1;
          ctx.strokeRect(tx, ty, tileSize, tileSize);
          ctx.restore();
        }
      }
    }

    ctx.restore();
  },

  render: function() {
    this.renderPreviewCanvas();
  }
};


const RevitFormula = {
  isInitialized: false,

  /* ==========================================================================
     PAUL AUBIN & HABIB MADDAHI ARC PARAMETERS & ROTARY WHEEL ENGINE
     Reference: habibmaddahi.github.io/revit-geometry-solver/#arc
     Kickstarter: Formula Finder for Revit by Paul F. Aubin
     ========================================================================== */
  arcState: {
    // The two currently locked keys from ['R', 'theta', 'C', 'S', 'L']
    locked: ['R', 'L'],
    // 8 Dial Presets on the outer wheel in clockwise order
    presets: [
      { id: 'R_L', keys: ['R', 'L'], label: 'R & L', title: 'Known R & L', desc: 'RADIUS & ARC LENGTH · SCALE: NTS' },
      { id: 'theta_C', keys: ['theta', 'C'], label: 'θ & C', title: 'Known θ & C', desc: 'INCLUDED ANGLE & CHORD · SCALE: NTS' },
      { id: 'theta_S', keys: ['theta', 'S'], label: 'θ & S', title: 'Known θ & S', desc: 'INCLUDED ANGLE & SAGITTA · SCALE: NTS' },
      { id: 'C_S', keys: ['C', 'S'], label: 'C & S', title: 'Known C & S', desc: 'CHORD & SAGITTA (ARCH) · SCALE: NTS' },
      { id: 'theta_L', keys: ['theta', 'L'], label: 'θ & L', title: 'Known θ & L', desc: 'INCLUDED ANGLE & ARC LENGTH · SCALE: NTS' },
      { id: 'R_theta', keys: ['R', 'theta'], label: 'R & θ', title: 'Known R & θ', desc: 'RADIUS & INCLUDED ANGLE · SCALE: NTS' },
      { id: 'R_C', keys: ['R', 'C'], label: 'R & C', title: 'Known R & C', desc: 'RADIUS & CHORD · SCALE: NTS' },
      { id: 'R_S', keys: ['R', 'S'], label: 'R & S', title: 'Known R & S', desc: 'RADIUS & SAGITTA · SCALE: NTS' }
    ],
    // The 5 Parameters metadata
    paramList: [
      { key: 'R', tag: 'R', name: 'Radius', defaultName: 'RAD', desc: 'Center to Arc', isAngle: false, unit: 'ft' },
      { key: 'theta', tag: 'θ', name: 'Included Angle', defaultName: 'ANGLE_1', desc: 'Included angle (θ)', isAngle: true, unit: 'deg' },
      { key: 'C', tag: 'C', name: 'Chord Length', defaultName: 'C', desc: 'Chord length (Span)', isAngle: false, unit: 'ft' },
      { key: 'S', tag: 'S', name: 'Sagitta (Rise)', defaultName: 'S', desc: 'Sagitta (Arc height)', isAngle: false, unit: 'ft' },
      { key: 'L', tag: 'L', name: 'Arc Length', defaultName: 'L', desc: 'Arc length (Curve)', isAngle: false, unit: 'ft' }
    ],
    // Custom Parameter Names mapped to Revit family
    names: {
      R: 'RAD',
      theta: 'ANGLE_1',
      C: 'C',
      S: 'S',
      L: 'L'
    },
    // Values in raw inches (or degrees for theta)
    values: {
      R: 120,       // 10' 0"
      theta: 90,    // 90°
      C: 169.7056,  // 14' 1 11/16"
      S: 35.1472,   // 2' 11 1/8"
      L: 188.4956   // 15' 8 1/2"
    },
    // Display input strings for locked values
    inputs: {
      R: "10' 0\"",
      theta: "90°",
      C: "14' 1 11/16\"",
      S: "2' 11 1/8\"",
      L: "15' 8 1/2\""
    },
    // Calculated Revit formulas
    formulas: {
      R: '',
      theta: '',
      C: '',
      S: '',
      L: ''
    }
  },

  // Toggle lock state of a parameter
  toggleArcLock(key) {
    let locked = [...this.arcState.locked];
    if (locked.includes(key)) {
      // Don't unlock if it's one of only 2 locked
      if (locked.length <= 2) return;
      locked = locked.filter(k => k !== key);
    } else {
      if (locked.length >= 2) {
        // Remove oldest locked key, keep newest, and add new
        locked.shift();
      }
      locked.push(key);
    }
    this.arcState.locked = locked;
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();
    this.renderDiagramParamMapping();
  },

  // Set known preset
  setArcPreset(keys) {
    this.arcState.locked = [...keys];
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();
    this.renderDiagramParamMapping();
  },

  // Step to previous / next preset
  stepArcPreset(direction) {
    const currentId = this.getCurrentPresetId();
    let idx = this.arcState.presets.findIndex(p => p.id === currentId);
    if (idx === -1) idx = 0;
    idx = (idx + direction + this.arcState.presets.length) % this.arcState.presets.length;
    this.setArcPreset(this.arcState.presets[idx].keys);
  },

  getCurrentPresetId() {
    const [k1, k2] = this.arcState.locked;
    const match = this.arcState.presets.find(p => 
      (p.keys[0] === k1 && p.keys[1] === k2) || (p.keys[0] === k2 && p.keys[1] === k1)
    );
    return match ? match.id : null;
  },

  // Solve all 5 parameters from the 2 locked knowns
  solveArcEngine() {
    const locked = this.arcState.locked;
    const isLocked = (k) => locked.includes(k);

    // Helpers to get parameter names
    const pR = this.arcState.names.R;
    const pAng = this.arcState.names.theta;
    const pC = this.arcState.names.C;
    const pS = this.arcState.names.S;
    const pL = this.arcState.names.L;

    // Parse input values for locked keys
    const parseDimVal = (str, defInches) => {
      if (!str) return defInches;
      if (typeof MathEngine !== 'undefined' && MathEngine.parseDimension) {
        const p = MathEngine.parseDimension(str);
        if (!isNaN(p) && p > 0) return p;
      }
      const n = parseFloat(str);
      return !isNaN(n) && n > 0 ? n : defInches;
    };

    const parseAngleVal = (str, defDeg) => {
      if (!str) return defDeg;
      const clean = str.replace(/°/g, '').replace(/deg/g, '').trim();
      const n = parseFloat(clean);
      return !isNaN(n) && n > 0 && n < 360 ? n : defDeg;
    };

    // Update locked values from inputs
    if (isLocked('R')) this.arcState.values.R = parseDimVal(this.arcState.inputs.R, 120);
    if (isLocked('theta')) this.arcState.values.theta = parseAngleVal(this.arcState.inputs.theta, 90);
    if (isLocked('C')) this.arcState.values.C = parseDimVal(this.arcState.inputs.C, 169.7056);
    if (isLocked('S')) this.arcState.values.S = parseDimVal(this.arcState.inputs.S, 35.1472);
    if (isLocked('L')) this.arcState.values.L = parseDimVal(this.arcState.inputs.L, 188.4956);

    let R = this.arcState.values.R;
    let theta = this.arcState.values.theta;
    let C = this.arcState.values.C;
    let S = this.arcState.values.S;
    let L = this.arcState.values.L;

    let formR = '', formTheta = '', formC = '', formS = '', formL = '';

    // CASE 1: Known R & L (Radius & Arc Length)
    if (isLocked('R') && isLocked('L')) {
      theta = (L / R) * (180 / Math.PI);
      const halfRad = (L / (2 * R));
      C = 2 * R * Math.sin(halfRad);
      S = R - R * Math.cos(halfRad);

      formTheta = `${pL} / ${pR} * 180° / pi()`;
      formC = `2 * ${pR} * sin(${pL} / (2 * ${pR}) * 180° / pi())`;
      formS = `${pR} - ${pR} * cos(${pL} / (2 * ${pR}) * 180° / pi())`;
    }
    // CASE 2: Known R & theta (Radius & Angle)
    else if (isLocked('R') && isLocked('theta')) {
      const rad = (theta * Math.PI) / 180;
      L = R * rad;
      C = 2 * R * Math.sin(rad / 2);
      S = R - R * Math.cos(rad / 2);

      formL = `${pR} * ${pAng} * pi() / 180°`;
      formC = `2 * ${pR} * sin(${pAng} / 2)`;
      formS = `${pR} - ${pR} * cos(${pAng} / 2)`;
    }
    // CASE 3: Known R & C (Radius & Chord)
    else if (isLocked('R') && isLocked('C')) {
      if (C > 2 * R) C = 2 * R - 0.01;
      const halfRad = Math.asin(C / (2 * R));
      theta = 2 * halfRad * (180 / Math.PI);
      L = R * 2 * halfRad;
      S = R - Math.sqrt(Math.max(0, R * R - (C / 2) * (C / 2)));

      formTheta = `2 * asin(${pC} / (2 * ${pR}))`;
      formL = `${pR} * 2 * asin(${pC} / (2 * ${pR})) * pi() / 180°`;
      formS = `${pR} - sqrt(${pR} ^ 2 - (${pC} / 2) ^ 2)`;
    }
    // CASE 4: Known R & S (Radius & Sagitta)
    else if (isLocked('R') && isLocked('S')) {
      if (S > 2 * R) S = 2 * R - 0.01;
      const cosVal = Math.max(-1, Math.min(1, (R - S) / R));
      const halfRad = Math.acos(cosVal);
      theta = 2 * halfRad * (180 / Math.PI);
      C = 2 * Math.sqrt(Math.max(0, 2 * R * S - S * S));
      L = R * 2 * halfRad;

      formTheta = `2 * acos((${pR} - ${pS}) / ${pR})`;
      formC = `2 * sqrt(2 * ${pR} * ${pS} - ${pS} ^ 2)`;
      formL = `${pR} * 2 * acos((${pR} - ${pS}) / ${pR}) * pi() / 180°`;
    }
    // CASE 5: Known C & S (Chord & Sagitta / Arch)
    else if (isLocked('C') && isLocked('S')) {
      R = (C * C + 4 * S * S) / (8 * S);
      const halfRad = Math.asin(Math.min(1, (C / 2) / R));
      theta = 2 * halfRad * (180 / Math.PI);
      L = R * 2 * halfRad;

      formR = `(${pC} ^ 2 + 4 * ${pS} ^ 2) / (8 * ${pS})`;
      formTheta = `2 * asin((${pC} / 2) / ((${pC} ^ 2 + 4 * ${pS} ^ 2) / (8 * ${pS})))`;
      formL = `((${pC} ^ 2 + 4 * ${pS} ^ 2) / (8 * ${pS})) * (2 * asin((${pC} / 2) / ((${pC} ^ 2 + 4 * ${pS} ^ 2) / (8 * ${pS})))) * pi() / 180°`;
    }
    // CASE 6: Known theta & C (Angle & Chord)
    else if (isLocked('theta') && isLocked('C')) {
      const rad = (theta * Math.PI) / 180;
      R = (C / 2) / Math.sin(rad / 2);
      L = R * rad;
      S = R * (1 - Math.cos(rad / 2));

      formR = `(${pC} / 2) / sin(${pAng} / 2)`;
      formL = `((${pC} / 2) / sin(${pAng} / 2)) * ${pAng} * pi() / 180°`;
      formS = `((${pC} / 2) / sin(${pAng} / 2)) * (1 - cos(${pAng} / 2))`;
    }
    // CASE 7: Known theta & S (Angle & Sagitta)
    else if (isLocked('theta') && isLocked('S')) {
      const rad = (theta * Math.PI) / 180;
      R = S / (1 - Math.cos(rad / 2));
      C = 2 * R * Math.sin(rad / 2);
      L = R * rad;

      formR = `${pS} / (1 - cos(${pAng} / 2))`;
      formC = `2 * (${pS} / (1 - cos(${pAng} / 2))) * sin(${pAng} / 2)`;
      formL = `(${pS} / (1 - cos(${pAng} / 2))) * ${pAng} * pi() / 180°`;
    }
    // CASE 8: Known theta & L (Angle & Arc Length)
    else if (isLocked('theta') && isLocked('L')) {
      const rad = (theta * Math.PI) / 180;
      R = L / rad;
      C = 2 * R * Math.sin(rad / 2);
      S = R * (1 - Math.cos(rad / 2));

      formR = `${pL} / (${pAng} * pi() / 180°)`;
      formC = `2 * (${pL} / (${pAng} * pi() / 180°)) * sin(${pAng} / 2)`;
      formS = `(${pL} / (${pAng} * pi() / 180°)) * (1 - cos(${pAng} / 2))`;
    }
    // CASE 9: Known C & L (Chord & Arc Length)
    else if (isLocked('C') && isLocked('L')) {
      S = Math.sqrt(Math.max(0, 3 * C * (L - C) / 8));
      R = (C * C + 4 * S * S) / (8 * Math.max(0.1, S));
      theta = (L / R) * (180 / Math.PI);

      formS = `sqrt(3 * ${pC} * (${pL} - ${pC}) / 8)`;
      formR = `(${pC} ^ 2 + 4 * ${pS} ^ 2) / (8 * ${pS})`;
      formTheta = `${pL} / ${pR} * 180° / pi()`;
    }
    // CASE 10: Known S & L (Sagitta & Arc Length)
    else if (isLocked('S') && isLocked('L')) {
      C = Math.sqrt(Math.max(0, 4 * Math.pow(L - S / 3, 2) / 4 - 4 * S * S));
      R = (C * C + 4 * S * S) / (8 * S);
      theta = (L / R) * (180 / Math.PI);

      formC = `sqrt(4 * (${pL} - ${pS} / 3) ^ 2 - 4 * ${pS} ^ 2)`;
      formR = `(${pC} ^ 2 + 4 * ${pS} ^ 2) / (8 * ${pS})`;
      formTheta = `${pL} / ${pR} * 180° / pi()`;
    }

    this.arcState.values.R = R;
    this.arcState.values.theta = theta;
    this.arcState.values.C = C;
    this.arcState.values.S = S;
    this.arcState.values.L = L;

    this.arcState.formulas.R = formR;
    this.arcState.formulas.theta = formTheta;
    this.arcState.formulas.C = formC;
    this.arcState.formulas.S = formS;
    this.arcState.formulas.L = formL;
  },

  // Render the Clean Interactive Arc Diagram with Linework Highlighting for Known Parameters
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
  },

  // Render the Clean Mapping Parameters & Formulas list (Label Only on Button, No Text Field)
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

  // Render the Parameter Fields merged directly into the Red Box Area below the Interactive Diagram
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
  },

  // Update formula snippets without losing input focus
  updateFormulaSnippetsOnly() {
    const locked = this.arcState.locked;
    const isLocked = k => locked.includes(k);

    this.arcState.paramList.forEach(p => {
      if (!isLocked(p.key)) {
        const formula = this.arcState.formulas[p.key];
        const row = document.querySelector(`.arc-param-row:has([data-key="${p.key}"])`);
        if (row) {
          const code = row.querySelector('.formula-syntax-code');
          const copyBtn = row.querySelector('.btn-copy-param-formula');
          if (code) code.textContent = `= ${formula}`;
          if (copyBtn) copyBtn.dataset.formula = formula;
        }
      }
    });
  },

  activeMainTab: 'geometry',
  activeGeomSub: 'arc',
  activeCatFilter: 'all',

  // Arc default parameters & interactive state
  arc: {
    knowns: ['c', 'h'], // Active 2 known parameters: 'c', 'h', 'R', 's', 'theta'
    c: 72,              // 6'-0"
    h: 18,              // 1'-6"
    radius: 45,         // 3'-9"
    angle: 106.26,      // 106.26 deg
    length: 83.45,      // 6'-11 7/16"
    d: 27               // R - h = 2'-3"
  },

  setArcKnown(p) {
    if (!['c', 'h', 'R', 's', 'theta'].includes(p)) return;
    if (this.arc.knowns.includes(p)) {
      // If already known, keep it
      return;
    }
    // Shift oldest out, add new known
    this.arc.knowns = [this.arc.knowns[1], p];
    this.renderArcInputs();
    this.solveArc();
  },

  setArcKnownPair(p1, p2) {
    if (p1 === p2) return;
    this.arc.knowns = [p1, p2];
    this.renderArcInputs();
    this.solveArc();
  },


  // Triangle default parameters
  tri: {
    mode: 'base_height',
    base: 144,      // 12'-0"
    height: 48,     // 4'-0"
    hyp: 151.79,
    angle: 18.43,
    pitch: 4
  },

  // Polygon default parameters
  poly: {
    mode: 'sides_radius',
    sides: 6,
    radius: 36,     // 3'-0"
    sideLen: 36,
    apothem: 31.18
  },

  // Stairs default parameters
  stairs: {
    totalRise: 108, // 9'-0"
    maxRiser: 7.75
  },

  // Arrays default parameters
  arrays: {
    length: 144,    // 12'-0"
    targetSpacing: 16,
    margin: 2
  },

  // Comprehensive Formula Database (28 Essential Formulas)
  formulas: [
    {
      id: 'simple-if',
      title: 'Simple IF Conditional',
      category: 'conditional',
      syntax: 'if(Width > 6\', 2\' 6", 1\' 8")',
      desc: 'Evaluates a condition and returns the first value if true, second value if false.',
      example: 'if(Length < 900 mm, 500 mm, 1000 mm)',
      rule: 'Target parameter type must match the return type (Length, Integer, etc.).'
    },
    {
      id: 'nested-if',
      title: 'Nested Multi-Branch IF',
      category: 'conditional',
      syntax: 'if(Load > 100, 12", if(Load > 50, 10", 8"))',
      desc: 'Tests multiple thresholds sequentially from highest to lowest.',
      example: 'if(Width > 10\', 4, if(Width > 6\', 3, 2))',
      rule: 'Make sure every opened "if(" has a matching closing ")" at the end.'
    },
    {
      id: 'logical-and',
      title: 'Logical AND (Multiple True Conditions)',
      category: 'conditional',
      syntax: 'if(and(Width > 3\', Height > 7\'), 1, 0)',
      desc: 'Returns true only if ALL comma-separated conditions inside and() are met.',
      example: 'if(and(GlassWidth > 2\', GlassHeight > 5\'), "Tempered", "Standard")',
      rule: 'Revit uses function syntax: and(condition1, condition2).'
    },
    {
      id: 'logical-or',
      title: 'Logical OR (Any Condition True)',
      category: 'conditional',
      syntax: 'if(or(IsCorner, IsEnd), PostThickness * 2, PostThickness)',
      desc: 'Returns true if AT LEAST ONE condition inside or() is met.',
      example: 'if(or(Width > 8\', Height > 9\'), 1 < 2, 1 > 2)',
      rule: 'Supports two or more conditions: or(cond1, cond2, cond3).'
    },
    {
      id: 'logical-not',
      title: 'Logical NOT (Invert Condition)',
      category: 'conditional',
      syntax: 'if(not(ShowHardware), 0", 1.5")',
      desc: 'Inverts a boolean check or Yes/No parameter state.',
      example: 'HideTrim = not(ShowTrim)',
      rule: 'Can wrap direct parameters: not(ParamName).'
    },
    {
      id: 'less-than-equal',
      title: 'Less Than or Equal (<=) Workaround',
      category: 'conditional',
      syntax: 'if(not(Width > 4\'), "Single Door", "Double Door")',
      desc: 'Revit does NOT have a <= operator. Use not(A > B) to achieve <=.',
      example: 'if(not(Length > 10\'), 2, 3)',
      rule: 'Critical: Revit syntax rejects "<=" and ">=" as illegal operators.'
    },
    {
      id: 'greater-than-equal',
      title: 'Greater Than or Equal (>=) Workaround',
      category: 'conditional',
      syntax: 'if(not(Width < 3\'), 1 < 2, 1 > 2)',
      desc: 'Revit does NOT have a >= operator. Use not(A < B) to achieve >=.',
      example: 'if(not(Height < 8\'), "Transom Required", "Standard Header")',
      rule: 'Write not(A < B) instead of A >= B.'
    },
    {
      id: 'clamp-min-max',
      title: 'Safe Min-Max Clamping Rule',
      category: 'conditional',
      syntax: 'if(UserVal < MinVal, MinVal, if(UserVal > MaxVal, MaxVal, UserVal))',
      desc: 'Prevents family breaking by clamping user input within safe fabrication bounds.',
      example: 'if(Width < 2\', 2\', if(Width > 10\', 10\', Width))',
      rule: 'Essential for public content to keep families from breaking when over-flexed.'
    },
    {
      id: 'yesno-always-true',
      title: 'Force Yes/No Permanently Checked',
      category: 'yesno',
      syntax: '1 < 2',
      desc: 'Locks a Yes/No parameter so it is always checked and grayed out.',
      example: 'In Yes/No formula field: 1 < 2',
      rule: 'Standard Revit convention for read-only True.'
    },
    {
      id: 'yesno-always-false',
      title: 'Force Yes/No Permanently Unchecked',
      category: 'yesno',
      syntax: '1 > 2',
      desc: 'Locks a Yes/No parameter so it is always unchecked and grayed out.',
      example: 'In Yes/No formula field: 1 > 2',
      rule: 'Standard Revit convention for read-only False.'
    },
    {
      id: 'yesno-dimension-driven',
      title: 'Dimension-Driven Visibility',
      category: 'yesno',
      syntax: 'Width > 4\'',
      desc: 'Automatically checks the Yes/No box if dimension exceeds threshold.',
      example: 'ShowCenterMullion = Width > 48"',
      rule: 'No "if()" required; writing the comparison directly evaluates to Yes/No.'
    },
    {
      id: 'yesno-inverted',
      title: 'Inverted Yes/No Toggle',
      category: 'yesno',
      syntax: 'not(ShowExteriorTrim)',
      desc: 'Makes one checkbox the exact opposite of another.',
      example: 'ShowInteriorOnly = not(ShowBothSides)',
      rule: 'Eliminates redundant user clicks in family type dialog.'
    },
    {
      id: 'units-length-to-number',
      title: 'Fix: Length to Unitless Number',
      category: 'units',
      syntax: 'LengthParameter / 1\'',
      desc: 'Strips length units to prevent "Inconsistent Units" when storing into Integer/Number.',
      example: 'NumBays = round(TotalLength / 1\')',
      rule: 'Use Length / 1\' for Imperial or Length / 1mm for Metric.'
    },
    {
      id: 'units-area-to-number',
      title: 'Fix: Area to Unitless Number',
      category: 'units',
      syntax: 'AreaParameter / (1\' * 1\')',
      desc: 'Strips area units (SF or m²) for material cost or tile count formulas.',
      example: 'TileBoxes = roundup(FloorArea / (1\' * 1\') / 20)',
      rule: 'Revit requires dividing by unit area (1\' * 1\') or 1 SF.'
    },
    {
      id: 'units-volume-to-number',
      title: 'Fix: Volume to Unitless Number',
      category: 'units',
      syntax: 'VolumeParameter / (1\' * 1\' * 1\')',
      desc: 'Strips volume units (CF or m³) for truckload or weight calculations.',
      example: 'ConcreteYards = Volume / (1\' * 1\' * 1\') / 27',
      rule: 'Divide by (1\' * 1\' * 1\') or 1 CF.'
    },
    {
      id: 'units-number-to-length',
      title: 'Fix: Unitless Number to Length',
      category: 'units',
      syntax: 'NumberParameter * 1\'',
      desc: 'Converts an integer or decimal factor into a valid Revit Length dimension.',
      example: 'StepRise = StepIndex * 7.5"',
      rule: 'Multiply by standard unit dimension (1\', 1", 1mm).'
    },
    {
      id: 'round-standard',
      title: 'Standard Round (Nearest Integer)',
      category: 'rounding',
      syntax: 'round(Length / 1\')',
      desc: 'Rounds half-up to the nearest whole integer.',
      example: 'round(2.6) = 3, round(2.4) = 2',
      rule: 'Argument inside round() must be unitless.'
    },
    {
      id: 'round-up',
      title: 'Round Up (Ceiling / Material Orders)',
      category: 'rounding',
      syntax: 'roundup(TotalItems / 10)',
      desc: 'Always rounds up to the next highest integer (ordering sheets, boxes, studs).',
      example: 'StudsCount = roundup(WallLength / 16") + 1',
      rule: 'Essential for estimating to ensure you never run short on materials.'
    },
    {
      id: 'round-down',
      title: 'Round Down (Floor / Maximum Fit)',
      category: 'rounding',
      syntax: 'rounddown(RoomLength / DeskWidth)',
      desc: 'Always rounds down to the nearest integer below (how many fit).',
      example: 'rounddown(AvailableSpan / BayWidth)',
      rule: 'Guarantees elements do not overflow the bounding enclosure.'
    },
    {
      id: 'round-to-increment',
      title: 'Round to Nearest Increment (1/8", 1", 50mm)',
      category: 'rounding',
      syntax: 'round(Dimension / Increment) * Increment',
      desc: 'Snaps any floating parametric dimension to a modular manufacturing increment.',
      example: 'round(PanelWidth / 0.125") * 0.125"',
      rule: 'Works for 1/16", 1/8", 1/4", 1", or metric 50mm modules.'
    },
    {
      id: 'math-pi-circumference',
      title: 'Pi () & Circumference',
      category: 'rounding',
      syntax: '2 * pi() * Radius',
      desc: 'Calculates perimeter of a circular element.',
      example: 'Circumference = pi() * Diameter',
      rule: 'pi() requires empty parentheses in Revit.'
    },
    {
      id: 'math-sqrt-pythagoras',
      title: 'Square Root & Pythagoras',
      category: 'rounding',
      syntax: 'sqrt(Width ^ 2 + Height ^ 2)',
      desc: 'Calculates the diagonal / hypotenuse of two perpendicular dimensions.',
      example: 'Diagonal = sqrt(Length ^ 2 + Width ^ 2)',
      rule: 'Revit recognizes Length ^ 2 as Area, and sqrt(Area) returns Length.'
    },
    {
      id: 'trig-slope-angle',
      title: 'Roof Pitch to Slope Angle (atan)',
      category: 'trig',
      syntax: 'atan(Rise / Run)',
      desc: 'Converts rise over run into an Angle parameter in degrees.',
      example: 'SlopeAngle = atan(6" / 12")',
      rule: 'Revit evaluates all trigonometric functions in degrees, not radians.'
    },
    {
      id: 'trig-height-from-angle',
      title: 'Height from Run & Slope Angle (tan)',
      category: 'trig',
      syntax: 'Run * tan(SlopeAngle)',
      desc: 'Calculates vertical rise given horizontal distance and roof/ramp angle.',
      example: 'Rise = 12\' * tan(SlopeAngle)',
      rule: 'SlopeAngle must be of parameter type "Angle".'
    },
    {
      id: 'trig-hyp-from-cos',
      title: 'Rafter Length from Run & Angle (cos)',
      category: 'trig',
      syntax: 'Run / cos(SlopeAngle)',
      desc: 'Calculates true sloped rafter or stringer hypotenuse length.',
      example: 'RafterLength = HalfSpan / cos(RoofPitchAngle)',
      rule: 'cos(0°) = 1, cos(90°) = 0; guard against 90° division.'
    },
    {
      id: 'array-safety-count',
      title: 'Break-Proof Array Count (Never < 2)',
      category: 'safety',
      syntax: 'if(round(Length / Spacing) < 2, 2, round(Length / Spacing))',
      desc: 'Prevents Revit family breakdown error: arrays break when count is less than 2.',
      example: 'Array_Count = if(Calc_Count < 2, 2, Calc_Count)',
      rule: 'Most famous Revit family bug fix from Paul Aubin & Klaus Munkholm.'
    },
    {
      id: 'array-even-spacing',
      title: 'Actual Even Spacing Between Elements',
      category: 'safety',
      syntax: '(Length - (2 * EndOffset)) / (ArrayCount - 1)',
      desc: 'Calculates exact center-to-center spacing across an array with end margins.',
      example: 'Spacing = (TotalLength - 4") / (MullionCount - 1)',
      rule: 'Divide by (ArrayCount - 1) for interior intervals between end posts.'
    },
    {
      id: 'strings-conditional-label',
      title: 'Conditional Text / String Label',
      category: 'strings',
      syntax: 'if(FireRated, "1-HOUR RATED", "NON-RATED")',
      desc: 'Dynamically updates text schedules or callouts based on Yes/No parameters.',
      example: 'if(Width > 3\', "Type B - Wide", "Type A - Standard")',
      rule: 'Text values inside formulas must be wrapped in double quotes "".'
    }
  ],

  init() {
    if (this.isInitialized) {
      this.render();
      return;
    }
    this.isInitialized = true;

    this.bindEvents();
    this.solveArcEngine();
    this.renderArcWheel();
    this.renderArcTable();
    this.renderDiagramParamMapping();
    this.solveTriangle();
    this.solvePolygon();
    this.solveStairs();
    this.solveArrays();
    this.renderCheatSheet();
    RevitPatGen.init();
  },

  bindEvents() {
    // 1. Main Nav Tabs
    document.querySelectorAll('.revit-nav-tab').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = btn.dataset.revitTab;
        this.activeMainTab = tab;
        document.querySelectorAll('.revit-nav-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        document.querySelectorAll('.revit-tab-content').forEach(c => c.style.display = 'none');
        const target = document.getElementById(`revitTab-${tab}`);
        if (target) target.style.display = 'block';
        if (tab === 'patgen') {
          RevitPatGen.init();
        }

        if (tab === 'geometry') this.renderGeomSub();
      });
    });

    // 2. Geometry Sub-nav Pills
    document.querySelectorAll('.revit-subpill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sub = btn.dataset.geomSub;
        this.activeGeomSub = sub;
        document.querySelectorAll('.revit-subpill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        document.querySelectorAll('.geom-sub-section').forEach(s => s.style.display = 'none');
        const target = document.getElementById(`geomSec-${sub}`);
        if (target) target.style.display = 'block';

        this.renderGeomSub();
      });
    });

    // 3. Arc Solvers Inputs & Listeners
    const arcMode = document.getElementById('arcSolveMode');
    if (arcMode) {
      arcMode.addEventListener('change', (e) => {
        const parts = arcMode.value.split('_');
        if (parts.length === 2) {
          this.setArcKnownPair(parts[0], parts[1]);
        }
      });
    }

    // Parameter name mapping inputs (live sync to diagram)
    ['paramArcChord', 'paramArcRise', 'paramArcRadius', 'paramArcAngle', 'paramArcLength'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => {
        this.solveArc();
      });
    });

    // Known Parameter Selector Pills (c, h, R, s, theta)
    document.querySelectorAll('.arc-param-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const p = btn.dataset.p;
        this.setArcKnown(p);
      });
    });

    // 4. Triangle Solvers Inputs & Listeners
    const triMode = document.getElementById('triSolveMode');
    if (triMode) {
      triMode.addEventListener('change', (e) => {
        this.tri.mode = triMode.value;
        this.renderTriInputs();
        this.solveTriangle();
      });
    }

    ['paramTriBase', 'paramTriHeight', 'paramTriHyp', 'paramTriAngle', 'paramTriPitch'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.solveTriangle());
    });

    // 5. Polygon Solvers
    const polyMode = document.getElementById('polySolveMode');
    if (polyMode) {
      polyMode.addEventListener('change', () => {
        this.poly.mode = polyMode.value;
        this.renderPolyInputs();
        this.solvePolygon();
      });
    }
    ['paramPolySides', 'paramPolyRadius', 'paramPolySideLen', 'paramPolyApothem'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.solvePolygon());
    });

    // 6. Stairs Solvers
    ['paramStairTotalRise', 'paramStairMaxRiser', 'paramStairRiserCount', 'paramStairActualRiser', 'paramStairTreadRun'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.solveStairs());
    });

    // 7. Arrays Solvers
    ['paramArrayLength', 'paramArraySpacing', 'paramArrayMargin', 'testArrayLength', 'testArraySpacing', 'testArrayMargin'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.solveArrays());
    });

    // 8. Cheat Sheet Search & Filter Pills
    const searchInput = document.getElementById('revitFormulaSearch');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.filterCheatSheet();
      });
    }

    const clearSearch = document.getElementById('revitSearchClearBtn');
    if (clearSearch) {
      clearSearch.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          this.filterCheatSheet();
        }
      });
    }

    document.querySelectorAll('.revit-filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.revit-filter-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeCatFilter = btn.dataset.cat || 'all';
        this.filterCheatSheet();
      });
    });

    this.renderArcInputs();
    this.renderTriInputs();
    this.renderPolyInputs();
    this.renderStairsInputs();
  },

  renderGeomSub() {
    if (this.activeGeomSub === 'arc') {
      this.solveArcEngine();
      this.renderArcWheel();
      this.renderArcTable();
      this.renderDiagramParamMapping();
    }
    else if (this.activeGeomSub === 'triangle') this.solveTriangle();
    else if (this.activeGeomSub === 'polygon') this.solvePolygon();
    else if (this.activeGeomSub === 'stairs') this.solveStairs();
  },

  // --------------------------------------------------------------------------
  // ARC GEOMETRY SOLVER (Full Round Circle Diagram & All 10 Known Pairs)
  // --------------------------------------------------------------------------
  renderArcInputs() {
    const container = document.getElementById('arcTestInputs');
    if (!container) return;

    const [k1, k2] = this.arc.knowns;
    const pChord = document.getElementById('paramArcChord')?.value.trim() || 'Width';
    const pRise = document.getElementById('paramArcRise')?.value.trim() || 'Rise';
    const pRadius = document.getElementById('paramArcRadius')?.value.trim() || 'Radius';
    const pAngle = document.getElementById('paramArcAngle')?.value.trim() || 'ArcAngle';
    const pLength = document.getElementById('paramArcLength')?.value.trim() || 'ArcLength';

    const getFieldInfo = (key) => {
      switch (key) {
        case 'c': return { id: 'testArcChord', label: `Known Chord (c) [${pChord}]:`, def: "6' 0\"", isAngle: false };
        case 'h': return { id: 'testArcRise', label: `Known Rise / Sagitta (h) [${pRise}]:`, def: "1' 6\"", isAngle: false };
        case 'R': return { id: 'testArcRadius', label: `Known Radius (R) [${pRadius}]:`, def: "3' 9\"", isAngle: false };
        case 's': return { id: 'testArcLength', label: `Known Arc Length (s) [${pLength}]:`, def: "6' 11 7/16\"", isAngle: false };
        case 'theta': return { id: 'testArcAngle', label: `Known Central Angle (θ) [${pAngle}]:`, def: "106.26", isAngle: true };
      }
    };

    const f1 = getFieldInfo(k1);
    const f2 = getFieldInfo(k2);

    container.innerHTML = `
      <div class="input-field">
        <label class="fluent-label">${f1.label}</label>
        <input type="${f1.isAngle ? 'number' : 'text'}" id="${f1.id}" class="fluent-input" value="${f1.def}" ${f1.isAngle ? 'step="0.1" min="1" max="359"' : ''}>
      </div>
      <div class="input-field">
        <label class="fluent-label">${f2.label}</label>
        <input type="${f2.isAngle ? 'number' : 'text'}" id="${f2.id}" class="fluent-input" value="${f2.def}" ${f2.isAngle ? 'step="0.1" min="1" max="359"' : ''}>
      </div>
    `;

    // Update Pills Bar active states
    document.querySelectorAll('.arc-param-pill').forEach(btn => {
      const p = btn.dataset.p;
      if (this.arc.knowns.includes(p)) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update Dropdown if present
    const arcMode = document.getElementById('arcSolveMode');
    if (arcMode) {
      const sortedPair = [k1, k2].sort().join('_');
      for (let i = 0; i < arcMode.options.length; i++) {
        const optVal = arcMode.options[i].value;
        const optSorted = optVal.split('_').sort().join('_');
        if (optSorted === sortedPair) {
          arcMode.selectedIndex = i;
          break;
        }
      }
    }

    // Update Known Badge
    const badge = document.getElementById('arcKnownBadge');
    if (badge) {
      badge.textContent = `Known: ${k1} + ${k2}`;
    }

    container.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => this.solveArc());
    });
  },

  solveArc() {
    const pChord = document.getElementById('paramArcChord')?.value.trim() || 'Width';
    const pRise = document.getElementById('paramArcRise')?.value.trim() || 'Rise';
    const pRadius = document.getElementById('paramArcRadius')?.value.trim() || 'Radius';
    const pAngle = document.getElementById('paramArcAngle')?.value.trim() || 'ArcAngle';
    const pLength = document.getElementById('paramArcLength')?.value.trim() || 'ArcLength';

    const parseDim = (val, def) => {
      if (!val) return def;
      if (typeof MathEngine !== 'undefined' && MathEngine.parseDimension) {
        const parsed = MathEngine.parseDimension(val);
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
      const num = parseFloat(val);
      return !isNaN(num) && num > 0 ? num : def;
    };

    const [k1, k2] = this.arc.knowns;
    const pairSet = new Set([k1, k2]);

    let c = 72, h = 18, R = 45, thetaDeg = 106.26, s = 83.45, d = 27;

    // Helper to read inputs
    const readVal = (k, def) => {
      switch (k) {
        case 'c': return parseDim(document.getElementById('testArcChord')?.value, def);
        case 'h': return parseDim(document.getElementById('testArcRise')?.value, def);
        case 'R': return parseDim(document.getElementById('testArcRadius')?.value, def);
        case 's': return parseDim(document.getElementById('testArcLength')?.value, def);
        case 'theta': {
          const val = parseFloat(document.getElementById('testArcAngle')?.value);
          return (!isNaN(val) && val > 0 && val < 360) ? val : def;
        }
      }
      return def;
    };

    if (pairSet.has('c') && pairSet.has('h')) {
      c = readVal('c', 72);
      h = readVal('h', 18);
      R = (c * c + 4 * h * h) / (8 * h);
      d = R - h;
      const halfAngleRad = Math.asin(Math.min(1.0, (c / 2) / R));
      thetaDeg = (2 * halfAngleRad * 180) / Math.PI;
      s = (thetaDeg / 360) * 2 * Math.PI * R;
    } else if (pairSet.has('c') && pairSet.has('R')) {
      c = readVal('c', 72);
      R = readVal('R', 45);
      if (R < c / 2) R = c / 2 + 0.01;
      d = Math.sqrt(Math.max(0, R * R - Math.pow(c / 2, 2)));
      h = R - d;
      const halfAngleRad = Math.asin(Math.min(1.0, (c / 2) / R));
      thetaDeg = (2 * halfAngleRad * 180) / Math.PI;
      s = (thetaDeg / 360) * 2 * Math.PI * R;
    } else if (pairSet.has('R') && pairSet.has('h')) {
      R = readVal('R', 45);
      h = readVal('h', 18);
      if (h > 2 * R) h = 2 * R - 0.01;
      d = R - h;
      c = 2 * Math.sqrt(Math.max(0, 2 * R * h - h * h));
      const halfAngleRad = Math.asin(Math.min(1.0, (c / 2) / R));
      thetaDeg = (2 * halfAngleRad * 180) / Math.PI;
      s = (thetaDeg / 360) * 2 * Math.PI * R;
    } else if (pairSet.has('R') && pairSet.has('theta')) {
      R = readVal('R', 45);
      thetaDeg = readVal('theta', 106.26);
      const thetaRad = (thetaDeg * Math.PI) / 180;
      c = 2 * R * Math.sin(thetaRad / 2);
      h = R * (1 - Math.cos(thetaRad / 2));
      d = R * Math.cos(thetaRad / 2);
      s = (thetaDeg / 360) * 2 * Math.PI * R;
    } else if (pairSet.has('c') && pairSet.has('theta')) {
      c = readVal('c', 72);
      thetaDeg = readVal('theta', 106.26);
      const thetaRad = (thetaDeg * Math.PI) / 180;
      R = (c / 2) / Math.sin(thetaRad / 2);
      h = R * (1 - Math.cos(thetaRad / 2));
      d = R * Math.cos(thetaRad / 2);
      s = (thetaDeg / 360) * 2 * Math.PI * R;
    } else if (pairSet.has('R') && pairSet.has('s')) {
      R = readVal('R', 45);
      s = readVal('s', 83.45);
      const thetaRad = s / R;
      thetaDeg = (thetaRad * 180) / Math.PI;
      c = 2 * R * Math.sin(thetaRad / 2);
      h = R * (1 - Math.cos(thetaRad / 2));
      d = R * Math.cos(thetaRad / 2);
    } else if (pairSet.has('s') && pairSet.has('theta')) {
      s = readVal('s', 83.45);
      thetaDeg = readVal('theta', 106.26);
      const thetaRad = (thetaDeg * Math.PI) / 180;
      R = s / thetaRad;
      c = 2 * R * Math.sin(thetaRad / 2);
      h = R * (1 - Math.cos(thetaRad / 2));
      d = R * Math.cos(thetaRad / 2);
    } else if (pairSet.has('h') && pairSet.has('theta')) {
      h = readVal('h', 18);
      thetaDeg = readVal('theta', 106.26);
      const thetaRad = (thetaDeg * Math.PI) / 180;
      R = h / (1 - Math.cos(thetaRad / 2));
      c = 2 * R * Math.sin(thetaRad / 2);
      d = R * Math.cos(thetaRad / 2);
      s = (thetaDeg / 360) * 2 * Math.PI * R;
    } else if (pairSet.has('c') && pairSet.has('s')) {
      c = readVal('c', 72);
      s = readVal('s', 83.45);
      if (s < c) s = c * 1.05;
      h = Math.sqrt(Math.max(0, 3 * c * (s - c) / 8));
      R = (c * c + 4 * h * h) / (8 * h);
      d = R - h;
      thetaDeg = (s / (2 * Math.PI * R)) * 360;
    } else if (pairSet.has('h') && pairSet.has('s')) {
      h = readVal('h', 18);
      s = readVal('s', 83.45);
      c = Math.sqrt(Math.max(0, s * s - (16.0 / 3.0) * h * h));
      R = (c * c + 4 * h * h) / (8 * h);
      d = R - h;
      thetaDeg = (s / (2 * Math.PI * R)) * 360;
    }

    this.arc.c = c;
    this.arc.h = h;
    this.arc.radius = R;
    this.arc.angle = thetaDeg;
    this.arc.length = s;
    this.arc.d = d;

    // Formatting helper
    const fmt = (inches) => {
      if (typeof MathEngine !== 'undefined' && MathEngine.formatFeetInchesExact) {
        return MathEngine.formatFeetInchesExact(inches);
      }
      return inches.toFixed(2) + '"';
    };

    // Update Results Summary
    const resultsEl = document.getElementById('arcResultsSummary');
    if (resultsEl) {
      resultsEl.innerHTML = `
        <div class="result-chip"><span class="result-chip-label">c (Chord):</span> <span class="result-chip-val">${fmt(c)}</span></div>
        <div class="result-chip"><span class="result-chip-label">h (Rise):</span> <span class="result-chip-val">${fmt(h)}</span></div>
        <div class="result-chip"><span class="result-chip-label">R (Radius):</span> <span class="result-chip-val">${fmt(R)}</span></div>
        <div class="result-chip"><span class="result-chip-label">s (Arc Length):</span> <span class="result-chip-val">${fmt(s)}</span></div>
        <div class="result-chip"><span class="result-chip-label">θ (Angle):</span> <span class="result-chip-val">${thetaDeg.toFixed(2)}°</span></div>
        <div class="result-chip"><span class="result-chip-label">d (R - h):</span> <span class="result-chip-val">${fmt(d)}</span></div>
      `;
    }

    // Render Full Round Circle Diagram matching the user reference image
    this.drawArcSvg(c, h, R, thetaDeg, s, d);

    // Generate Revit Formulas based on the active 2 knowns
    const listEl = document.getElementById('arcFormulasList');
    if (listEl) {
      const formulas = this.generateArcFormulas(k1, k2, pChord, pRise, pRadius, pAngle, pLength);
      listEl.innerHTML = formulas.map(f => `
        <div class="formula-card-item">
          <div class="formula-card-header">
            <span class="formula-param-name">
              ${f.param}
              <span class="param-type-badge">${f.type}</span>
            </span>
            <button type="button" class="btn-copy-formula" data-formula="${this.escapeHtml(f.formula)}">
              Copy Formula
            </button>
          </div>
          <div class="formula-code-box">
            <code class="formula-code-text">${this.escapeHtml(f.formula)}</code>
          </div>
          <p class="formula-note">${f.note}</p>
        </div>
      `).join('');

      listEl.querySelectorAll('.btn-copy-formula').forEach(btn => {
        btn.addEventListener('click', () => {
          this.copyFormula(btn.dataset.formula);
        });
      });
    }
  },

  generateArcFormulas(k1, k2, pChord, pRise, pRadius, pAngle, pLength) {
    const pair = new Set([k1, k2]);

    if (pair.has('c') && pair.has('h')) {
      return [
        {
          param: pRadius,
          type: 'Length',
          formula: `(${pChord} ^ 2 + 4 * ${pRise} ^ 2) / (8 * ${pRise})`,
          note: `Calculates Radius (${pRadius}) directly from Chord (${pChord}) and Rise (${pRise}).`
        },
        {
          param: pAngle,
          type: 'Angle',
          formula: `2 * asin((${pChord} / 2) / ${pRadius})`,
          note: `Calculates Central Angle (${pAngle}) in degrees.`
        },
        {
          param: pLength,
          type: 'Length',
          formula: `(${pAngle} / 360°) * 2 * pi() * ${pRadius}`,
          note: `Calculates Arc Length (${pLength}) from Angle and Radius.`
        },
        {
          param: `${pLength}_Direct`,
          type: 'Length (Huygens)',
          formula: `(8 * sqrt(${pChord} ^ 2 / 4 + ${pRise} ^ 2) - ${pChord}) / 3`,
          note: `Direct arc length without requiring an intermediate angle parameter.`
        }
      ];
    } else if (pair.has('c') && pair.has('R')) {
      return [
        {
          param: pRise,
          type: 'Length',
          formula: `${pRadius} - sqrt(${pRadius} ^ 2 - (${pChord} / 2) ^ 2)`,
          note: `Calculates Sagitta / Rise (${pRise}) from Radius (${pRadius}) and Chord (${pChord}).`
        },
        {
          param: pAngle,
          type: 'Angle',
          formula: `2 * asin((${pChord} / 2) / ${pRadius})`,
          note: `Calculates Central Angle (${pAngle}) in degrees.`
        },
        {
          param: pLength,
          type: 'Length',
          formula: `(${pAngle} / 360°) * 2 * pi() * ${pRadius}`,
          note: `Calculates Arc Length (${pLength}).`
        }
      ];
    } else if (pair.has('R') && pair.has('h')) {
      return [
        {
          param: pChord,
          type: 'Length',
          formula: `2 * sqrt(2 * ${pRadius} * ${pRise} - ${pRise} ^ 2)`,
          note: `Calculates Chord Span (${pChord}) from Radius (${pRadius}) and Rise (${pRise}).`
        },
        {
          param: pAngle,
          type: 'Angle',
          formula: `2 * acos((${pRadius} - ${pRise}) / ${pRadius})`,
          note: `Calculates Central Angle (${pAngle}) in degrees.`
        },
        {
          param: pLength,
          type: 'Length',
          formula: `(${pAngle} / 360°) * 2 * pi() * ${pRadius}`,
          note: `Calculates Arc Length (${pLength}).`
        }
      ];
    } else if (pair.has('R') && pair.has('theta')) {
      return [
        {
          param: pChord,
          type: 'Length',
          formula: `2 * ${pRadius} * sin(${pAngle} / 2)`,
          note: `Calculates Chord Span (${pChord}) from Radius (${pRadius}) and Central Angle (${pAngle}).`
        },
        {
          param: pRise,
          type: 'Length',
          formula: `${pRadius} * (1 - cos(${pAngle} / 2))`,
          note: `Calculates Rise (${pRise}) from Radius and Angle.`
        },
        {
          param: pLength,
          type: 'Length',
          formula: `(${pAngle} / 360°) * 2 * pi() * ${pRadius}`,
          note: `Calculates Arc Length (${pLength}).`
        }
      ];
    } else if (pair.has('c') && pair.has('theta')) {
      return [
        {
          param: pRadius,
          type: 'Length',
          formula: `(${pChord} / 2) / sin(${pAngle} / 2)`,
          note: `Calculates Radius (${pRadius}) from Chord (${pChord}) and Central Angle (${pAngle}).`
        },
        {
          param: pRise,
          type: 'Length',
          formula: `${pRadius} * (1 - cos(${pAngle} / 2))`,
          note: `Calculates Rise (${pRise}).`
        },
        {
          param: pLength,
          type: 'Length',
          formula: `(${pAngle} / 360°) * 2 * pi() * ${pRadius}`,
          note: `Calculates Arc Length (${pLength}).`
        }
      ];
    } else if (pair.has('R') && pair.has('s')) {
      return [
        {
          param: pAngle,
          type: 'Angle',
          formula: `(${pLength} / (2 * pi() * ${pRadius})) * 360°`,
          note: `Calculates Central Angle (${pAngle}) in degrees from Arc Length and Radius.`
        },
        {
          param: pChord,
          type: 'Length',
          formula: `2 * ${pRadius} * sin(${pAngle} / 2)`,
          note: `Calculates Chord Span (${pChord}).`
        },
        {
          param: pRise,
          type: 'Length',
          formula: `${pRadius} * (1 - cos(${pAngle} / 2))`,
          note: `Calculates Rise (${pRise}).`
        }
      ];
    } else if (pair.has('s') && pair.has('theta')) {
      return [
        {
          param: pRadius,
          type: 'Length',
          formula: `${pLength} / ((${pAngle} / 360°) * 2 * pi())`,
          note: `Calculates Radius (${pRadius}) from Arc Length and Central Angle.`
        },
        {
          param: pChord,
          type: 'Length',
          formula: `2 * ${pRadius} * sin(${pAngle} / 2)`,
          note: `Calculates Chord Span (${pChord}).`
        },
        {
          param: pRise,
          type: 'Length',
          formula: `${pRadius} * (1 - cos(${pAngle} / 2))`,
          note: `Calculates Rise (${pRise}).`
        }
      ];
    } else if (pair.has('h') && pair.has('theta')) {
      return [
        {
          param: pRadius,
          type: 'Length',
          formula: `${pRise} / (1 - cos(${pAngle} / 2))`,
          note: `Calculates Radius (${pRadius}) from Rise and Central Angle.`
        },
        {
          param: pChord,
          type: 'Length',
          formula: `2 * ${pRadius} * sin(${pAngle} / 2)`,
          note: `Calculates Chord Span (${pChord}).`
        },
        {
          param: pLength,
          type: 'Length',
          formula: `(${pAngle} / 360°) * 2 * pi() * ${pRadius}`,
          note: `Calculates Arc Length (${pLength}).`
        }
      ];
    } else {
      // Default c + s or h + s
      return [
        {
          param: pRadius,
          type: 'Length',
          formula: `(${pChord} ^ 2 + 4 * ${pRise} ^ 2) / (8 * ${pRise})`,
          note: `Calculates true Radius (${pRadius}).`
        },
        {
          param: pAngle,
          type: 'Angle',
          formula: `2 * asin((${pChord} / 2) / ${pRadius})`,
          note: `Calculates Central Angle (${pAngle}).`
        }
      ];
    }
  },

  drawArcSvg(c, h, R, angleDeg, s, d) {
    const wrapper = document.getElementById('arcSvgWrapper');
    if (!wrapper) return;

    // Viewbox sized for complete circle diagram: 340 x 300
    const vw = 340, vh = 300;
    const cx = 175, cy = 160;
    const rPx = 95; // Radius of full circle in px

    const pChord = document.getElementById('paramArcChord')?.value.trim() || 'Width';
    const pRise = document.getElementById('paramArcRise')?.value.trim() || 'Rise';
    const pRadius = document.getElementById('paramArcRadius')?.value.trim() || 'Radius';
    const pAngle = document.getElementById('paramArcAngle')?.value.trim() || 'ArcAngle';
    const pLength = document.getElementById('paramArcLength')?.value.trim() || 'ArcLength';

    // Format helper
    const fmt = (val) => {
      if (typeof MathEngine !== 'undefined' && MathEngine.formatFeetInchesExact) {
        return MathEngine.formatFeetInchesExact(val);
      }
      return val.toFixed(1) + '"';
    };

    // Calculate geometry in SVG coordinates
    // d is distance from center to chord: d = R - h
    // Ratio d / R:
    const dRatio = Math.max(-0.95, Math.min(0.95, d / Math.max(R, 0.001)));
    const dPx = rPx * dRatio;
    const yChord = cy - dPx;
    const yTop = cy - rPx;

    const halfAngleRad = Math.acos(Math.max(-1.0, Math.min(1.0, dRatio)));
    const cPx = 2 * rPx * Math.sin(halfAngleRad);

    const xLeft = cx - cPx / 2;
    const xRight = cx + cPx / 2;

    const largeArcFlag = angleDeg > 180 ? 1 : 0;
    const greenSegmentPath = `M ${xLeft} ${yChord} A ${rPx} ${rPx} 0 ${largeArcFlag} 1 ${xRight} ${yChord} Z`;

    // Outer arc dimension curve path (radius rPx + 14)
    const rArcDim = rPx + 14;
    const arcDimPath = `M ${cx - rArcDim * Math.sin(halfAngleRad)} ${cy - rArcDim * Math.cos(halfAngleRad)} A ${rArcDim} ${rArcDim} 0 ${largeArcFlag} 1 ${cx + rArcDim * Math.sin(halfAngleRad)} ${cy - rArcDim * Math.cos(halfAngleRad)}`;

    // Angle theta arc at center (radius 24)
    const rAngle = 24;
    const xAng1 = cx - rAngle * Math.sin(halfAngleRad);
    const yAng1 = cy - rAngle * Math.cos(halfAngleRad);
    const xAng2 = cx + rAngle * Math.sin(halfAngleRad);
    const yAng2 = cy - rAngle * Math.cos(halfAngleRad);
    const angleArcPath = `M ${xAng1} ${yAng1} A ${rAngle} ${rAngle} 0 0 1 ${xAng2} ${yAng2}`;

    // Radius dimension along right arm
    const radMidX = cx + (rPx / 2) * Math.sin(halfAngleRad) + 14;
    const radMidY = cy - (rPx / 2) * Math.cos(halfAngleRad) + 6;

    // Helper to generate clickable interactive badge
    const knowns = this.arc.knowns;
    const renderBadge = (key, label, valStr, x, y, anchor = 'middle') => {
      const isKnown = knowns.includes(key);
      const bg = isKnown ? '#0078d4' : 'var(--bg-panel)';
      const textFill = isKnown ? '#ffffff' : 'var(--text-primary)';
      const stroke = isKnown ? '#0078d4' : 'var(--border-strong)';
      const tagText = isKnown ? '✓ KNOWN' : '⚙ SOLVED';
      const displayText = `${label}: ${valStr}`;
      const boxW = Math.max(90, displayText.length * 6.5 + 24);

      let rx = x - boxW / 2;
      if (anchor === 'start') rx = x;
      else if (anchor === 'end') rx = x - boxW;

      return `
        <g class="diag-interactive-btn" data-param="${key}" style="cursor: pointer;" transform="translate(${rx}, ${y - 10})">
          <rect width="${boxW}" height="20" rx="10" fill="${bg}" stroke="${stroke}" stroke-width="${isKnown ? '2' : '1'}" filter="drop-shadow(0 1px 3px rgba(0,0,0,0.1))"/>
          <text x="${boxW / 2}" y="13.5" fill="${textFill}" font-size="10" font-weight="${isKnown ? '700' : '600'}" text-anchor="middle" font-family="-apple-system, Segoe UI, Roboto, sans-serif">
            ${displayText}
          </text>
        </g>
      `;
    };

    wrapper.innerHTML = `
      <svg viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%; display: block; user-select: none;">
        <defs>
          <marker id="arrowHead" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M 0 1 L 8 4 L 0 7 z" fill="var(--text-secondary)"/>
          </marker>
          <marker id="arrowHeadRev" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M 0 1 L 8 4 L 0 7 z" fill="var(--text-secondary)"/>
          </marker>
        </defs>

        <!-- Full Round Circle Outline -->
        <circle cx="${cx}" cy="${cy}" r="${rPx}" fill="none" stroke="var(--border-strong)" stroke-width="1.8"/>

        <!-- Shaded Circular Segment (Green) -->
        <path d="${greenSegmentPath}" fill="rgba(74, 222, 128, 0.45)" stroke="#16a34a" stroke-width="2"/>

        <!-- Chord Baseline (Dashed) -->
        <line x1="${xLeft}" y1="${yChord}" x2="${xRight}" y2="${yChord}" stroke="#0284c7" stroke-width="2" stroke-dasharray="4,4"/>

        <!-- Left Extension Lines (Top of circle, Chord, Center) -->
        <line x1="28" y1="${yTop}" x2="${cx}" y2="${yTop}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="2,2"/>
        <line x1="28" y1="${yChord}" x2="${xLeft}" y2="${yChord}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="2,2"/>
        <line x1="28" y1="${cy}" x2="${cx}" y2="${cy}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="2,2"/>

        <!-- Left Vertical Dimension Arrow for h (Rise) -->
        <line x1="38" y1="${yTop + 5}" x2="38" y2="${yChord - 5}" stroke="var(--text-secondary)" stroke-width="1.2" marker-start="url(#arrowHeadRev)" marker-end="url(#arrowHead)"/>

        <!-- Left Vertical Dimension Arrow for d (R - h) -->
        <line x1="38" y1="${yChord + 5}" x2="38" y2="${cy - 5}" stroke="var(--text-secondary)" stroke-width="1.2" marker-start="url(#arrowHeadRev)" marker-end="url(#arrowHead)"/>
        <text x="32" y="${(yChord + cy) / 2 + 3.5}" fill="var(--text-secondary)" font-size="9" font-weight="700" text-anchor="end">d</text>

        <!-- Sector Radial Arms from Center to Chord Endpoints -->
        <line x1="${cx}" y1="${cy}" x2="${xLeft}" y2="${yChord}" stroke="var(--text-primary)" stroke-width="1.5"/>
        <line x1="${cx}" y1="${cy}" x2="${xRight}" y2="${yChord}" stroke="var(--text-primary)" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy}" r="3.5" fill="var(--text-primary)"/>

        <!-- Center Angle Theta Arc -->
        <path d="${angleArcPath}" fill="none" stroke="#ec4899" stroke-width="1.6"/>

        <!-- Top Outer Curved Dimension Arrow for s (Arc Length) -->
        <path d="${arcDimPath}" fill="none" stroke="#8b5cf6" stroke-width="1.2" marker-start="url(#arrowHeadRev)" marker-end="url(#arrowHead)"/>

        <!-- Right Radial Dimension Arrow for R (Radius) -->
        <line x1="${cx + 8 * Math.sin(halfAngleRad)}" y1="${cy - 8 * Math.cos(halfAngleRad)}" x2="${cx + (rPx - 8) * Math.sin(halfAngleRad)}" y2="${cy - (rPx - 8) * Math.cos(halfAngleRad)}" stroke="#10b981" stroke-width="1.2" marker-start="url(#arrowHeadRev)" marker-end="url(#arrowHead)"/>

        <!-- ============================================== -->
        <!-- INTERACTIVE PARAMETER BADGES (Clickable on SVG) -->
        <!-- ============================================== -->

        <!-- Chord 'c' Badge inside green segment -->
        ${renderBadge('c', `c: ${pChord}`, fmt(c), cx, Math.max(yTop + 24, (yTop + yChord) / 2 + 4))}

        <!-- Rise 'h' Badge on left dimension -->
        ${renderBadge('h', `h: ${pRise}`, fmt(h), 52, (yTop + yChord) / 2 + 2, 'start')}

        <!-- Radius 'R' Badge along right arm -->
        ${renderBadge('R', `R: ${pRadius}`, fmt(R), radMidX + 10, radMidY, 'start')}

        <!-- Arc Length 's' Badge above top crown -->
        ${renderBadge('s', `s: ${pLength}`, fmt(s), cx, Math.max(12, yTop - 20))}

        <!-- Central Angle 'theta' Badge at center -->
        ${renderBadge('theta', `θ: ${pAngle}`, `${thetaDeg.toFixed(1)}°`, cx, cy + 26)}
      </svg>
    `;

    // Attach click listeners to all interactive diagram badges
    wrapper.querySelectorAll('.diag-interactive-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const p = btn.dataset.param;
        this.setArcKnown(p);
      });
    });
  },
  // --------------------------------------------------------------------------
  // RIGHT TRIANGLE & PITCH SOLVER (Trig Wheel / Formula Finder)
  // --------------------------------------------------------------------------
  renderTriInputs() {
    const container = document.getElementById('triTestInputs');
    if (!container) return;

    if (this.tri.mode === 'base_height') {
      container.innerHTML = `
        <div class="input-field">
          <label class="fluent-label">Test Base / Run (a):</label>
          <input type="text" id="testTriBase" class="fluent-input" value="12' 0\"">
        </div>
        <div class="input-field">
          <label class="fluent-label">Test Height / Rise (b):</label>
          <input type="text" id="testTriHeight" class="fluent-input" value="4' 0\"">
        </div>
      `;
    } else if (this.tri.mode === 'base_angle') {
      container.innerHTML = `
        <div class="input-field">
          <label class="fluent-label">Test Base / Run (a):</label>
          <input type="text" id="testTriBase" class="fluent-input" value="12' 0\"">
        </div>
        <div class="input-field">
          <label class="fluent-label">Test Slope Angle (θ in °):</label>
          <input type="number" id="testTriAngle" class="fluent-input" value="18.43" step="0.1">
        </div>
      `;
    } else if (this.tri.mode === 'hyp_angle') {
      container.innerHTML = `
        <div class="input-field">
          <label class="fluent-label">Test Hypotenuse (c):</label>
          <input type="text" id="testTriHyp" class="fluent-input" value="12' 8\"">
        </div>
        <div class="input-field">
          <label class="fluent-label">Test Slope Angle (θ in °):</label>
          <input type="number" id="testTriAngle" class="fluent-input" value="18.43" step="0.1">
        </div>
      `;
    }

    container.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => this.solveTriangle());
    });
  },

  solveTriangle() {
    const pBase = document.getElementById('paramTriBase')?.value.trim() || 'Base';
    const pHeight = document.getElementById('paramTriHeight')?.value.trim() || 'Height';
    const pHyp = document.getElementById('paramTriHyp')?.value.trim() || 'Hypotenuse';
    const pAngle = document.getElementById('paramTriAngle')?.value.trim() || 'SlopeAngle';
    const pPitch = document.getElementById('paramTriPitch')?.value.trim() || 'RoofPitch';

    let a = 144, b = 48, c = 151.79, angleDeg = 18.43, pitch = 4;

    const parseDim = (val, def) => {
      if (!val) return def;
      if (typeof MathEngine !== 'undefined' && MathEngine.parseDimension) {
        const parsed = MathEngine.parseDimension(val);
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
      const num = parseFloat(val);
      return !isNaN(num) && num > 0 ? num : def;
    };

    if (this.tri.mode === 'base_height') {
      a = parseDim(document.getElementById('testTriBase')?.value, 144);
      b = parseDim(document.getElementById('testTriHeight')?.value, 48);
      c = Math.sqrt(a * a + b * b);
      angleDeg = (Math.atan(b / a) * 180) / Math.PI;
      pitch = (b / a) * 12;
    } else if (this.tri.mode === 'base_angle') {
      a = parseDim(document.getElementById('testTriBase')?.value, 144);
      const angleInput = parseFloat(document.getElementById('testTriAngle')?.value);
      angleDeg = !isNaN(angleInput) && angleInput > 0 ? Math.min(89.9, angleInput) : 18.43;
      const rad = (angleDeg * Math.PI) / 180;
      b = a * Math.tan(rad);
      c = a / Math.cos(rad);
      pitch = (b / a) * 12;
    } else if (this.tri.mode === 'hyp_angle') {
      c = parseDim(document.getElementById('testTriHyp')?.value, 151.79);
      const angleInput = parseFloat(document.getElementById('testTriAngle')?.value);
      angleDeg = !isNaN(angleInput) && angleInput > 0 ? Math.min(89.9, angleInput) : 18.43;
      const rad = (angleDeg * Math.PI) / 180;
      a = c * Math.cos(rad);
      b = c * Math.sin(rad);
      pitch = (b / a) * 12;
    }

    this.tri.base = a;
    this.tri.height = b;
    this.tri.hyp = c;
    this.tri.angle = angleDeg;
    this.tri.pitch = pitch;

    const fmt = (inches) => {
      if (typeof MathEngine !== 'undefined' && MathEngine.formatFeetInchesExact) return MathEngine.formatFeetInchesExact(inches);
      return inches.toFixed(2) + '"';
    };

    const resultsEl = document.getElementById('triResultsSummary');
    if (resultsEl) {
      resultsEl.innerHTML = `
        <div class="result-chip"><span class="result-chip-label">Hypotenuse:</span> <span class="result-chip-val">${fmt(c)}</span></div>
        <div class="result-chip"><span class="result-chip-label">Angle:</span> <span class="result-chip-val">${angleDeg.toFixed(2)}°</span></div>
        <div class="result-chip"><span class="result-chip-label">Roof Pitch:</span> <span class="result-chip-val">${pitch.toFixed(2)}" / 12"</span></div>
      `;
    }

    this.drawTriangleSvg(a, b, c);

    const listEl = document.getElementById('triFormulasList');
    if (listEl) {
      let formulas = [];
      if (this.tri.mode === 'base_height') {
        formulas = [
          {
            param: pHyp,
            type: 'Length',
            formula: `sqrt(${pBase} ^ 2 + ${pHeight} ^ 2)`,
            note: 'Pythagorean hypotenuse / true rafter span length.'
          },
          {
            param: pAngle,
            type: 'Angle',
            formula: `atan(${pHeight} / ${pBase})`,
            note: 'Calculates slope angle in degrees from rise over run.'
          },
          {
            param: pPitch,
            type: 'Number (Pitch)',
            formula: `(${pHeight} / ${pBase}) * 12"`,
            note: 'Calculates roof pitch rise per 12" horizontal run.'
          }
        ];
      } else if (this.tri.mode === 'base_angle') {
        formulas = [
          {
            param: pHeight,
            type: 'Length',
            formula: `${pBase} * tan(${pAngle})`,
            note: 'Calculates vertical height from run and slope angle.'
          },
          {
            param: pHyp,
            type: 'Length',
            formula: `${pBase} / cos(${pAngle})`,
            note: 'Calculates sloped rafter hypotenuse length.'
          }
        ];
      } else if (this.tri.mode === 'hyp_angle') {
        formulas = [
          {
            param: pBase,
            type: 'Length',
            formula: `${pHyp} * cos(${pAngle})`,
            note: 'Calculates horizontal base / run.'
          },
          {
            param: pHeight,
            type: 'Length',
            formula: `${pHyp} * sin(${pAngle})`,
            note: 'Calculates vertical height / rise.'
          }
        ];
      }

      listEl.innerHTML = formulas.map(f => `
        <div class="formula-card-item">
          <div class="formula-card-header">
            <span class="formula-param-name">${f.param} <span class="param-type-badge">${f.type}</span></span>
            <button type="button" class="btn-copy-formula" data-formula="${this.escapeHtml(f.formula)}">Copy Formula</button>
          </div>
          <div class="formula-code-box"><code class="formula-code-text">${this.escapeHtml(f.formula)}</code></div>
          <p class="formula-note">${f.note}</p>
        </div>
      `).join('');

      listEl.querySelectorAll('.btn-copy-formula').forEach(btn => {
        btn.addEventListener('click', () => this.copyFormula(btn.dataset.formula));
      });
    }
  },

  drawTriangleSvg(a, b, c) {
    const wrapper = document.getElementById('triSvgWrapper');
    if (!wrapper) return;

    const vw = 400, vh = 200;
    const margin = 35;
    const scale = Math.min((vw - 2 * margin) / a, (vh - 2 * margin) / b);

    const basePx = a * scale;
    const heightPx = b * scale;

    const x0 = (vw - basePx) / 2;
    const y0 = vh - margin;
    const x1 = x0 + basePx;
    const y1 = y0;
    const x2 = x1;
    const y2 = y0 - heightPx;

    wrapper.innerHTML = `
      <svg viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg">
        <!-- Right angle mark -->
        <rect x="${x1 - 12}" y="${y0 - 12}" width="12" height="12" fill="none" stroke="var(--border-strong)" stroke-width="1.5"/>

        <!-- Triangle Legs -->
        <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#0284c7" stroke-width="3"/>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f59e0b" stroke-width="3"/>
        <line x1="${x0}" y1="${y0}" x2="${x2}" y2="${y2}" stroke="#10b981" stroke-width="3.5"/>

        <circle cx="${x0}" cy="${y0}" r="4" fill="#0284c7"/>
        <circle cx="${x1}" cy="${y1}" r="4" fill="#f59e0b"/>
        <circle cx="${x2}" cy="${y2}" r="4" fill="#10b981"/>

        <!-- Labels -->
        <text x="${(x0 + x1) / 2}" y="${y0 + 16}" fill="#0284c7" font-size="11" font-weight="700" text-anchor="middle">Base = ${a.toFixed(1)}"</text>
        <text x="${x1 + 8}" y="${(y1 + y2) / 2}" fill="#f59e0b" font-size="11" font-weight="700" text-anchor="start">Height = ${b.toFixed(1)}"</text>
        <text x="${(x0 + x2) / 2 - 10}" y="${(y0 + y2) / 2 - 8}" fill="#10b981" font-size="11" font-weight="700" text-anchor="end">Hyp = ${c.toFixed(1)}"</text>
      </svg>
    `;
  },

  // --------------------------------------------------------------------------
  // REGULAR POLYGON SOLVER
  // --------------------------------------------------------------------------
  renderPolyInputs() {
    const container = document.getElementById('polyTestInputs');
    if (!container) return;

    if (this.poly.mode === 'sides_radius') {
      container.innerHTML = `
        <div class="input-field">
          <label class="fluent-label">Number of Sides (N):</label>
          <input type="number" id="testPolySides" class="fluent-input" value="6" min="3" max="64">
        </div>
        <div class="input-field">
          <label class="fluent-label">Test Radius (R):</label>
          <input type="text" id="testPolyRadius" class="fluent-input" value="3' 0\"">
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="input-field">
          <label class="fluent-label">Number of Sides (N):</label>
          <input type="number" id="testPolySides" class="fluent-input" value="6" min="3" max="64">
        </div>
        <div class="input-field">
          <label class="fluent-label">Test Side Length (S):</label>
          <input type="text" id="testPolySideLen" class="fluent-input" value="3' 0\"">
        </div>
      `;
    }

    container.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => this.solvePolygon());
    });
  },

  solvePolygon() {
    const pSides = document.getElementById('paramPolySides')?.value.trim() || 'NumSides';
    const pRadius = document.getElementById('paramPolyRadius')?.value.trim() || 'CircumRadius';
    const pSideLen = document.getElementById('paramPolySideLen')?.value.trim() || 'SideLength';
    const pApothem = document.getElementById('paramPolyApothem')?.value.trim() || 'Apothem';

    let n = parseInt(document.getElementById('testPolySides')?.value) || 6;
    if (n < 3) n = 3;

    const parseDim = (val, def) => {
      if (!val) return def;
      if (typeof ImperialParser !== 'undefined') {
        const parsed = ImperialParser.parse(val);
        if (parsed && !isNaN(parsed.totalInches) && parsed.totalInches > 0) return parsed.totalInches;
      }
      const num = parseFloat(val);
      return !isNaN(num) && num > 0 ? num : def;
    };

    let r = 36, s = 36, a = 31.18;
    const halfAngleRad = Math.PI / n;

    if (this.poly.mode === 'sides_radius') {
      r = parseDim(document.getElementById('testPolyRadius')?.value, 36);
      s = 2 * r * Math.sin(halfAngleRad);
      a = r * Math.cos(halfAngleRad);
    } else {
      s = parseDim(document.getElementById('testPolySideLen')?.value, 36);
      r = s / (2 * Math.sin(halfAngleRad));
      a = s / (2 * Math.tan(halfAngleRad));
    }

    this.poly.sides = n;
    this.poly.radius = r;
    this.poly.sideLen = s;
    this.poly.apothem = a;

    const fmt = (inches) => {
      if (typeof MathEngine !== 'undefined' && MathEngine.formatFeetInchesExact) return MathEngine.formatFeetInchesExact(inches);
      return inches.toFixed(2) + '"';
    };

    const resultsEl = document.getElementById('polyResultsSummary');
    if (resultsEl) {
      resultsEl.innerHTML = `
        <div class="result-chip"><span class="result-chip-label">Side Length:</span> <span class="result-chip-val">${fmt(s)}</span></div>
        <div class="result-chip"><span class="result-chip-label">Radius:</span> <span class="result-chip-val">${fmt(r)}</span></div>
        <div class="result-chip"><span class="result-chip-label">Apothem:</span> <span class="result-chip-val">${fmt(a)}</span></div>
      `;
    }

    this.drawPolygonSvg(n, r);

    const listEl = document.getElementById('polyFormulasList');
    if (listEl) {
      let formulas = [];
      if (this.poly.mode === 'sides_radius') {
        formulas = [
          {
            param: pSideLen,
            type: 'Length',
            formula: `2 * ${pRadius} * sin(180° / ${pSides})`,
            note: 'Calculates the polygon side edge length from circumscribed radius.'
          },
          {
            param: pApothem,
            type: 'Length',
            formula: `${pRadius} * cos(180° / ${pSides})`,
            note: 'Calculates apothem (inradius from center perpendicular to edge).'
          }
        ];
      } else {
        formulas = [
          {
            param: pRadius,
            type: 'Length',
            formula: `${pSideLen} / (2 * sin(180° / ${pSides}))`,
            note: 'Calculates outer circumscribed radius from side length.'
          },
          {
            param: pApothem,
            type: 'Length',
            formula: `${pSideLen} / (2 * tan(180° / ${pSides}))`,
            note: 'Calculates apothem / perpendicular inradius.'
          }
        ];
      }

      listEl.innerHTML = formulas.map(f => `
        <div class="formula-card-item">
          <div class="formula-card-header">
            <span class="formula-param-name">${f.param} <span class="param-type-badge">${f.type}</span></span>
            <button type="button" class="btn-copy-formula" data-formula="${this.escapeHtml(f.formula)}">Copy Formula</button>
          </div>
          <div class="formula-code-box"><code class="formula-code-text">${this.escapeHtml(f.formula)}</code></div>
          <p class="formula-note">${f.note}</p>
        </div>
      `).join('');

      listEl.querySelectorAll('.btn-copy-formula').forEach(btn => {
        btn.addEventListener('click', () => this.copyFormula(btn.dataset.formula));
      });
    }
  },

  drawPolygonSvg(n, r) {
    const wrapper = document.getElementById('polySvgWrapper');
    if (!wrapper) return;

    const vw = 400, vh = 200;
    const cx = vw / 2, cy = vh / 2;
    const rPx = 75;

    let points = [];
    for (let i = 0; i < n; i++) {
      const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
      const x = cx + rPx * Math.cos(angle);
      const y = cy + rPx * Math.sin(angle);
      points.push(`${x},${y}`);
    }

    wrapper.innerHTML = `
      <svg viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="${cx}" cy="${cy}" r="${rPx}" fill="none" stroke="var(--border-subtle)" stroke-dasharray="3,3"/>
        <polygon points="${points.join(' ')}" fill="rgba(0, 120, 212, 0.08)" stroke="#0078d4" stroke-width="2.5"/>
        <circle cx="${cx}" cy="${cy}" r="3.5" fill="#0078d4"/>
        <line x1="${cx}" y1="${cy}" x2="${cx + rPx}" y2="${cy}" stroke="#10b981" stroke-width="2"/>
        <text x="${cx + rPx / 2}" y="${cy - 6}" fill="#10b981" font-size="10.5" font-weight="700">R</text>
        <text x="${cx}" y="${vh - 10}" fill="var(--text-secondary)" font-size="11" text-anchor="middle">${n}-Sided Regular Polygon</text>
      </svg>
    `;
  },

  // --------------------------------------------------------------------------
  // STAIRS & RISER GEOMETRY
  // --------------------------------------------------------------------------
  renderStairsInputs() {
    const container = document.getElementById('stairsTestInputs');
    if (!container) return;

    container.innerHTML = `
      <div class="input-field">
        <label class="fluent-label">Test Total Rise (H):</label>
        <input type="text" id="testStairTotalRise" class="fluent-input" value="9' 0\"">
      </div>
      <div class="input-field">
        <label class="fluent-label">Test Max Riser (Rmax):</label>
        <input type="text" id="testStairMaxRiser" class="fluent-input" value="7.75\"">
      </div>
    `;

    container.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => this.solveStairs());
    });
  },

  solveStairs() {
    const pTotalRise = document.getElementById('paramStairTotalRise')?.value.trim() || 'TotalRise';
    const pMaxRiser = document.getElementById('paramStairMaxRiser')?.value.trim() || 'MaxRiserHeight';
    const pRiserCount = document.getElementById('paramStairRiserCount')?.value.trim() || 'RiserCount';
    const pActualRiser = document.getElementById('paramStairActualRiser')?.value.trim() || 'ActualRiserHeight';
    const pTreadRun = document.getElementById('paramStairTreadRun')?.value.trim() || 'ActualTreadDepth';

    const parseDim = (val, def) => {
      if (!val) return def;
      if (typeof ImperialParser !== 'undefined') {
        const parsed = ImperialParser.parse(val);
        if (parsed && !isNaN(parsed.totalInches) && parsed.totalInches > 0) return parsed.totalInches;
      }
      const num = parseFloat(val);
      return !isNaN(num) && num > 0 ? num : def;
    };

    const H = parseDim(document.getElementById('testStairTotalRise')?.value, 108);
    const Rmax = parseDim(document.getElementById('testStairMaxRiser')?.value, 7.75);

    const riserCount = Math.ceil(H / Rmax);
    const actualRiser = H / riserCount;
    const treadRun = Math.max(10, 25 - 2 * actualRiser);

    const fmt = (inches) => {
      if (typeof MathEngine !== 'undefined' && MathEngine.formatFeetInchesExact) return MathEngine.formatFeetInchesExact(inches);
      return inches.toFixed(2) + '"';
    };

    const resultsEl = document.getElementById('stairsResultsSummary');
    if (resultsEl) {
      resultsEl.innerHTML = `
        <div class="result-chip"><span class="result-chip-label">Risers Count:</span> <span class="result-chip-val">${riserCount} risers</span></div>
        <div class="result-chip"><span class="result-chip-label">Actual Riser:</span> <span class="result-chip-val">${fmt(actualRiser)}</span></div>
        <div class="result-chip"><span class="result-chip-label">Tread Run (2R+T=25"):</span> <span class="result-chip-val">${fmt(treadRun)}</span></div>
        <div class="result-chip"><span class="result-chip-label">IRC Compliance:</span> <span class="result-chip-val">${actualRiser <= 7.75 ? '✓ Compliant' : '⚠ Non-compliant'}</span></div>
      `;
    }

    this.drawStairsSvg(riserCount, actualRiser, treadRun);

    const listEl = document.getElementById('stairsFormulasList');
    if (listEl) {
      const formulas = [
        {
          param: pRiserCount,
          type: 'Integer',
          formula: `roundup(${pTotalRise} / ${pMaxRiser})`,
          note: 'Calculates the required integer number of risers.'
        },
        {
          param: pActualRiser,
          type: 'Length',
          formula: `${pTotalRise} / ${pRiserCount}`,
          note: 'Calculates equal riser height for all steps.'
        },
        {
          param: pTreadRun,
          type: 'Length',
          formula: `25" - (2 * ${pActualRiser})`,
          note: 'Calculates code-compliant tread run from Blondel formula (2R + T = 25").'
        },
        {
          param: 'IsCodeCompliant',
          type: 'Yes/No',
          formula: `not(${pActualRiser} > ${pMaxRiser})`,
          note: 'Safety Yes/No check ensuring riser does not exceed IRC maximum.'
        }
      ];

      listEl.innerHTML = formulas.map(f => `
        <div class="formula-card-item">
          <div class="formula-card-header">
            <span class="formula-param-name">${f.param} <span class="param-type-badge">${f.type}</span></span>
            <button type="button" class="btn-copy-formula" data-formula="${this.escapeHtml(f.formula)}">Copy Formula</button>
          </div>
          <div class="formula-code-box"><code class="formula-code-text">${this.escapeHtml(f.formula)}</code></div>
          <p class="formula-note">${f.note}</p>
        </div>
      `).join('');

      listEl.querySelectorAll('.btn-copy-formula').forEach(btn => {
        btn.addEventListener('click', () => this.copyFormula(btn.dataset.formula));
      });
    }
  },

  drawStairsSvg(riserCount, riser, tread) {
    const wrapper = document.getElementById('stairsSvgWrapper');
    if (!wrapper) return;

    const vw = 400, vh = 200;
    const margin = 30;

    const stepsToShow = Math.min(6, riserCount);
    const stepW = (vw - 2 * margin) / stepsToShow;
    const stepH = (vh - 2 * margin) / stepsToShow;

    let pathD = `M ${margin} ${vh - margin}`;
    for (let i = 0; i < stepsToShow; i++) {
      const y = (vh - margin) - (i + 1) * stepH;
      const x = margin + (i + 1) * stepW;
      const prevX = margin + i * stepW;
      pathD += ` L ${prevX} ${y} L ${x} ${y}`;
    }
    pathD += ` L ${margin + stepsToShow * stepW} ${vh - margin} Z`;

    wrapper.innerHTML = `
      <svg viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg">
        <path d="${pathD}" fill="rgba(0, 120, 212, 0.08)" stroke="#0078d4" stroke-width="2.5" stroke-linejoin="round"/>
        <text x="${margin + stepW / 2}" y="${vh - margin + 14}" fill="var(--text-secondary)" font-size="10.5">Tread (T)</text>
        <text x="${margin - 6}" y="${vh - margin - stepH / 2}" fill="var(--text-secondary)" font-size="10.5" text-anchor="end">Riser (R)</text>
      </svg>
    `;
  },

  // --------------------------------------------------------------------------
  // PARAMETRIC ARRAYS & RULES (Klaus Munkholm & Paul Aubin)
  // --------------------------------------------------------------------------
  solveArrays() {
    const pLength = document.getElementById('paramArrayLength')?.value.trim() || 'Length';
    const pSpacing = document.getElementById('paramArraySpacing')?.value.trim() || 'TargetSpacing';
    const pMargin = document.getElementById('paramArrayMargin')?.value.trim() || 'EndOffset';

    const parseDim = (val, def) => {
      if (!val) return def;
      if (typeof ImperialParser !== 'undefined') {
        const parsed = ImperialParser.parse(val);
        if (parsed && !isNaN(parsed.totalInches) && parsed.totalInches > 0) return parsed.totalInches;
      }
      const num = parseFloat(val);
      return !isNaN(num) && num > 0 ? num : def;
    };

    const L = parseDim(document.getElementById('testArrayLength')?.value, 144);
    const S = parseDim(document.getElementById('testArraySpacing')?.value, 16);
    const M = parseDim(document.getElementById('testArrayMargin')?.value, 2);

    const netSpan = Math.max(0, L - 2 * M);
    let calcCount = Math.round(netSpan / S) + 1;
    let safeCount = Math.max(2, calcCount);
    let actualSpacing = safeCount > 1 ? netSpan / (safeCount - 1) : netSpan;

    const fmt = (inches) => {
      if (typeof MathEngine !== 'undefined' && MathEngine.formatFeetInchesExact) return MathEngine.formatFeetInchesExact(inches);
      return inches.toFixed(2) + '"';
    };

    const resultsEl = document.getElementById('arrayResultsSummary');
    if (resultsEl) {
      resultsEl.innerHTML = `
        <div class="result-chip"><span class="result-chip-label">Safe Array Count:</span> <span class="result-chip-val">${safeCount}</span></div>
        <div class="result-chip"><span class="result-chip-label">Actual Even Spacing:</span> <span class="result-chip-val">${fmt(actualSpacing)}</span></div>
        <div class="result-chip"><span class="result-chip-label">End Margins:</span> <span class="result-chip-val">2 × ${fmt(M)}</span></div>
      `;
    }

    const listEl = document.getElementById('arrayFormulasList');
    if (listEl) {
      const formulas = [
        {
          param: 'Break_Proof_Array_Count',
          type: 'Integer (Safe)',
          formula: `if(round((${pLength} - 2 * ${pMargin}) / ${pSpacing}) + 1 < 2, 2, round((${pLength} - 2 * ${pMargin}) / ${pSpacing}) + 1)`,
          note: 'Prevents the fatal Revit array crash by forcing a minimum count of 2 whenever Length flexes small.'
        },
        {
          param: 'Actual_Even_Spacing',
          type: 'Length',
          formula: `(${pLength} - 2 * ${pMargin}) / (Array_Count - 1)`,
          note: 'Distributes elements evenly between the end post margins.'
        },
        {
          param: 'Clamped_User_Dimension',
          type: 'Length (Clamp Rule)',
          formula: `if(Depth < 6", 6", if(Depth > 36", 36", Depth))`,
          note: 'Limits user dimension strictly between 6" and 36" to prevent invalid geometry.'
        },
        {
          param: 'Show_Extra_Mullion',
          type: 'Yes/No',
          formula: `and(ShowMullions, Array_Count > 2)`,
          note: 'Toggles intermediate elements only when array has 3 or more members.'
        }
      ];

      listEl.innerHTML = formulas.map(f => `
        <div class="formula-card-item">
          <div class="formula-card-header">
            <span class="formula-param-name">${f.param} <span class="param-type-badge">${f.type}</span></span>
            <button type="button" class="btn-copy-formula" data-formula="${this.escapeHtml(f.formula)}">Copy Formula</button>
          </div>
          <div class="formula-code-box"><code class="formula-code-text">${this.escapeHtml(f.formula)}</code></div>
          <p class="formula-note">${f.note}</p>
        </div>
      `).join('');

      listEl.querySelectorAll('.btn-copy-formula').forEach(btn => {
        btn.addEventListener('click', () => this.copyFormula(btn.dataset.formula));
      });
    }
  },

  // --------------------------------------------------------------------------
  // FORMULA TABLES & CHEAT SHEET
  // --------------------------------------------------------------------------
  renderCheatSheet() {
    this.filterCheatSheet();
  },

  filterCheatSheet() {
    const container = document.getElementById('revitCardsContainer');
    if (!container) return;

    const query = document.getElementById('revitFormulaSearch')?.value.toLowerCase().trim() || '';
    const cat = this.activeCatFilter;

    const filtered = this.formulas.filter(item => {
      const matchCat = (cat === 'all' || item.category === cat);
      const matchQuery = !query ||
        item.title.toLowerCase().includes(query) ||
        item.syntax.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query) ||
        item.rule.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px 10px; color: var(--text-secondary);">
          <p style="font-size: 15px; margin-bottom: 6px;">No Revit formulas matching "${this.escapeHtml(query)}"</p>
          <p style="font-size: 12px;">Try searching for <strong>if</strong>, <strong>arc</strong>, <strong>round</strong>, <strong>units</strong>, <strong>array</strong>, or <strong>clamp</strong>.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(item => `
      <div class="cheat-card">
        <div class="cheat-card-header">
          <h4 class="cheat-card-title">${item.title}</h4>
          <span class="cheat-cat-pill">${item.category}</span>
        </div>
        <p class="cheat-desc">${item.desc}</p>
        <div class="formula-code-box">
          <code class="formula-code-text">${this.escapeHtml(item.syntax)}</code>
          <button type="button" class="btn-copy-formula" data-formula="${this.escapeHtml(item.syntax)}" title="Copy Revit Syntax">
            Copy
          </button>
        </div>
        <div class="cheat-example">
          <strong>Example:</strong> ${this.escapeHtml(item.example)}
        </div>
        <p class="cheat-rule">💡 <strong>Revit Rule:</strong> ${item.rule}</p>
      </div>
    `).join('');

    container.querySelectorAll('.btn-copy-formula').forEach(btn => {
      btn.addEventListener('click', () => this.copyFormula(btn.dataset.formula));
    });
  },

  copyFormula(text) {
    if (!text) return;
    if (typeof copyTextToClipboard === 'function') {
      copyTextToClipboard(text);
    } else {
      navigator.clipboard?.writeText(text).then(() => {
        if (typeof showToast === 'function') showToast(`Copied formula: ${text}`);
      });
    }
  },

  escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  render() {
    this.renderGeomSub();
  }
};

/* ==================================================== */
/* GUTTER & DOWNSPOUT SIZING CALCULATOR MODULE          */
/* SMACNA ASMM & IBC 1503 / IPC Chapter 11 Compliant    */
/* Reference: SMACNA ASMM 7th Ed. & IPC Chapter 11      */
/* ==================================================== */
var GutterCalculator = {
  initialized: false,

  // 76 US Cities with 10-Yr / 100-Yr Rainfall Intensities and Drainable Areas (from NOAA Atlas 14 / IPC Ch. 11)
  // [CityStateName, I_10 (in/hr), I_100 (in/hr), Area_10 (sq ft), Area_100 (sq ft)]
  LOCATIONS: [
    ["Alabama -- Birmingham", 7.5, 10.1, 160, 120],
    ["Alabama -- Mobile", 8.2, 10.8, 150, 110],
    ["Alaska -- Fairbanks", 2.1, 3.8, 570, 310],
    ["Alaska -- Juneau", 1.7, 2.3, 700, 530],
    ["Arizona -- Pheonix", 5.6, 8.8, 220, 140],
    ["Arizona -- Tucson", 6.1, 9.1, 200, 130],
    ["Arkansas -- Bentonville", 7.4, 10.2, 160, 120],
    ["Arkansas -- Little Rock", 7.4, 10.0, 160, 120],
    ["California -- Los Angeles", 4.9, 6.7, 250, 180],
    ["California -- Sacramento", 2.5, 3.9, 480, 310],
    ["California -- San Diego", 2.2, 3.1, 540, 390],
    ["California -- San Francisco", 2.7, 3.7, 450, 330],
    ["Colorado -- Boulder", 6.4, 9.4, 190, 130],
    ["Colorado -- Denver", 5.7, 9.1, 210, 130],
    ["Connecticut -- Hartford", 6.2, 8.7, 190, 140],
    ["District of Columbia", 7.1, 9.7, 170, 120],
    ["Florida -- Jacksonville", 7.9, 10.1, 150, 120],
    ["Florida -- Miami", 7.7, 9.8, 160, 120],
    ["Florida -- Tampa", 8.3, 10.8, 140, 110],
    ["Georgia -- Atlanta", 7.3, 9.9, 160, 120],
    ["Hawaii -- Hilo", 17.4, 19.2, 70, 60],
    ["Hawaii -- Honolulu", 8.7, 12.0, 140, 100],
    ["Hawaii -- Kahului", 7.0, 12.0, 170, 100],
    ["Hawaii -- Lihue", 10.4, 14.4, 110, 80],
    ["Idaho -- Boise", 1.8, 3.3, 660, 360],
    ["Illinois -- Chicago", 6.8, 9.3, 180, 130],
    ["Indiana -- Indianapolis", 6.8, 9.4, 180, 130],
    ["Iowa -- Des Moines", 7.3, 10.3, 160, 120],
    ["Kansas -- Wichita", 7.5, 10.5, 160, 110],
    ["Kentucky -- Louisville", 6.9, 9.4, 170, 130],
    ["Louisiana -- New Orleans", 8.3, 10.9, 140, 110],
    ["Maine -- Portland", 5.4, 7.6, 220, 160],
    ["Maryland -- Baltimore", 7.1, 9.7, 170, 120],
    ["Massachusetts -- Boston", 5.3, 7.2, 230, 170],
    ["Michigan -- Detroit", 6.4, 8.9, 190, 140],
    ["Minnesota -- Minneapolis", 7.0, 10.0, 170, 120],
    ["Missouri -- Kansas City", 7.4, 10.4, 160, 110],
    ["Missouri -- Saint Louis", 7.1, 9.9, 170, 120],
    ["Montana -- Helena", 1.8, 3.1, 660, 390],
    ["Montana -- Missoula", 1.8, 2.4, 660, 500],
    ["Nebraska -- Omaha", 7.4, 10.5, 160, 110],
    ["Nevada -- Las Vegas", 2.1, 5.2, 570, 230],
    ["Nevada -- Reno", 2.3, 4.5, 530, 270],
    ["New Jersey -- Trenton", 6.7, 9.3, 180, 130],
    ["New Mexico -- Albuquerque", 4.0, 6.7, 300, 180],
    ["New Mexico -- Santa Fe", 4.5, 6.4, 270, 180],
    ["New York -- Albany", 6.5, 9.1, 190, 130],
    ["New York -- Buffalo", 6.0, 8.4, 200, 140],
    ["New York -- New York City", 6.7, 9.2, 180, 130],
    ["North Carolina -- Raleigh", 7.3, 9.8, 160, 120],
    ["North Dakota -- Bismark", 6.6, 9.8, 180, 120],
    ["Ohio -- Cincinnati", 6.8, 9.3, 180, 130],
    ["Ohio -- Cleveland", 6.3, 8.8, 190, 140],
    ["Oklahoma -- Oklahoma City", 7.6, 10.5, 160, 110],
    ["Oregon -- Baker", 2.2, 3.8, 550, 310],
    ["Oregon -- Portland", 2.1, 3.0, 570, 400],
    ["Pennsylvania -- Philadelphia", 6.8, 9.4, 180, 130],
    ["Pennsylvania -- Pittsburgh", 6.4, 8.8, 190, 140],
    ["Rhode Island -- Providence", 5.6, 7.8, 210, 150],
    ["South Carolina -- Charleston", 7.2, 9.4, 170, 130],
    ["Tennessee -- Knoxville", 6.7, 9.0, 180, 130],
    ["Tennessee -- Memphis", 7.4, 10.0, 160, 120],
    ["Texas -- Dallas", 7.6, 10.5, 160, 110],
    ["Texas -- Fort Worth", 7.6, 10.5, 193, 110],
    ["Texas -- Houston", 8.2, 10.8, 150, 110],
    ["Texas -- San Antonio", 7.6, 10.5, 160, 110],
    ["Utah -- Provo", 3.0, 5.2, 410, 230],
    ["Utah -- Salt Lake City", 2.8, 4.3, 430, 280],
    ["Virginia -- Norfolk", 7.1, 9.5, 170, 130],
    ["Washington -- Seattle", 2.1, 3.3, 570, 360],
    ["Washington -- Spokane", 2.1, 3.5, 570, 340],
    ["West Virginia -- Parkersburg", 6.6, 9.1, 180, 130],
    ["Wisconsin -- Madison", 6.8, 9.5, 180, 130],
    ["Wisconsin -- Milwaukee", 6.6, 9.1, 180, 130],
    ["Wyoming -- Cheyenne", 5.7, 9.9, 210, 120]
  ],

  // State
  state: {
    cityIndex: 0,
    isCustomRainfall: false,
    customIntensity: 3.5,
    storm: 100, // 10 or 100
    roofShape: 'gable', // 'gable', 'hip', 'shed', 'flat'
    roofWidth: 40, // ft
    roofLength: 60, // ft
    pitch: 4, // in./ft.
    gutterPlacement: 'dual-eaves', // 'dual-eaves', 'single-eave', 'perimeter', 'custom'
    customGutterLength: 120,
    dsSpacing: 40, // ft max run
    dsType: 'Plain rectangular', // 'Plain round', 'Corrugated round', 'Plain rectangular', 'Corrugated rectangular'
    viewOptions: {
      showFlow: true,
      showDims: true,
      showZones: true
    },
    activeInspectorDs: null
  },

  // Calculated Results Cache
  results: {},

  init() {
    const citySelect = document.getElementById('gutterCitySelect');
    if (!citySelect) return;

    if (this.initialized) {
      this.updateAll();
      return;
    }
    this.initialized = true;

    // Ensure LOCATIONS is in strict alphabetical order
    this.LOCATIONS.sort((a, b) => a[0].localeCompare(b[0]));

    // Populate City Select
    citySelect.innerHTML = `
      ${this.LOCATIONS.map((loc, idx) => `<option value="${idx}">${loc[0]} (${loc[2]}″ 100-yr / ${loc[1]}″ 10-yr)</option>`).join('')}
      <option value="__custom__">Custom Rainfall Intensity...</option>
    `;

      // Always show last selected city (restored from localStorage)
      const savedCity = localStorage.getItem('gutter_last_selected_city');
      let initialIdx = -1;
      if (savedCity) {
        if (savedCity === '__custom__') {
          initialIdx = '__custom__';
        } else {
          initialIdx = this.LOCATIONS.findIndex(l => l[0] === savedCity);
        }
      }
      if (initialIdx === -1) {
        // Default to "Washington -- Seattle" if no previous selection exists
        initialIdx = this.LOCATIONS.findIndex(l => l[0].includes('Seattle'));
        if (initialIdx === -1) initialIdx = 0;
      }

      if (initialIdx === '__custom__') {
        this.state.isCustomRainfall = true;
        citySelect.value = '__custom__';
        const customWrap = document.getElementById('gutterCustomIntensityWrap');
        if (customWrap) customWrap.style.display = 'block';
      } else {
        this.state.isCustomRainfall = false;
        this.state.cityIndex = initialIdx;
        citySelect.value = initialIdx;
        const customWrap = document.getElementById('gutterCustomIntensityWrap');
        if (customWrap) customWrap.style.display = 'none';
        localStorage.setItem('gutter_last_selected_city', this.LOCATIONS[initialIdx][0]);
      }

      citySelect.addEventListener('change', () => {
        if (citySelect.value === '__custom__') {
          this.state.isCustomRainfall = true;
          localStorage.setItem('gutter_last_selected_city', '__custom__');
          const customWrap = document.getElementById('gutterCustomIntensityWrap');
          if (customWrap) customWrap.style.display = 'block';
        } else {
          this.state.isCustomRainfall = false;
          this.state.cityIndex = parseInt(citySelect.value, 10);
          const chosen = this.LOCATIONS[this.state.cityIndex];
          if (chosen) {
            localStorage.setItem('gutter_last_selected_city', chosen[0]);
          }
          const customWrap = document.getElementById('gutterCustomIntensityWrap');
          if (customWrap) customWrap.style.display = 'none';
        }
        this.updateAll();
      });

    // Custom Intensity
    const customIntInput = document.getElementById('gutterCustomIntensityInput');
    if (customIntInput) {
      customIntInput.addEventListener('input', () => {
        const val = parseFloat(customIntInput.value);
        if (!isNaN(val) && val > 0) {
          this.state.customIntensity = val;
          this.updateAll();
        }
      });
    }

    // Storm Toggle
    const stormToggle = document.getElementById('gutterStormToggle');
    if (stormToggle) {
      stormToggle.querySelectorAll('.gutter-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          stormToggle.querySelectorAll('.gutter-seg-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.state.storm = parseInt(btn.dataset.storm, 10);
          this.updateAll();
        });
      });
    }

    // Roof Shape Group
    const shapeGroup = document.getElementById('gutterRoofShapeGroup');
    if (shapeGroup) {
      shapeGroup.querySelectorAll('.gutter-shape-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          shapeGroup.querySelectorAll('.gutter-shape-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.state.roofShape = btn.dataset.shape;
          this.updateAll();
        });
      });
    }

    // Dimensions
    const widthInput = document.getElementById('gutterRoofWidth');
    if (widthInput) {
      widthInput.addEventListener('input', () => {
        const parsed = this.parseDimension(widthInput.value);
        if (parsed > 0) {
          this.state.roofWidth = parsed;
          this.updateAll();
        }
      });
    }

    const lengthInput = document.getElementById('gutterRoofLength');
    if (lengthInput) {
      lengthInput.addEventListener('input', () => {
        const parsed = this.parseDimension(lengthInput.value);
        if (parsed > 0) {
          this.state.roofLength = parsed;
          this.updateAll();
        }
      });
    }

    // Pitch Input
    const pitchInput = document.getElementById('gutterPitchInput');
    if (pitchInput) {
      pitchInput.addEventListener('input', () => {
        const val = parseFloat(pitchInput.value);
        if (!isNaN(val) && val >= 0) {
          this.state.pitch = val;
          this.syncQuickPitch(val);
          this.updateAll();
        }
      });
    }

    // Quick Pitch Pills
    const quickPitchGroup = document.getElementById('gutterQuickPitchPills');
    if (quickPitchGroup) {
      quickPitchGroup.querySelectorAll('.gutter-quick-pitch').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = parseFloat(btn.dataset.pitch);
          this.state.pitch = p;
          if (pitchInput) pitchInput.value = p;
          this.syncQuickPitch(p);
          this.updateAll();
        });
      });
    }

    // Gutter Placement
    const placeGroup = document.getElementById('gutterPlacementGroup');
    if (placeGroup) {
      placeGroup.querySelectorAll('.gutter-place-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          placeGroup.querySelectorAll('.gutter-place-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.state.gutterPlacement = btn.dataset.placement;
          this.updateAll();
        });
      });
    }

    // Total Gutter Length
    const totalLenInput = document.getElementById('gutterTotalLength');
    if (totalLenInput) {
      totalLenInput.addEventListener('input', () => {
        const val = parseFloat(totalLenInput.value);
        if (!isNaN(val) && val > 0) {
          this.state.customGutterLength = val;
          if (this.state.gutterPlacement === 'custom') {
            this.updateAll();
          }
        }
      });
    }

    // Downspout Spacing
    const dsSpacingInput = document.getElementById('gutterDsSpacing');
    if (dsSpacingInput) {
      dsSpacingInput.addEventListener('input', () => {
        const val = parseFloat(dsSpacingInput.value);
        if (!isNaN(val) && val >= 5) {
          this.state.dsSpacing = val;
          this.updateAll();
        }
      });
    }

    // Downspout Type
    const dsTypeSelect = document.getElementById('gutterDsTypeSelect');
    if (dsTypeSelect) {
      dsTypeSelect.value = this.state.dsType;
      dsTypeSelect.addEventListener('change', () => {
        this.state.dsType = dsTypeSelect.value;
        this.updateAll();
      });
    }

    // Diagram Tool Toggles
    this.bindToolToggle('btnToggleFlow', 'showFlow');
    this.bindToolToggle('btnToggleDims', 'showDims');
    this.bindToolToggle('btnToggleZones', 'showZones');

    // Code Tables Modal
    const codeBtn = document.getElementById('gutterViewCodeTablesBtn');
    const codeModal = document.getElementById('gutterCodeModal');
    const closeBtn = document.getElementById('gutterCloseCodeModal');
    const backdrop = document.getElementById('gutterCodeModalBackdrop');

    const openModal = () => {
      this.populateCodeModal();
      if (codeModal) codeModal.style.display = 'flex';
    };
    const closeModal = () => {
      if (codeModal) codeModal.style.display = 'none';
    };

    codeBtn?.addEventListener('click', openModal);
    closeBtn?.addEventListener('click', closeModal);
    backdrop?.addEventListener('click', closeModal);

    // Copy Spec
    const copyBtn = document.getElementById('gutterCopySpecBtn');
    copyBtn?.addEventListener('click', () => this.copySpecification());

    this.updateAll();
  },

  bindToolToggle(id, stateKey) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      this.state.viewOptions[stateKey] = !this.state.viewOptions[stateKey];
      btn.classList.toggle('active', this.state.viewOptions[stateKey]);
      this.drawRoofDiagram();
    });
  },

  syncQuickPitch(val) {
    const quickPitchGroup = document.getElementById('gutterQuickPitchPills');
    if (!quickPitchGroup) return;
    quickPitchGroup.querySelectorAll('.gutter-quick-pitch').forEach(b => {
      b.classList.toggle('active', parseFloat(b.dataset.pitch) === val);
    });
  },

  parseDimension(str) {
    if (!str) return 0;
    if (typeof str === 'number') return str;
    str = str.trim();
    // Feet & Inches e.g. 40' 6" or 40'
    const fiMatch = str.match(/^(\d+(?:\.\d+)?)\s*['’]\s*(?:(\d+(?:\.\d+)?)\s*["”])?$/);
    if (fiMatch) {
      const ft = parseFloat(fiMatch[1]) || 0;
      const inch = parseFloat(fiMatch[2]) || 0;
      return ft + inch / 12;
    }
    const num = parseFloat(str);
    return isNaN(num) ? 0 : num;
  },

  // SMACNA Pitch Multiplier
  getPitchFactor(pitch) {
    if (pitch <= 3) return { factor: 1.00, text: 'Level to 3/12' };
    if (pitch <= 5) return { factor: 1.05, text: '4/12 to 5/12' };
    if (pitch <= 8) return { factor: 1.10, text: '6/12 to 8/12' };
    if (pitch <= 11) return { factor: 1.20, text: '9/12 to 11/12' };
    if (pitch <= 12) return { factor: 1.30, text: '12/12 pitch' };
    return { factor: 1.50, text: '> 12/12 steep pitch' };
  },

  updateAll() {
    const {
      cityIndex, isCustomRainfall, customIntensity, storm,
      roofWidth, roofLength, pitch, gutterPlacement, dsSpacing, dsType
    } = this.state;

    // 1. Rainfall intensity & Drainable Area
    let cityData = this.LOCATIONS[cityIndex] || this.LOCATIONS[0];
    let intensity, drainAreaFactor, cityName;
    if (isCustomRainfall) {
      intensity = customIntensity;
      drainAreaFactor = Math.max(10, Math.round(96.15 / intensity * 10));
      cityName = 'Custom Station';
    } else {
      cityName = cityData[0];
      if (storm === 10) {
        intensity = cityData[1];
        drainAreaFactor = cityData[3];
      } else {
        intensity = cityData[2];
        drainAreaFactor = cityData[4];
      }
    }

    // 2. Areas & Pitch Factor
    const planArea = roofWidth * roofLength;
    const { factor: pitchFactor, text: pitchText } = this.getPitchFactor(pitch);
    const designArea = planArea * pitchFactor;

    // 3. Gutter Total Length
    let totalGutterLength = 0;
    if (gutterPlacement === 'dual-eaves') {
      totalGutterLength = 2 * roofLength;
    } else if (gutterPlacement === 'single-eave') {
      totalGutterLength = roofLength;
    } else if (gutterPlacement === 'perimeter') {
      totalGutterLength = 2 * (roofWidth + roofLength);
    } else {
      totalGutterLength = this.state.customGutterLength;
    }

    const totalLenInput = document.getElementById('gutterTotalLength');
    if (totalLenInput && gutterPlacement !== 'custom') {
      totalLenInput.value = Math.round(totalGutterLength);
    }

    // 4. Downspout Quantity & Catchment Area
    let minDsCount = Math.max(1, Math.ceil(totalGutterLength / dsSpacing));
    // If dual eaves, distribute downspouts symmetrically (at least 1 per eave; prefer even count)
    if (gutterPlacement === 'dual-eaves' && minDsCount % 2 !== 0 && minDsCount > 1) {
      minDsCount += 1;
    }
    const effectiveSpacing = (totalGutterLength / minDsCount).toFixed(1);
    const maxDsArea = designArea / (totalGutterLength / dsSpacing);
    const areaPerDsActual = designArea / minDsCount;
    const minDsSize = maxDsArea / drainAreaFactor;

    // 5. SMACNA Hydraulic Rectangular Gutter Sizing Formula:
    // W = ceil( 0.0106 * M^(-4/7) * (dsLength)^(3/28) * (maxDsArea * I)^(5/14) * 12 )
    const M = 1.0; // Depth-to-width ratio
    const m_calc = 0.0106 * Math.pow(M, -0.5714285714);
    const l_calc = Math.pow(dsSpacing, 0.1071428571);
    const ia_calc = Math.pow(maxDsArea * intensity, 0.3571428571);
    const minGutterWidth = Math.max(4, Math.ceil(m_calc * l_calc * ia_calc * 12));
    const minGutterDepth = Math.max(4, Math.ceil(minGutterWidth * M));

    // 6. Gutter Model Recommendation
    let recGutterModel = '', recGutterTitle = '', recGutterNotes = '';
    if (minGutterWidth <= 5 && minGutterDepth <= 6) {
      recGutterModel = 'Standard Commercial Box';
      recGutterTitle = '6″ Commercial Box Gutter';
      recGutterNotes = `6″W × 5″D continuous box profile (16″ girth). Exceeds minimum required ${minGutterWidth}″ × ${minGutterDepth}″.`;
    } else if (minGutterWidth <= 6 && minGutterDepth <= 6.5) {
      recGutterModel = 'High-Capacity Box';
      recGutterTitle = '7″ High-Capacity Box Gutter';
      recGutterNotes = `6″W × 6.5″D continuous box profile (21″ girth). Handles heavy commercial runoff capacity.`;
    } else {
      recGutterModel = 'Custom Heavy Box';
      recGutterTitle = `${Math.max(7, minGutterWidth)}″ Commercial Box Gutter`;
      recGutterNotes = `Custom commercial box profile with expansion joints. Standard profiles insufficient for this design area.`;
    }

    // 7. Downspout Sizing Recommendation (SMACNA / IPC Table 1106.3 Matrix)
    let recDsSize = '', recDsModel = '', recDsNotes = '', dsAreaInches = 0, ipcMaxFlowGpm = 120;
    if (dsType === 'Plain round') {
      if (minDsSize <= 5.94) {
        recDsSize = '3″ dia. Plain Round';
        recDsModel = 'Architectural Round Leader';
        dsAreaInches = 7.1;
        ipcMaxFlowGpm = 92;
      } else if (minDsSize <= 11.04) {
        recDsSize = '4″ dia. Plain Round';
        recDsModel = 'Commercial Round Leader';
        dsAreaInches = 12.6;
        ipcMaxFlowGpm = 192;
      } else if (minDsSize <= 17.71) {
        recDsSize = '5″ dia. Plain Round';
        recDsModel = 'Heavy Commercial Leader';
        dsAreaInches = 19.6;
        ipcMaxFlowGpm = 360;
      } else if (minDsSize <= 26.95) {
        recDsSize = '6″ dia. Plain Round';
        recDsModel = 'Industrial Round Leader';
        dsAreaInches = 28.3;
        ipcMaxFlowGpm = 563;
      } else {
        recDsSize = '8″ dia. Plain Round';
        recDsModel = 'Schedule 40 Leader';
        dsAreaInches = 50.3;
        ipcMaxFlowGpm = 1208;
      }
    } else if (dsType === 'Corrugated round') {
      if (minDsSize <= 5.94) {
        recDsSize = '3″ dia. Corrugated Round';
        recDsModel = 'Architectural Round';
        dsAreaInches = 7.1;
        ipcMaxFlowGpm = 92;
      } else if (minDsSize <= 11.04) {
        recDsSize = '4″ dia. Corrugated Round';
        recDsModel = 'Architectural Round';
        dsAreaInches = 12.6;
        ipcMaxFlowGpm = 192;
      } else if (minDsSize <= 17.72) {
        recDsSize = '5″ dia. Corrugated Round';
        recDsModel = 'Commercial Round';
        dsAreaInches = 19.6;
        ipcMaxFlowGpm = 360;
      } else {
        recDsSize = '6″ dia. Corrugated Round';
        recDsModel = 'Commercial Round';
        dsAreaInches = 28.3;
        ipcMaxFlowGpm = 563;
      }
    } else if (dsType === 'Plain rectangular') {
      if (minDsSize <= 3.00) {
        recDsSize = '1.75″ × 2.25″ Rectangular';
        recDsModel = 'Standard Commercial Leader';
        dsAreaInches = 3.9;
        ipcMaxFlowGpm = 23;
      } else if (minDsSize <= 4.80) {
        recDsSize = '2″ × 3″ Commercial Rect.';
        recDsModel = 'Standard Commercial Leader';
        dsAreaInches = 6.0;
        ipcMaxFlowGpm = 44;
      } else if (minDsSize <= 10.31) {
        recDsSize = '3″ × 4″ Commercial Rect.';
        recDsModel = 'Standard Commercial Leader';
        dsAreaInches = 12.0;
        ipcMaxFlowGpm = 120;
      } else if (minDsSize <= 15.75) {
        recDsSize = '3.75″ × 4.75″ Heavy Rect.';
        recDsModel = 'Heavy Commercial Leader';
        dsAreaInches = 17.8;
        ipcMaxFlowGpm = 170;
      } else {
        recDsSize = '4″ × 6″ Industrial Rect.';
        recDsModel = 'Industrial Commercial Leader';
        dsAreaInches = 24.0;
        ipcMaxFlowGpm = 330;
      }
    } else {
      // Corrugated rectangular
      if (minDsSize <= 3.00) {
        recDsSize = '1.75″ × 2.25″';
        recDsModel = 'Residential Leader';
        dsAreaInches = 3.9;
        ipcMaxFlowGpm = 23;
      } else if (minDsSize <= 6.38) {
        recDsSize = '2.37″ × 3.25″';
        recDsModel = 'Residential Leader';
        dsAreaInches = 7.7;
        ipcMaxFlowGpm = 58;
      } else if (minDsSize <= 10.00) {
        recDsSize = '2.75″ × 4.25″';
        recDsModel = 'Standard Commercial Leader';
        dsAreaInches = 11.7;
        ipcMaxFlowGpm = 120;
      } else {
        recDsSize = '3.75″ × 5″';
        recDsModel = 'Heavy Commercial Leader';
        dsAreaInches = 18.75;
        ipcMaxFlowGpm = 170;
      }
    }

    recDsNotes = `Cross-sectional area: ${dsAreaInches.toFixed(1)} sq. in. (SMACNA min 7.0 sq. in. for commercial).`;

    // 8. Hydraulic Flow Rate (Rational Method IPC Chapter 11): Q = (A * I) / 96.15 GPM
    const totalFlowGpm = (designArea * intensity) / 96.15;
    const flowPerDsGpm = totalFlowGpm / minDsCount;
    const ipcCapRatio = (flowPerDsGpm / ipcMaxFlowGpm) * 100;
    const isIpcPass = flowPerDsGpm <= ipcMaxFlowGpm;

    // Cache results
    this.results = {
      cityName, intensity, storm, drainAreaFactor,
      planArea, pitchFactor, pitchText, designArea,
      totalGutterLength, minDsCount, effectiveSpacing, maxDsArea, areaPerDsActual,
      minGutterWidth, minGutterDepth, recGutterModel, recGutterTitle, recGutterNotes,
      recDsSize, recDsModel, recDsNotes, dsAreaInches,
      totalFlowGpm, flowPerDsGpm, ipcMaxFlowGpm, ipcCapRatio, isIpcPass
    };

    // Update DOM
    this.renderUI();
  },

  renderUI() {
    const r = this.results;
    if (!r.cityName) return;

    // Header & Badges
    const stormBadge = document.getElementById('gutterStormRateBadge');
    if (stormBadge) stormBadge.textContent = `${r.intensity.toFixed(1)} in./hr (${r.storm}-Yr)`;

    const pitchBadge = document.getElementById('gutterPitchFactorBadge');
    if (pitchBadge) pitchBadge.textContent = `Factor: ${r.pitchFactor.toFixed(2)}×`;

    const intensityVal = document.getElementById('gutterIntensityVal');
    if (intensityVal) intensityVal.textContent = `${r.intensity.toFixed(1)} in./hr`;

    const drainAreaVal = document.getElementById('gutterDrainAreaVal');
    if (drainAreaVal) drainAreaVal.textContent = `${r.drainAreaFactor} sq. ft.`;

    const pitchFactorText = document.getElementById('gutterPitchFactorText');
    if (pitchFactorText) {
      pitchFactorText.innerHTML = `SMACNA Multiplier: <strong>${r.pitchFactor.toFixed(2)}</strong> (${r.pitchText})`;
    }

    const pitchMultVal = document.getElementById('gutterPitchMultVal');
    if (pitchMultVal) pitchMultVal.textContent = r.pitchFactor.toFixed(2);

    const planAreaVal = document.getElementById('gutterPlanAreaVal');
    if (planAreaVal) planAreaVal.textContent = `${Math.round(r.planArea).toLocaleString()} sq. ft.`;

    const designAreaVal = document.getElementById('gutterDesignAreaVal');
    if (designAreaVal) designAreaVal.textContent = `${Math.round(r.designArea).toLocaleString()} sq. ft.`;

    // Gutter Results
    const resGutterModel = document.getElementById('resGutterModelBadge');
    if (resGutterModel) resGutterModel.textContent = r.recGutterModel;

    const resGutterTitle = document.getElementById('resGutterTitle');
    if (resGutterTitle) resGutterTitle.textContent = r.recGutterTitle;

    const resGutterMinDims = document.getElementById('resGutterMinDims');
    if (resGutterMinDims) resGutterMinDims.textContent = `${r.minGutterWidth} in Width x ${r.minGutterDepth} in Depth`;

    const resGutterNotes = document.getElementById('resGutterNotes');
    if (resGutterNotes) resGutterNotes.textContent = r.recGutterNotes;

    // Downspout Results
    const resDsModel = document.getElementById('resDsModelBadge');
    if (resDsModel) resDsModel.textContent = r.recDsModel;

    const resDsTitle = document.getElementById('resDsTitle');
    if (resDsTitle) resDsTitle.textContent = r.recDsSize;

    const resDsCount = document.getElementById('resDsCount');
    if (resDsCount) resDsCount.textContent = `( ${r.minDsCount} ) Downspouts`;

    const resDsSpacing = document.getElementById('resDsSpacing');
    if (resDsSpacing) resDsSpacing.textContent = `${r.effectiveSpacing} ft. o.c.`;

    const resDsNotes = document.getElementById('resDsNotes');
    if (resDsNotes) resDsNotes.textContent = r.recDsNotes;

    // Pass Badge
    const codePassBadge = document.getElementById('gutterCodePassBadge');
    if (codePassBadge) {
      if (r.isIpcPass) {
        codePassBadge.className = 'gutter-code-badge pass';
        codePassBadge.textContent = 'Meets IPC 1106.3';
      } else {
        codePassBadge.className = 'gutter-code-badge';
        codePassBadge.style.background = '#fef2f2';
        codePassBadge.style.color = '#dc2626';
        codePassBadge.style.border = '1px solid #f87171';
        codePassBadge.textContent = 'Exceeds IPC Capacity';
      }
    }

    // Metrics Table
    const tDesignArea = document.getElementById('tableValDesignArea');
    if (tDesignArea) tDesignArea.textContent = `${Math.round(r.designArea).toLocaleString()} sq. ft.`;

    const tPeakQ = document.getElementById('tableValPeakQ');
    if (tPeakQ) tPeakQ.textContent = `${r.totalFlowGpm.toFixed(1)} GPM`;

    const tAreaPerDs = document.getElementById('tableValAreaPerDs');
    if (tAreaPerDs) tAreaPerDs.textContent = `${Math.round(r.areaPerDsActual).toLocaleString()} sq. ft.`;

    const tQPerDs = document.getElementById('tableValQPerDs');
    if (tQPerDs) tQPerDs.textContent = `${r.flowPerDsGpm.toFixed(1)} GPM`;

    const tIpcMaxQ = document.getElementById('tableValIpcMaxQ');
    if (tIpcMaxQ) tIpcMaxQ.textContent = `${r.ipcMaxFlowGpm} GPM`;

    const tStatusIpc = document.getElementById('tableStatusIpc');
    if (tStatusIpc) {
      if (r.isIpcPass) {
        tStatusIpc.className = 'metric-status pass';
        tStatusIpc.textContent = `Pass (${r.ipcCapRatio.toFixed(0)}% Cap)`;
      } else {
        tStatusIpc.className = 'metric-status';
        tStatusIpc.style.background = '#fee2e2';
        tStatusIpc.style.color = '#dc2626';
        tStatusIpc.textContent = `Exceeds (${r.ipcCapRatio.toFixed(0)}%)`;
      }
    }

    const tDsIndex = document.getElementById('tableValDsIndex');
    if (tDsIndex) tDsIndex.textContent = (r.maxDsArea / r.drainAreaFactor).toFixed(2);

    const tDsSpacing = document.getElementById('tableValDsSpacing');
    if (tDsSpacing) tDsSpacing.textContent = `${r.effectiveSpacing} ft`;

    // Legend bar
    const legGutterLen = document.getElementById('legGutterLen');
    if (legGutterLen) legGutterLen.textContent = `${Math.round(r.totalGutterLength)} ft`;

    const legDsCount = document.getElementById('legDsCount');
    if (legDsCount) legDsCount.textContent = `${r.minDsCount} DS`;

    // Re-draw Interactive SVG Diagram
    this.drawRoofDiagram();
  },

  // Interactive SVG Roof Footprint Diagram (Rotated 90°: Width horizontal, Length vertical)
  drawRoofDiagram() {
    const svg = document.getElementById('gutterRoofSvg');
    if (!svg) return;

    const r = this.results;
    const { roofWidth, roofLength, roofShape, gutterPlacement, viewOptions } = this.state;
    const { showFlow, showDims, showZones } = viewOptions;

    const vw = 540;
    const vh = 680;

    // Drawing area bounds with margin for dimensions
    const padX = 65;
    const padY = 55;
    const drawW = vw - 2 * padX;
    const drawH = vh - 2 * padY;

    // Aspect ratio scaling (Width horizontal, Length vertical)
    const aspect = roofWidth / roofLength;
    let rw, rh;
    if (aspect > drawW / drawH) {
      rw = drawW;
      rh = Math.max(160, Math.min(drawH, drawW / aspect));
    } else {
      rh = drawH;
      rw = Math.max(140, Math.min(drawW, drawH * aspect));
    }

    // Centered roof box
    const x0 = (vw - rw) / 2;
    const y0 = (vh - rh) / 2;
    const x1 = x0 + rw;
    const y1 = y0 + rh;
    const xc = (x0 + x1) / 2;
    const yc = (y0 + y1) / 2;

    // Generate Downspout Locations
    // Distribute downspouts along active vertical gutter eaves (Left & Right)
    const dsMarkers = [];
    const minDs = r.minDsCount || 4;

    if (gutterPlacement === 'dual-eaves') {
      const perEave = Math.ceil(minDs / 2);
      // West / Left Eave
      for (let i = 0; i < perEave; i++) {
        const t = (i + 0.5) / perEave;
        dsMarkers.push({
          id: `DS-${i + 1}`,
          name: `DS ${i + 1} (West / Left Eave)`,
          x: x0,
          y: y0 + t * rh,
          edge: 'left',
          tributary: {
            xStart: x0,
            xEnd: xc,
            yStart: y0 + (i / perEave) * rh,
            yEnd: y0 + ((i + 1) / perEave) * rh
          }
        });
      }
      // East / Right Eave
      for (let i = 0; i < perEave; i++) {
        const t = (i + 0.5) / perEave;
        const dsNum = perEave + i + 1;
        dsMarkers.push({
          id: `DS-${dsNum}`,
          name: `DS ${dsNum} (East / Right Eave)`,
          x: x1,
          y: y0 + t * rh,
          edge: 'right',
          tributary: {
            xStart: xc,
            xEnd: x1,
            yStart: y0 + (i / perEave) * rh,
            yEnd: y0 + ((i + 1) / perEave) * rh
          }
        });
      }
    } else if (gutterPlacement === 'single-eave') {
      // East / Right Eave Only
      for (let i = 0; i < minDs; i++) {
        const t = (i + 0.5) / minDs;
        dsMarkers.push({
          id: `DS-${i + 1}`,
          name: `DS ${i + 1} (East Eave)`,
          x: x1,
          y: y0 + t * rh,
          edge: 'right',
          tributary: {
            xStart: x0,
            xEnd: x1,
            yStart: y0 + (i / minDs) * rh,
            yEnd: y0 + ((i + 1) / minDs) * rh
          }
        });
      }
    } else {
      // Perimeter (4 sides) or Custom
      const corners = [
        { x: x0, y: y0 + 10, edge: 'left' },
        { x: x0, y: y1 - 10, edge: 'left' },
        { x: x1, y: y0 + 10, edge: 'right' },
        { x: x1, y: y1 - 10, edge: 'right' },
        { x: x0 + 10, y: y0, edge: 'top' },
        { x: x1 - 10, y: y0, edge: 'top' },
        { x: x0 + 10, y: y1, edge: 'bottom' },
        { x: x1 - 10, y: y1, edge: 'bottom' }
      ];
      for (let i = 0; i < minDs; i++) {
        const c = corners[i % corners.length];
        dsMarkers.push({
          id: `DS-${i + 1}`,
          name: `DS ${i + 1}`,
          x: c.x,
          y: c.y,
          edge: c.edge,
          tributary: null
        });
      }
    }

    // Build SVG Inner Elements
    let svgContent = `
      <defs>
        <!-- Background Architectural Grid Pattern -->
        <pattern id="archGridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="0.75" fill="var(--border-strong)" opacity="0.4"/>
        </pattern>
        <!-- Flow Arrow Marker -->
        <marker id="flowArrowHead" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4.5" markerHeight="4.5" orient="auto">
          <path d="M 0 1.5 L 6 4 L 0 6.5 z" fill="#0284c7"/>
        </marker>
        <!-- Dimension Line Arrows -->
        <marker id="dimArrowHead" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M 0 1.5 L 6 4 L 0 6.5 z" fill="var(--text-secondary)"/>
        </marker>
        <marker id="dimArrowHeadRev" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M 6 1.5 L 0 4 L 6 6.5 z" fill="var(--text-secondary)"/>
        </marker>
        <!-- Drop Shadow Filter -->
        <filter id="dsShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.18"/>
        </filter>
      </defs>

      <!-- Background Grid -->
      <rect width="${vw}" height="${vh}" fill="url(#archGridPattern)"/>
    `;

    // 1. Tributary Catchment Zones (Underlay)
    if (showZones) {
      dsMarkers.forEach((ds, idx) => {
        if (!ds.tributary) return;
        const { xStart, xEnd, yStart, yEnd } = ds.tributary;
        const color = (idx % 2 === 0) ? 'rgba(2, 132, 199, 0.08)' : 'rgba(56, 189, 248, 0.12)';
        svgContent += `
          <rect x="${xStart}" y="${yStart}" width="${xEnd - xStart}" height="${yEnd - yStart}" fill="${color}" stroke="rgba(2, 132, 199, 0.25)" stroke-width="1" stroke-dasharray="3,3"/>
        `;
      });
    }

    // 2. Roof Outline & Surface
    svgContent += `
      <g id="roofGeometryGroup">
        <!-- Main Roof Footprint -->
        <rect x="${x0}" y="${y0}" width="${rw}" height="${rh}" fill="rgba(59, 130, 246, 0.06)" stroke="var(--border-strong)" stroke-width="1.8" filter="url(#dsShadow)"/>
    `;

    // Roof Internal Lines based on Shape (Rotated 90°)
    if (roofShape === 'gable') {
      // Vertical Center Ridge
      svgContent += `
        <!-- Gable Vertical Ridge -->
        <line x1="${xc}" y1="${y0}" x2="${xc}" y2="${y1}" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6,4"/>
        <g transform="translate(${xc - 42}, ${yc - 10})">
          <rect width="84" height="20" rx="4" fill="var(--bg-card)" stroke="#f59e0b" stroke-width="1.2"/>
          <text x="42" y="14" fill="#f59e0b" font-size="10" font-weight="700" text-anchor="middle" font-family="-apple-system, Segoe UI, Roboto, sans-serif">ROOF RIDGE</text>
        </g>
      `;
    } else if (roofShape === 'hip') {
      // Hip Vertical Ridge & 4 Hip Rafters
      const hipOffset = Math.min(rw / 2, rh / 4);
      svgContent += `
        <!-- Hip Vertical Ridge -->
        <line x1="${xc}" y1="${y0 + hipOffset}" x2="${xc}" y2="${y1 - hipOffset}" stroke="#f59e0b" stroke-width="2.5"/>
        <!-- 4 Hip Rafters -->
        <line x1="${x0}" y1="${y0}" x2="${xc}" y2="${y0 + hipOffset}" stroke="#f59e0b" stroke-width="1.8"/>
        <line x1="${x1}" y1="${y0}" x2="${xc}" y2="${y0 + hipOffset}" stroke="#f59e0b" stroke-width="1.8"/>
        <line x1="${x0}" y1="${y1}" x2="${xc}" y2="${y1 - hipOffset}" stroke="#f59e0b" stroke-width="1.8"/>
        <line x1="${x1}" y1="${y1}" x2="${xc}" y2="${y1 - hipOffset}" stroke="#f59e0b" stroke-width="1.8"/>
      `;
    } else if (roofShape === 'shed') {
      // Monoslope High Side (Left/West) & Slope Direction toward East Eave
      svgContent += `
        <!-- Shed High Edge (Left) -->
        <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#f59e0b" stroke-width="3"/>
        <g transform="translate(${x0 + 12}, ${yc - 10})">
          <rect width="96" height="20" rx="4" fill="var(--bg-card)" stroke="#f59e0b" stroke-width="1.2"/>
          <text x="48" y="14" fill="#f59e0b" font-size="9" font-weight="700" text-anchor="middle">HIGH RIDGE SIDE</text>
        </g>
      `;
    } else {
      // Flat / Parapet
      svgContent += `
        <!-- Parapet Inner Wall Line -->
        <rect x="${x0 + 8}" y="${y0 + 8}" width="${rw - 16}" height="${rh - 16}" fill="none" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="4,4"/>
      `;
    }

    svgContent += `</g>`;

    // 3. Water Runoff Flow Arrows (Rotated 90°: Flowing horizontally towards West & East eaves)
    if (showFlow) {
      svgContent += `<g id="roofFlowArrowsGroup" opacity="0.85">`;
      if (roofShape === 'gable') {
        const numArrows = Math.max(3, Math.min(8, Math.floor(rh / 70)));
        for (let i = 0; i < numArrows; i++) {
          const ay = y0 + ((i + 0.5) / numArrows) * rh;
          // Westward flow (towards Left Eave)
          svgContent += `
            <line x1="${xc - 14}" y1="${ay}" x2="${x0 + 16}" y2="${ay}" stroke="#0284c7" stroke-width="1.6" marker-end="url(#flowArrowHead)"/>
            <!-- Eastward flow (towards Right Eave) -->
            <line x1="${xc + 14}" y1="${ay}" x2="${x1 - 16}" y2="${ay}" stroke="#0284c7" stroke-width="1.6" marker-end="url(#flowArrowHead)"/>
          `;
        }
      } else if (roofShape === 'shed') {
        const numArrows = Math.max(3, Math.min(8, Math.floor(rh / 70)));
        for (let i = 0; i < numArrows; i++) {
          const ay = y0 + ((i + 0.5) / numArrows) * rh;
          svgContent += `
            <line x1="${x0 + 32}" y1="${ay}" x2="${x1 - 16}" y2="${ay}" stroke="#0284c7" stroke-width="1.6" marker-end="url(#flowArrowHead)"/>
          `;
        }
      } else {
        // Generic arrows toward eaves left and right
        const numArrows = 4;
        for (let i = 0; i < numArrows; i++) {
          const ay = y0 + ((i + 0.5) / numArrows) * rh;
          svgContent += `
            <line x1="${xc - 14}" y1="${ay}" x2="${x0 + 16}" y2="${ay}" stroke="#0284c7" stroke-width="1.6" marker-end="url(#flowArrowHead)"/>
            <line x1="${xc + 14}" y1="${ay}" x2="${x1 - 16}" y2="${ay}" stroke="#0284c7" stroke-width="1.6" marker-end="url(#flowArrowHead)"/>
          `;
        }
      }
      svgContent += `</g>`;
    }

    // 4. Highlight Active Gutter Eaves (Vertical along Left & Right)
    svgContent += `<g id="gutterRunsGroup">`;
    if (gutterPlacement === 'dual-eaves') {
      // West / Left Eave
      svgContent += `
        <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>
        <!-- East / Right Eave -->
        <line x1="${x1}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>
      `;
    } else if (gutterPlacement === 'single-eave') {
      svgContent += `
        <line x1="${x1}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>
      `;
    } else {
      // Perimeter
      svgContent += `
        <rect x="${x0}" y="${y0}" width="${rw}" height="${rh}" fill="none" stroke="#0284c7" stroke-width="6" stroke-linejoin="round"/>
      `;
    }
    svgContent += `</g>`;

    // 5. Downspout Markers (Interactive)
    svgContent += `<g id="downspoutMarkersGroup">`;
    dsMarkers.forEach((ds) => {
      const isLeft = ds.edge === 'left';
      svgContent += `
        <g class="svg-ds-node" data-ds-id="${ds.id}" data-ds-name="${ds.name}" style="cursor: pointer;" transform="translate(${ds.x}, ${ds.y})">
          <!-- Connection / Funnel Anchor -->
          <circle cx="0" cy="0" r="6" fill="#10b981" stroke="#ffffff" stroke-width="1.8" filter="url(#dsShadow)"/>
          <!-- DS Tag Pill -->
          <g transform="translate(${isLeft ? -52 : 6}, -9)">
            <rect width="46" height="18" rx="9" fill="#10b981" stroke="#ffffff" stroke-width="1" filter="url(#dsShadow)"/>
            <text x="23" y="12.5" fill="#ffffff" font-size="9" font-weight="700" text-anchor="middle" font-family="-apple-system, Segoe UI, Roboto, sans-serif">${ds.id}</text>
          </g>
        </g>
      `;
    });
    svgContent += `</g>`;

    // 6. Dimension Lines & Annotations (Top Width, Left Length)
    if (showDims) {
      svgContent += `
        <g id="diagramDimsGroup" font-family="-apple-system, Segoe UI, Roboto, sans-serif" font-size="11" font-weight="600" fill="var(--text-secondary)">
          <!-- Top Width Callout -->
          <line x1="${x0}" y1="${y0 - 28}" x2="${x1}" y2="${y0 - 28}" stroke="var(--border-strong)" stroke-width="1.2" marker-start="url(#dimArrowHeadRev)" marker-end="url(#dimArrowHead)"/>
          <line x1="${x0}" y1="${y0 - 36}" x2="${x0}" y2="${y0 - 5}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="2,2"/>
          <line x1="${x1}" y1="${y0 - 36}" x2="${x1}" y2="${y0 - 5}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="2,2"/>
          <text x="${xc}" y="${y0 - 33}" text-anchor="middle">Width: ${roofWidth}'-0″ (${rw.toFixed(0)} px)</text>

          <!-- Left Length Callout (Rotated -90°) -->
          <line x1="${x0 - 52}" y1="${y0}" x2="${x0 - 52}" y2="${y1}" stroke="var(--border-strong)" stroke-width="1.2" marker-start="url(#dimArrowHeadRev)" marker-end="url(#dimArrowHead)"/>
          <line x1="${x0 - 58}" y1="${y0}" x2="${x0 - 5}" y2="${y0}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="2,2"/>
          <line x1="${x0 - 58}" y1="${y1}" x2="${x0 - 5}" y2="${y1}" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="2,2"/>
          <text x="${x0 - 58}" y="${yc}" text-anchor="middle" transform="rotate(-90 ${x0 - 58} ${yc})">Length: ${roofLength}'-0″ (${rh.toFixed(0)} px)</text>

          <!-- Bottom Gutter Length & DS Spacing Callout -->
          <text x="${xc}" y="${y1 + 32}" text-anchor="middle" fill="#0284c7" font-weight="700">
            Eave Run: ${roofLength}'-0″ | Spacing: ~${r.effectiveSpacing} ft. o.c.
          </text>
        </g>
      `;
    }

    // 7. Slope & Pitch Floating Badge in Center Top
    svgContent += `
      <g transform="translate(${xc - 65}, ${y0 + 14})">
        <rect width="130" height="22" rx="11" fill="var(--bg-card)" stroke="var(--border-strong)" stroke-width="1" filter="url(#dsShadow)"/>
        <text x="65" y="14.5" fill="var(--text-primary)" font-size="10" font-weight="700" text-anchor="middle" font-family="-apple-system, Segoe UI, Roboto, sans-serif">
          Pitch: ${this.state.pitch}:12 (Factor ${r.pitchFactor.toFixed(2)}×)
        </text>
      </g>
    `;

    svg.innerHTML = svgContent;

    // Attach Hover / Click Listeners to Downspout Nodes
    svg.querySelectorAll('.svg-ds-node').forEach(node => {
      const dsId = node.dataset.dsId;
      const dsName = node.dataset.dsName;
      const dsInfo = dsMarkers.find(d => d.id === dsId);

      const triggerInspect = () => {
        const inspector = document.getElementById('gutterDsInspectorText');
        if (inspector) {
          inspector.innerHTML = `
            <strong>${dsName}:</strong> Tributary Drainage Catchment = <strong>${Math.round(r.areaPerDsActual).toLocaleString()} sq. ft.</strong> | Peak Runoff = <strong>${r.flowPerDsGpm.toFixed(1)} GPM</strong> | Sized for <strong>${r.recDsSize}</strong>
          `;
        }
      };

      node.addEventListener('mouseenter', triggerInspect);
      node.addEventListener('click', triggerInspect);
    });
  },

  // Copy Drainage Specification
  copySpecification() {
    const r = this.results;
    if (!r.cityName) return;

    const specText = `========================================================
ROOF GUTTER & DOWNSPOUT CALCULATION
========================================================
Project Location:      ${r.cityName}
Rainfall Intensity:    ${r.intensity.toFixed(1)} in./hr (${r.storm}-Year Storm Design)
Drainable Area Metric: ${r.drainAreaFactor} sq. ft. per downspout

ROOF FOOTPRINT & GEOMETRY:
Roof Plan Dimensions:  ${this.state.roofWidth}'-0″ Width × ${this.state.roofLength}'-0″ Length
Roof Geometry Type:    ${this.state.roofShape.toUpperCase()}
Roof Slope / Pitch:    ${this.state.pitch}:12 (SMACNA Pitch Multiplier: ${r.pitchFactor.toFixed(2)}×)
Total Plan Area:       ${Math.round(r.planArea).toLocaleString()} sq. ft.
Effective Design Area: ${Math.round(r.designArea).toLocaleString()} sq. ft. (Area × Pitch Factor)

GUTTER SPECIFICATION:
Total Gutter Run:       ${Math.round(r.totalGutterLength)} linear ft.
Recommended Profile:    ${r.recGutterTitle}
Min. Required Section:  ${r.minGutterWidth}″ Width × ${r.minGutterDepth}″ Depth

DOWNSPOUT SPECIFICATION:
Minimum Quantity:       ${r.minDsCount} Downspouts
Spacing on Center:      ~${r.effectiveSpacing} ft. o.c.
Minimum Profile & Type: ${r.recDsSize} (${this.state.dsType})

DISCLAIMER:
This calculation is for preliminary schematic sizing and layout intent only. Actual gutter dimensions, leader routing, secondary emergency overflow scuppers, and final downspout count shall be engineered, confirmed, and stamped by the project's licensed Professional Plumbing Designer / Mechanical Engineer in accordance with local jurisdictional codes and site-specific civil storm water management criteria.
========================================================`;

    if (typeof copyTextToClipboard === 'function') {
      copyTextToClipboard(specText);
    } else {
      navigator.clipboard?.writeText(specText).then(() => {
        if (typeof showToast === 'function') {
          showToast('Copied full calculation specification to clipboard!');
        }
      });
    }
  },

  // Code Sizing Tables Modal Builder
  populateCodeModal() {
    const body = document.getElementById('gutterCodeModalBody');
    if (!body) return;

    body.innerHTML = `
      <!-- IPC Chapter 11 Table 1106.3 -->
      <div class="modal-code-section">
        <h4>1. International Plumbing Code (IPC) Table 1106.3: Vertical Leader (Downspout) Sizing</h4>
        <p>Maximum allowable flow capacity in Gallons Per Minute (GPM) for vertical roof leaders:</p>
        <table class="modal-code-table">
          <thead>
            <tr>
              <th>Profile Shape</th>
              <th>Dimensions</th>
              <th>Cross-Section Area</th>
              <th>Max Flow Rate (GPM)</th>
              <th>Equivalent Roof Area @ 3.0″/hr</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Round Leader</td><td>2″ diameter</td><td>3.1 sq. in.</td><td><strong>30 GPM</strong></td><td>960 sq. ft.</td></tr>
            <tr><td>Round Leader</td><td>3″ diameter</td><td>7.1 sq. in.</td><td><strong>92 GPM</strong></td><td>2,940 sq. ft.</td></tr>
            <tr><td>Round Leader</td><td>4″ diameter</td><td>12.6 sq. in.</td><td><strong>192 GPM</strong></td><td>6,140 sq. ft.</td></tr>
            <tr><td>Round Leader</td><td>5″ diameter</td><td>19.6 sq. in.</td><td><strong>360 GPM</strong></td><td>11,520 sq. ft.</td></tr>
            <tr><td>Round Leader</td><td>6″ diameter</td><td>28.3 sq. in.</td><td><strong>563 GPM</strong></td><td>18,000 sq. ft.</td></tr>
            <tr><td>Rectangular Leader</td><td>1.75″ × 2.25″</td><td>3.9 sq. in.</td><td><strong>23 GPM</strong></td><td>736 sq. ft.</td></tr>
            <tr><td>Rectangular Leader</td><td>2″ × 3″</td><td>6.0 sq. in.</td><td><strong>44 GPM</strong></td><td>1,408 sq. ft.</td></tr>
            <tr><td>Rectangular Leader</td><td>2″ × 4″</td><td>8.0 sq. in.</td><td><strong>58 GPM</strong></td><td>1,856 sq. ft.</td></tr>
            <tr><td>Rectangular Leader</td><td>3″ × 4″</td><td>12.0 sq. in.</td><td><strong>120 GPM</strong></td><td>3,840 sq. ft.</td></tr>
            <tr><td>Rectangular Leader</td><td>3.75″ × 4.75″</td><td>17.8 sq. in.</td><td><strong>170 GPM</strong></td><td>5,440 sq. ft.</td></tr>
            <tr><td>Rectangular Leader</td><td>4″ × 6″</td><td>24.0 sq. in.</td><td><strong>330 GPM</strong></td><td>10,560 sq. ft.</td></tr>
          </tbody>
        </table>
      </div>

      <!-- SMACNA Table 1-1 Pitch Adjustment -->
      <div class="modal-code-section">
        <h4>2. SMACNA Architectural Sheet Metal Manual (ASMM) Table 1-1: Roof Pitch Factors</h4>
        <p>Multiplier applied to the horizontal plan footprint area to account for wind-driven rainfall capture:</p>
        <table class="modal-code-table">
          <thead>
            <tr>
              <th>Roof Pitch / Slope</th>
              <th>Pitch Angle (Degrees)</th>
              <th>Area Multiplier Factor</th>
              <th>Application Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Level to 3 in./ft. (0:12 to 3:12)</td><td>0° to 14.0°</td><td><strong>1.00</strong></td><td>Standard flat &amp; low-slope roofs</td></tr>
            <tr><td>4 in./ft. to 5 in./ft. (4:12 to 5:12)</td><td>18.4° to 22.6°</td><td><strong>1.05</strong></td><td>Standard residential pitched roofs</td></tr>
            <tr><td>6 in./ft. to 8 in./ft. (6:12 to 8:12)</td><td>26.6° to 33.7°</td><td><strong>1.10</strong></td><td>Moderate to steep slopes</td></tr>
            <tr><td>9 in./ft. to 11 in./ft. (9:12 to 11:12)</td><td>36.9° to 42.5°</td><td><strong>1.20</strong></td><td>Steep pitched roofs</td></tr>
            <tr><td>12 in./ft. (12:12 pitch)</td><td>45.0°</td><td><strong>1.30</strong></td><td>45-degree gable/hip roofs</td></tr>
            <tr><td>Greater than 12 in./ft. (&gt; 12:12)</td><td>&gt; 45.0°</td><td><strong>1.50</strong></td><td>Mansards, towers, and steep steeples</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Standard Commercial Systems -->
      <div class="modal-code-section">
        <h4>3. Standard Commercial Box Gutter &amp; Downspout Profiles (SMACNA ASMM)</h4>
        <table class="modal-code-table">
          <thead>
            <tr>
              <th>Profile Class</th>
              <th>Dimensions (W × D)</th>
              <th>Girth / Section</th>
              <th>Profile Features</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>6″ Commercial Box Gutter</strong></td><td>6″ Wide × 5″ Tall</td><td>16.0″ Girth</td><td>Continuous commercial box gutter (SMACNA ASMM Fig. 1-2). Hidden heavy-duty brackets.</td></tr>
            <tr><td><strong>7″ High-Capacity Box Gutter</strong></td><td>6″ Wide × 6.5″ Tall</td><td>21.0″ Girth</td><td>High-capacity commercial box gutter for larger roof catchment areas.</td></tr>
            <tr><td><strong>4″ × 4″ Square Downspout</strong></td><td>4″ × 4″ Square Downspout</td><td>16.0 sq. in.</td><td>Commercial architectural smooth square leader. High discharge rate.</td></tr>
            <tr><td><strong>5″ × 6″ Rectangular DS</strong></td><td>5″ × 6″ Rectangular DS</td><td>30.0 sq. in.</td><td>Heavy-duty commercial downspout for industrial and high-volume applications.</td></tr>
          </tbody>
        </table>
      </div>
    `;
  }
};

window.GutterCalculator = GutterCalculator;


