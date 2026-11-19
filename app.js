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

    // Metric conversions
    const mmMatch = trimmed.match(/^([0-9.]+)\s*mm$/);
    if (mmMatch) return parseFloat(mmMatch[1]) / 25.4;

    const cmMatch = trimmed.match(/^([0-9.]+)\s*cm$/);
    if (cmMatch) return parseFloat(cmMatch[1]) / 2.54;

    const mMatch = trimmed.match(/^([0-9.]+)\s*m$/);
    if (mMatch) return (parseFloat(mMatch[1]) * 1000) / 25.4;

    // Hyphenated carpenter: "12-4-3/8"
    const dashMatch = trimmed.match(/^(\d+)[\s-]+(\d+)[\s-]+(\d+)\/(\d+)["'']?$/);
    if (dashMatch) {
      const ft = parseInt(dashMatch[1], 10);
      const inc = parseInt(dashMatch[2], 10);
      const frac = parseInt(dashMatch[3], 10) / parseInt(dashMatch[4], 10);
      return ft * 12 + inc + frac;
    }

    let totalInches = 0;
    let s = trimmed.replace(/"/g, ' in ').replace(/'/g, ' ft ').replace(/′/g, ' ft ').replace(/″/g, ' in ');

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

    if (totalInches === 0 && !isNaN(parseFloat(trimmed))) {
      return parseFloat(trimmed);
    }

    return totalInches;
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
      this.barToggleBtn.textContent = isSci ? '🧮 Std' : '🔬 Sci';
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
    if (heroEl) heroEl.textContent = `${numRisers} Risers @ ${MathEngine.formatTotalInchesFrac(riserHeight, 16)}`;
    if (subEl) subEl.textContent = `${numTreads} Treads @ ${targetTread}″ · Total Run: ${MathEngine.formatFeetInches(runFit)}`;
  }
};

// ==========================================================================
// 11. ARCHITECTURAL SCALE TOOL
// ==========================================================================
const ScaleTool = {
  init() {
    const scaleSelect = document.getElementById('scaleSelectTool');
    const paperIn = document.getElementById('scalePaperInches');
    const realFt = document.getElementById('scaleRealFt');
    const realIn = document.getElementById('scaleRealIn');

    const update = () => {
      const scale = parseFloat(scaleSelect?.value) || 48;
      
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
    };

    if (scaleSelect) scaleSelect.addEventListener('change', update);
    if (paperIn) paperIn.addEventListener('input', update);
    if (realFt) realFt.addEventListener('input', update);
    if (realIn) realIn.addEventListener('input', update);

    update();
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
      'standard': { icon: '🧮', text: 'Standard' },
      'scientific': { icon: '🔬', text: 'Scientific' },
      'architectural': { icon: '📐', text: 'Architectural' }
    }[this.currentSubMode] || { icon: '🧮', text: 'Standard' };

    if (btn) {
      const iconSpan = btn.querySelector('.toggle-icon');
      const textSpan = btn.querySelector('.toggle-text');
      if (iconSpan) iconSpan.textContent = info.icon;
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
  tags: [], // Array of { x, y, id }
  activeMode: 'add', // 'add', 'delete', 'sample', or 'highlight'
  countingArea: null, // { x, y, width, height } in original image coordinates
  isDraggingArea: false,
  dragStart: null,
  dragCurrent: null,
  tagColor: '#ef4444',
  tagSize: 'auto', // 'auto', 'small', 'medium', 'large'
  showNumbers: true,
  sensitivity: 50,
  preset: 'circles', // 'circles', 'contrast', 'general'
  objectRadius: 19, // ~38px default diameter
  isInitialized: false,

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
    document.getElementById('counterUploadBtn')?.addEventListener('click', () => {
      this.fileInput?.click();
    });

    this.fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) this.loadFile(file);
    });

    // Drag & Drop Handlers on Drop Zone
    const dropZone = document.getElementById('counterDropZone');
    if (dropZone) {
      dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--accent-color)';
      });
      dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = '';
      });
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '';
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
          this.loadFile(file);
        }
      });
    }

    // Sample selector
    document.getElementById('counterSampleSelect')?.addEventListener('change', (e) => {
      const sample = e.target.value;
      if (sample) this.loadSample(sample);
    });

    // Quick sample chips in empty state
    document.querySelectorAll('.sample-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const sample = chip.dataset.sample;
        if (sample) {
          const select = document.getElementById('counterSampleSelect');
          if (select) select.value = sample;
          this.loadSample(sample);
        }
      });
    });

    // Detection Preset selector
    document.getElementById('counterPresetSelect')?.addEventListener('change', (e) => {
      this.preset = e.target.value;
      this.runAutoCount();
    });

    // Mode Buttons (Add / Remove / Sample / Highlight)
    document.getElementById('counterAddModeBtn')?.addEventListener('click', () => {
      this.setMode('add');
    });

    document.getElementById('counterDelModeBtn')?.addEventListener('click', () => {
      this.setMode('delete');
    });

    document.getElementById('counterSampleObjectBtn')?.addEventListener('click', () => {
      this.setMode(this.activeMode === 'sample' ? 'add' : 'sample');
    });

    document.getElementById('counterHighlightBtn')?.addEventListener('click', () => {
      this.setMode(this.activeMode === 'highlight' ? 'add' : 'highlight');
    });

    document.getElementById('counterClearAreaBtn')?.addEventListener('click', () => {
      this.countingArea = null;
      this.updateAreaUI();
      this.runAutoCount();
      showToast('Cleared highlight zone. Counting entire image.');
    });

    // Auto Count Button
    document.getElementById('counterAutoBtn')?.addEventListener('click', () => {
      this.runAutoCount();
    });

    // Clear Button
    document.getElementById('counterClearBtn')?.addEventListener('click', () => {
      this.tags = [];
      this.updateUI();
      showToast('Cleared all tags');
    });

    // Object Diameter Slider
    const objSizeSlider = document.getElementById('counterObjSize');
    const objSizeVal = document.getElementById('counterObjSizeVal');
    objSizeSlider?.addEventListener('input', (e) => {
      const diameter = parseInt(e.target.value, 10);
      this.objectRadius = Math.round(diameter / 2);
      if (objSizeVal) objSizeVal.textContent = `${diameter}px`;
      this.render();
    });
    objSizeSlider?.addEventListener('change', () => {
      this.runAutoCount();
    });

    // Sensitivity Slider
    const sensSlider = document.getElementById('counterSensitivity');
    const sensVal = document.getElementById('counterSensitivityVal');
    sensSlider?.addEventListener('input', (e) => {
      this.sensitivity = parseInt(e.target.value, 10);
      if (sensVal) sensVal.textContent = `${this.sensitivity}%`;
    });
    sensSlider?.addEventListener('change', () => {
      this.runAutoCount();
    });

    // Tag Size
    document.getElementById('counterTagSize')?.addEventListener('change', (e) => {
      this.tagSize = e.target.value;
      this.render();
    });

    // Color Palette
    document.querySelectorAll('.color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        this.tagColor = dot.dataset.color || '#ef4444';
        this.render();
      });
    });

    // Show Numbers Checkbox
    document.getElementById('counterShowNumbers')?.addEventListener('change', (e) => {
      this.showNumbers = e.target.checked;
      this.render();
    });

    // Canvas Interactive Events (Click, Drag Highlight, Delete, Sample)
    if (this.canvas) {
      this.canvas.addEventListener('mousedown', (e) => {
        if (!this.currentImage) return;
        if (this.activeMode === 'highlight') {
          const rect = this.canvas.getBoundingClientRect();
          const scaleX = this.canvas.width / rect.width;
          const scaleY = this.canvas.height / rect.height;
          const x = (e.clientX - rect.left) * scaleX;
          const y = (e.clientY - rect.top) * scaleY;
          this.isDraggingArea = true;
          this.dragStart = { x, y };
          this.dragCurrent = { x, y };
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (this.isDraggingArea && this.dragStart && this.canvas) {
          const rect = this.canvas.getBoundingClientRect();
          const scaleX = this.canvas.width / rect.width;
          const scaleY = this.canvas.height / rect.height;
          const x = Math.max(0, Math.min(this.canvas.width, (e.clientX - rect.left) * scaleX));
          const y = Math.max(0, Math.min(this.canvas.height, (e.clientY - rect.top) * scaleY));
          this.dragCurrent = { x, y };
          this.render();
        }
      });

      window.addEventListener('mouseup', () => {
        if (this.isDraggingArea && this.dragStart && this.dragCurrent) {
          const x1 = Math.min(this.dragStart.x, this.dragCurrent.x);
          const y1 = Math.min(this.dragStart.y, this.dragCurrent.y);
          const x2 = Math.max(this.dragStart.x, this.dragCurrent.x);
          const y2 = Math.max(this.dragStart.y, this.dragCurrent.y);
          const w = x2 - x1;
          const h = y2 - y1;

          this.isDraggingArea = false;
          this.dragStart = null;
          this.dragCurrent = null;

          if (w > 20 && h > 20) {
            this.countingArea = {
              x: Math.round(x1),
              y: Math.round(y1),
              width: Math.round(w),
              height: Math.round(h)
            };
            this.updateAreaUI();
            this.setMode('add');
            this.runAutoCount();
            showToast(`Highlight zone set (${Math.round(w)}×${Math.round(h)}px). Counted ${this.tags.length} items`);
          } else {
            this.render();
          }
        }
      });

      this.canvas.addEventListener('click', (e) => {
        if (!this.currentImage) return;
        if (this.isDraggingArea) return;
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        if (this.activeMode === 'sample') {
          this.sampleObjectAt(x, y);
        } else if (this.activeMode === 'delete') {
          this.removeTagAt(x, y);
        } else if (this.activeMode === 'add') {
          this.addTag(x, y);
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

    // Export & Calculator Integration
    document.getElementById('counterSendToCalcBtn')?.addEventListener('click', () => {
      this.sendToCalculator();
    });

    document.getElementById('counterExportImageBtn')?.addEventListener('click', () => {
      this.exportImage();
    });

    document.getElementById('counterCopyCountBtn')?.addEventListener('click', () => {
      const count = this.tags.length;
      navigator.clipboard?.writeText(String(count));
      showToast(`Copied count: ${count}`);
    });
  },

  setMode(mode) {
    this.activeMode = mode;
    document.getElementById('counterAddModeBtn')?.classList.toggle('active', mode === 'add');
    document.getElementById('counterDelModeBtn')?.classList.toggle('active', mode === 'delete');
    document.getElementById('counterSampleObjectBtn')?.classList.toggle('active', mode === 'sample');
    document.getElementById('counterHighlightBtn')?.classList.toggle('active', mode === 'highlight');

    if (this.canvas) {
      if (mode === 'delete') {
        this.canvas.style.cursor = 'not-allowed';
      } else if (mode === 'sample') {
        this.canvas.style.cursor = 'crosshair';
        if (this.statusMsg) {
          this.statusMsg.textContent = '🎯 Guide Object: Click on any ONE pipe or object in the image to calibrate size and detection model.';
        }
        showToast('Click on 1 object to calibrate size');
      } else if (mode === 'highlight') {
        this.canvas.style.cursor = 'crosshair';
        if (this.statusMsg) {
          this.statusMsg.textContent = '🖍️ Highlight Tool: Click and drag on the photo to draw your counting area (e.g. around the logs).';
        }
        showToast('Drag on photo to highlight counting area');
      } else {
        this.canvas.style.cursor = 'crosshair';
      }
    }
  },

  updateAreaUI() {
    const clearBtn = document.getElementById('counterClearAreaBtn');
    if (clearBtn) {
      clearBtn.style.display = this.countingArea ? 'inline-flex' : 'none';
    }
    const highlightBtn = document.getElementById('counterHighlightBtn');
    if (highlightBtn) {
      if (this.countingArea) {
        highlightBtn.classList.add('has-area');
        highlightBtn.title = `Highlighted area active (${this.countingArea.width}×${this.countingArea.height}px). Click to re-draw.`;
      } else {
        highlightBtn.classList.remove('has-area');
        highlightBtn.title = 'Click & drag on photo to highlight counting area';
      }
    }
    this.render();
  },

  isInsideCountingArea(x, y) {
    if (!this.countingArea) return true;
    const { x: ax, y: ay, width: aw, height: ah } = this.countingArea;
    return x >= ax && x <= ax + aw && y >= ay && y <= ay + ah;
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
        this.countingArea = null;
        this.updateAreaUI();
        if (this.emptyState) this.emptyState.style.display = 'none';

        // Auto-estimate default object diameter based on image resolution
        const autoRadius = Math.max(12, Math.min(50, Math.round(Math.min(this.imageWidth, this.imageHeight) / 30)));
        this.objectRadius = autoRadius;
        const slider = document.getElementById('counterObjSize');
        if (slider) slider.value = autoRadius * 2;
        const sliderVal = document.getElementById('counterObjSizeVal');
        if (sliderVal) sliderVal.textContent = `${autoRadius * 2}px`;

        if (this.statusMsg) {
          this.statusMsg.textContent = `Loaded image (${this.imageWidth}×${this.imageHeight}px). Use 🖍️ Highlight Area to focus counting or click "⚡ Auto Count".`;
        }
        this.render();
        setTimeout(() => this.runAutoCount(), 200);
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
    if (!this.isInsideCountingArea(x, y)) {
      showToast('Click inside highlighted zone or clear area first');
      return;
    }
    this.tags.push({
      x: Math.round(x),
      y: Math.round(y),
      id: this.tags.length + 1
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
    if (this.tagSize === 'small') return 7;
    if (this.tagSize === 'medium') return 11;
    if (this.tagSize === 'large') return 16;
    // Auto Fit: proportional to object radius so it sits cleanly inside
    const scaled = Math.round(this.objectRadius * 0.38);
    return Math.max(6, Math.min(14, scaled));
  },

  updateUI() {
    if (this.totalDisplay) {
      this.totalDisplay.textContent = String(this.tags.length);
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

    // Render Counting Highlight Zone & Outside Dimming Mask
    const activeArea = this.isDraggingArea && this.dragStart && this.dragCurrent
      ? {
          x: Math.min(this.dragStart.x, this.dragCurrent.x),
          y: Math.min(this.dragStart.y, this.dragCurrent.y),
          width: Math.abs(this.dragCurrent.x - this.dragStart.x),
          height: Math.abs(this.dragCurrent.y - this.dragStart.y)
        }
      : this.countingArea;

    if (activeArea && activeArea.width > 2 && activeArea.height > 2) {
      const { x, y, width: aw, height: ah } = activeArea;

      // 1. Semi-transparent dark mask outside the counting zone
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      // Top
      ctx.fillRect(0, 0, this.canvas.width, y);
      // Bottom
      ctx.fillRect(0, y + ah, this.canvas.width, this.canvas.height - (y + ah));
      // Left
      ctx.fillRect(0, y, x, ah);
      // Right
      ctx.fillRect(x + aw, y, this.canvas.width - (x + aw), ah);

      // 2. Cyan highlight tint inside counting zone
      ctx.fillStyle = 'rgba(14, 165, 233, 0.08)';
      ctx.fillRect(x, y, aw, ah);

      // 3. Crisp dashed glowing border
      ctx.save();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 5]);
      ctx.strokeRect(x, y, aw, ah);
      ctx.restore();

      // 4. Corner anchor pins
      const pin = 7;
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(x - pin/2, y - pin/2, pin, pin);
      ctx.fillRect(x + aw - pin/2, y - pin/2, pin, pin);
      ctx.fillRect(x - pin/2, y + ah - pin/2, pin, pin);
      ctx.fillRect(x + aw - pin/2, y + ah - pin/2, pin, pin);

      // 5. Zone Label Badge
      ctx.save();
      const badgeText = `📐 Counting Zone (${Math.round(aw)} × ${Math.round(ah)}px)`;
      ctx.font = 'bold 11px sans-serif';
      const textMetrics = ctx.measureText(badgeText);
      const bWidth = textMetrics.width + 16;
      const bHeight = 22;
      const bx = Math.max(6, Math.min(x, this.canvas.width - bWidth - 6));
      const by = Math.max(6, y - bHeight - 4 < 0 ? y + 6 : y - bHeight - 4);

      ctx.fillStyle = 'rgba(14, 165, 233, 0.95)';
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(bx, by, bWidth, bHeight, 4);
      } else {
        ctx.rect(bx, by, bWidth, bHeight);
      }
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, bx + 8, by + bHeight / 2);
      ctx.restore();
    }

    // Render Numbered Tags
    const radius = this.getTagRadius();
    const fontSize = Math.max(8, Math.round(radius * 1.05));

    this.tags.forEach((tag) => {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      ctx.fillStyle = this.tagColor;
      ctx.beginPath();
      ctx.arc(tag.x, tag.y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, radius * 0.15);
      ctx.stroke();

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

  // Mode title dictionary
  const titles = {
    'standard': 'Calculator',
    'feet-inches': 'Calculator',
    'fraction-chart': 'Inch Fraction and Decimal Equivalents',
    'scientific': 'Scientific',
    'date-calc': 'Date calculation',
    'area-takeoff': 'Area & Materials Takeoff',
    'volume-concrete': 'Volume & Concrete',
    'roof-stairs': 'Roof Pitch & Stairs',
    'architect-scale': 'Architectural Scale Ruler',
    'object-counter': 'Count Things (Image Counter)',
    'converter': 'Converter',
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
    if (modeKey === 'fraction-chart') {
      setTimeout(() => {
        document.getElementById('fractionSearchInput')?.focus();
      }, 100);
    } else if (modeKey === 'object-counter') {
      ObjectCounter.init();
      ObjectCounter.render();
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

  // Click-to-Copy Main Output Results
  document.querySelectorAll('.display-container').forEach(dc => {
    dc.setAttribute('title', 'Click to copy result');
    dc.addEventListener('click', (e) => {
      // If user clicked a unit chip, tape card, scale strip, or child interactive element, let its own handler handle it
      if (e.target.closest('.unit-chip') || e.target.closest('#archTapeCard') || e.target.closest('.arch-tools-card') || e.target.closest('.arch-scale-strip') || e.target.closest('.accuracy-badge')) {
        return;
      }
      const display = dc.querySelector('.primary-display') || dc;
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
