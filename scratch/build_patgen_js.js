const fs = require('fs');
const path = require('path');

const patgenJs = `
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
      draw: (ctx, w, h) => {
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
      draw: (ctx, w, h) => {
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
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        const r = w * 0.35;
        const cx = w * 0.5, cy = h * 0.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * 60) * Math.PI / 180;
          const x = cx + r * Math.cos(a);
          const y = cy + r * Math.sin(a);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        const corners = [[0, 0], [w, 0], [0, h], [w, h]];
        for (const [cx2, cy2] of corners) {
          ctx.moveTo(cx2, cy2);
          for (let i = 0; i < 6; i++) {
            const a = (i * 60) * Math.PI / 180;
            const x = cx2 + r * Math.cos(a);
            const y = cy2 + r * Math.sin(a);
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }
    },
    basketweave: {
      name: 'BASKETWEAVE_PAVER',
      tileW: 16,
      tileH: 16,
      draw: (ctx, w, h) => {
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
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        const count = 6;
        for (let i = 0; i <= count; i++) {
          const x = (i / count) * w;
          ctx.moveTo(x, 0); ctx.lineTo(x, h);
        }
        ctx.stroke();
      }
    },
    moroccan: {
      name: 'MOROCCAN_STAR',
      tileW: 24,
      tileH: 24,
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        const cx = w * 0.5, cy = h * 0.5, r1 = w * 0.35, r2 = w * 0.18;
        for (let i = 0; i < 16; i++) {
          const a = (i * 22.5) * Math.PI / 180;
          const r = (i % 2 === 0) ? r1 : r2;
          const x = cx + r * Math.cos(a);
          const y = cy + r * Math.sin(a);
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
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, w * 0.025);
        ctx.beginPath();
        const steps = 4;
        for (let i = 0; i <= steps; i++) {
          const y = (i / steps) * h;
          ctx.moveTo(0, y);
          ctx.lineTo(w * 0.5, y + (h / steps) * 0.5);
          ctx.lineTo(w, y);
        }
        ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h);
        ctx.stroke();
      }
    },
    diamond: {
      name: 'DIAMOND_GRID',
      tileW: 12,
      tileH: 12,
      draw: (ctx, w, h) => {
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

  init() {
    if (this.isInitialized) {
      this.render();
      return;
    }
    this.isInitialized = true;
    this.bindEvents();
    this.loadPreset(this.activePreset);
  },

  bindEvents() {
    // 1. Presets List buttons
    const presetsContainer = document.getElementById('patgenPresetsList');
    if (presetsContainer) {
      presetsContainer.querySelectorAll('.patgen-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          presetsContainer.querySelectorAll('.patgen-preset-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const p = btn.dataset.preset;
          this.loadPreset(p);
        });
      });
    }

    // 2. Dropzone & File Input
    const dropzone = document.getElementById('patgenDropZone');
    const fileInput = document.getElementById('patgenFileInput');
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());
      
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files.length > 0) {
          this.handleImageFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
          this.handleImageFile(fileInput.files[0]);
        }
      });
    }

    // 3. Paste from clipboard (Ctrl+V)
    window.addEventListener('paste', (e) => {
      // Only process if patgen tab is visible
      const patgenTab = document.getElementById('revitTab-patgen');
      if (!patgenTab || patgenTab.style.display === 'none') return;

      if (e.clipboardData && e.clipboardData.items) {
        for (let i = 0; i < e.clipboardData.items.length; i++) {
          const item = e.clipboardData.items[i];
          if (item.type.indexOf('image') !== -1) {
            const blob = item.getAsFile();
            this.handleImageFile(blob, 'pasted_image.png');
            break;
          }
        }
      }
    });

    // 4. Remove Image button
    const removeBtn = document.getElementById('patgenRemoveImgBtn');
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        this.customImage = null;
        this.customImageName = '';
        const bar = document.getElementById('patgenImageStatusBar');
        if (bar) bar.style.display = 'none';
        this.loadPreset(this.activePreset);
      });
    }

    // 5. Threshold Slider
    const threshSlider = document.getElementById('patgenThreshold');
    const threshVal = document.getElementById('patgenThresholdVal');
    if (threshSlider) {
      threshSlider.addEventListener('input', () => {
        this.state.threshold = parseInt(threshSlider.value, 10);
        if (threshVal) threshVal.textContent = this.state.threshold;
        this.processAndRender();
      });
    }

    // 6. Invert Button
    const invertBtn = document.getElementById('patgenInvertBtn');
    if (invertBtn) {
      invertBtn.addEventListener('click', () => {
        this.state.invert = !this.state.invert;
        invertBtn.classList.toggle('active', this.state.invert);
        this.processAndRender();
      });
    }

    // 7. Min Line Length (Denoise)
    const lenSlider = document.getElementById('patgenMinLength');
    const lenVal = document.getElementById('patgenMinLengthVal');
    if (lenSlider) {
      lenSlider.addEventListener('input', () => {
        this.state.minLength = parseInt(lenSlider.value, 10);
        if (lenVal) lenVal.textContent = this.state.minLength + ' px';
        this.processAndRender();
      });
    }

    // 8. Angle Snap
    const angleSelect = document.getElementById('patgenAngleSnap');
    if (angleSelect) {
      angleSelect.addEventListener('change', () => {
        this.state.angleSnap = angleSelect.value;
        this.processAndRender();
      });
    }

    // 9. Pattern Name
    const nameInput = document.getElementById('patgenName');
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        this.state.patName = nameInput.value.trim().replace(/[^A-Za-z0-9_\\-]/g, '_') || 'CUSTOM_PATTERN';
        this.compileAndDisplayPat();
      });
    }

    // 10. Target CAD Group (Revit vs AutoCAD)
    const targetGroup = document.getElementById('patgenTargetGroup');
    const revitRow = document.getElementById('patgenRevitTypeRow');
    if (targetGroup) {
      targetGroup.querySelectorAll('.patgen-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          targetGroup.querySelectorAll('.patgen-seg-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.state.target = btn.dataset.target;
          if (revitRow) revitRow.style.display = (this.state.target === 'revit') ? 'flex' : 'none';
          this.compileAndDisplayPat();
        });
      });
    }

    // 11. Revit Pattern Type (MODEL vs DRAFTING)
    const typeGroup = document.getElementById('patgenTypeGroup');
    if (typeGroup) {
      typeGroup.querySelectorAll('.patgen-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          typeGroup.querySelectorAll('.patgen-seg-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.state.revitType = btn.dataset.type;
          this.compileAndDisplayPat();
        });
      });
    }

    // 12. Units (INCH vs MM)
    const unitsGroup = document.getElementById('patgenUnitsGroup');
    const unitW = document.getElementById('patgenUnitW');
    const unitH = document.getElementById('patgenUnitH');
    if (unitsGroup) {
      unitsGroup.querySelectorAll('.patgen-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          unitsGroup.querySelectorAll('.patgen-seg-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.state.units = btn.dataset.unit;
          const uStr = (this.state.units === 'INCH') ? 'in.' : 'mm';
          if (unitW) unitW.textContent = uStr;
          if (unitH) unitH.textContent = uStr;
          this.compileAndDisplayPat();
        });
      });
    }

    // 13. Tile Dimensions
    const tileWInput = document.getElementById('patgenTileW');
    const tileHInput = document.getElementById('patgenTileH');
    if (tileWInput) {
      tileWInput.addEventListener('input', () => {
        const val = parseFloat(tileWInput.value);
        if (!isNaN(val) && val > 0) {
          this.state.tileW = val;
          this.compileAndDisplayPat();
          this.renderPreviewCanvas();
        }
      });
    }
    if (tileHInput) {
      tileHInput.addEventListener('input', () => {
        const val = parseFloat(tileHInput.value);
        if (!isNaN(val) && val > 0) {
          this.state.tileH = val;
          this.compileAndDisplayPat();
          this.renderPreviewCanvas();
        }
      });
    }

    // 14. Action Generate Button
    const convertBtn = document.getElementById('patgenConvertBtn');
    if (convertBtn) {
      convertBtn.addEventListener('click', () => {
        this.processAndRender();
        // Visual button feedback
        const origText = convertBtn.textContent;
        convertBtn.textContent = '✓ Pattern Compiled Successfully!';
        setTimeout(() => { convertBtn.textContent = origText; }, 1500);
      });
    }

    // 15. Preview Tabs (Tiled, Extracted, Source)
    const previewTabs = document.getElementById('patgenPreviewTabs');
    if (previewTabs) {
      previewTabs.querySelectorAll('.patgen-preview-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          previewTabs.querySelectorAll('.patgen-preview-tab').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.state.previewMode = btn.dataset.view;
          this.renderPreviewCanvas();
        });
      });
    }

    // 16. Preview Toolbar (Seams, CAD Dark, Zoom)
    const seamToggle = document.getElementById('patgenShowBorders');
    if (seamToggle) {
      seamToggle.addEventListener('change', () => {
        this.state.showBorders = seamToggle.checked;
        this.renderPreviewCanvas();
      });
    }

    const cadToggle = document.getElementById('patgenCadTheme');
    const viewportBox = document.getElementById('patgenCanvasViewport');
    if (cadToggle) {
      cadToggle.addEventListener('change', () => {
        this.state.cadDarkTheme = cadToggle.checked;
        if (viewportBox) viewportBox.classList.toggle('cad-dark', this.state.cadDarkTheme);
        this.renderPreviewCanvas();
      });
    }

    const zoomInBtn = document.getElementById('patgenZoomIn');
    const zoomOutBtn = document.getElementById('patgenZoomOut');
    const zoomResetBtn = document.getElementById('patgenZoomReset');
    const zoomVal = document.getElementById('patgenZoomVal');

    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => {
        this.state.zoom = Math.min(3.0, this.state.zoom + 0.25);
        if (zoomVal) zoomVal.textContent = Math.round(this.state.zoom * 100) + '%';
        this.renderPreviewCanvas();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        this.state.zoom = Math.max(0.5, this.state.zoom - 0.25);
        if (zoomVal) zoomVal.textContent = Math.round(this.state.zoom * 100) + '%';
        this.renderPreviewCanvas();
      });
    }
    if (zoomResetBtn) {
      zoomResetBtn.addEventListener('click', () => {
        this.state.zoom = 1.0;
        if (zoomVal) zoomVal.textContent = '100%';
        this.renderPreviewCanvas();
      });
    }

    // 17. Copy .PAT Code Button
    const copyBtn = document.getElementById('patgenCopyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (!this.generatedPat) return;
        navigator.clipboard.writeText(this.generatedPat).then(() => {
          const origText = copyBtn.innerHTML;
          copyBtn.innerHTML = '✓ Copied to Clipboard!';
          setTimeout(() => { copyBtn.innerHTML = origText; }, 1600);
        });
      });
    }

    // 18. Download .PAT File Button
    const downloadBtn = document.getElementById('patgenDownloadBtn');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        if (!this.generatedPat) return;
        const blob = new Blob([this.generatedPat], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = \`\${this.state.patName}.pat\`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
    }
  },

  handleImageFile(file, optName) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        this.customImage = img;
        this.customImageName = optName || file.name || 'custom_linework.png';

        // Update image status UI
        const bar = document.getElementById('patgenImageStatusBar');
        const nameEl = document.getElementById('patgenImageName');
        const dimsEl = document.getElementById('patgenImageDims');
        if (bar) bar.style.display = 'flex';
        if (nameEl) nameEl.textContent = this.customImageName;
        if (dimsEl) dimsEl.textContent = \`(\${img.width} × \${img.height} px)\`;

        // Unset preset active buttons
        const presetsContainer = document.getElementById('patgenPresetsList');
        if (presetsContainer) {
          presetsContainer.querySelectorAll('.patgen-preset-btn').forEach(b => b.classList.remove('active'));
        }

        // Set pattern name based on filename
        const cleanName = this.customImageName.split('.')[0].toUpperCase().replace(/[^A-Za-z0-9_]/g, '_');
        this.state.patName = cleanName || 'CUSTOM_PATTERN';
        const nameInput = document.getElementById('patgenName');
        if (nameInput) nameInput.value = this.state.patName;

        this.processAndRender();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  },

  loadPreset(presetKey) {
    const preset = this.presets[presetKey];
    if (!preset) return;
    this.activePreset = presetKey;
    this.customImage = null;

    const bar = document.getElementById('patgenImageStatusBar');
    if (bar) bar.style.display = 'none';

    this.state.patName = preset.name;
    this.state.tileW = preset.tileW;
    this.state.tileH = preset.tileH;

    const nameInput = document.getElementById('patgenName');
    if (nameInput) nameInput.value = this.state.patName;
    const tileWInput = document.getElementById('patgenTileW');
    if (tileWInput) tileWInput.value = this.state.tileW;
    const tileHInput = document.getElementById('patgenTileH');
    if (tileHInput) tileHInput.value = this.state.tileH;

    // Create offscreen canvas for preset
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    preset.draw(ctx, 256, 256);
    this.sourceCanvas = canvas;

    this.processAndRender();
  },

  processAndRender() {
    let canvas = this.sourceCanvas;
    if (this.customImage) {
      canvas = document.createElement('canvas');
      // Normalize to 300x300 for optimal vectorization speed and accuracy
      canvas.width = 300;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(this.customImage, 0, 0, 300, 300);
      this.sourceCanvas = canvas;
    }

    if (!canvas) return;

    // 1. Vectorize canvas to extract line segments
    this.extractedSegments = this.vectorizeCanvas(
      canvas,
      this.state.threshold,
      this.state.invert,
      this.state.minLength,
      this.state.angleSnap
    );

    // 2. Compile to AutoCAD / Revit .PAT text
    this.compileAndDisplayPat();

    // 3. Render Live Canvas Preview
    this.renderPreviewCanvas();
  },

  vectorizeCanvas(canvas, threshold, invert, minLength, angleSnap) {
    const w = canvas.width, h = canvas.height;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Grayscale & Binary grid
    const grid = new Uint8Array(w * h);
    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const isBlack = gray < threshold;
      grid[i / 4] = invert ? (isBlack ? 0 : 1) : (isBlack ? 1 : 0);
    }

    // Skeletonization with Zhang-Suen
    const thinned = new Uint8Array(grid);
    this.zhangSuenThinning(thinned, w, h);

    // Trace skeleton chains and simplify with RDP
    const segments = this.traceSkeleton(thinned, w, h, 2.0, minLength);

    // Apply angle snapping
    const archAngles = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165];
    for (const seg of segments) {
      // Invert Y coordinate for standard CAD/BIM coordinate system (+Y up)
      const dx = seg.x2 - seg.x1;
      const dy = -(seg.y2 - seg.y1);
      let angle = Math.atan2(dy, dx) * 180 / Math.PI;
      if (angle < 0) angle += 180;
      if (angle >= 180) angle -= 180;

      if (angleSnap === 'arch') {
        for (const target of archAngles) {
          if (Math.abs(angle - target) <= 4.0 || Math.abs(angle - (target + 180)) <= 4.0) {
            angle = target;
            break;
          }
        }
      } else if (angleSnap === 'ortho') {
        if (angle <= 12 || angle >= 168) angle = 0;
        else if (Math.abs(angle - 90) <= 12) angle = 90;
      }
      seg.angle = Math.round(angle * 10) / 10;
    }

    return segments;
  },

  zhangSuenThinning(grid, w, h) {
    let changed = true;
    const toRemove = [];

    while (changed) {
      changed = false;

      // Sub-iteration 1
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          if (!grid[idx]) continue;

          const p2 = grid[(y - 1) * w + x];
          const p3 = grid[(y - 1) * w + (x + 1)];
          const p4 = grid[y * w + (x + 1)];
          const p5 = grid[(y + 1) * w + (x + 1)];
          const p6 = grid[(y + 1) * w + x];
          const p7 = grid[(y + 1) * w + (x - 1)];
          const p8 = grid[y * w + (x - 1)];
          const p9 = grid[(y - 1) * w + (x - 1)];

          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;

          const neighbors = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          let A = 0;
          for (let i = 0; i < 8; i++) {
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
        for (const idx of toRemove) grid[idx] = 0;
        toRemove.length = 0;
      }

      // Sub-iteration 2
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          if (!grid[idx]) continue;

          const p2 = grid[(y - 1) * w + x];
          const p3 = grid[(y - 1) * w + (x + 1)];
          const p4 = grid[y * w + (x + 1)];
          const p5 = grid[(y + 1) * w + (x + 1)];
          const p6 = grid[(y + 1) * w + x];
          const p7 = grid[(y + 1) * w + (x - 1)];
          const p8 = grid[y * w + (x - 1)];
          const p9 = grid[(y - 1) * w + (x - 1)];

          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;

          const neighbors = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          let A = 0;
          for (let i = 0; i < 8; i++) {
            if (neighbors[i] === 0 && neighbors[i + 1] === 1) A++;
          }
          if (A !== 1) continue;

          if (p2 * p4 * p8 !== 0) continue;
          if (p2 * p6 * p8 !== 0) continue;

          toRemove.push(idx);
        }
      }

      if (toRemove.length > 0) {
        changed = true;
        for (const idx of toRemove) grid[idx] = 0;
        toRemove.length = 0;
      }
    }
  },

  traceSkeleton(grid, w, h, epsilon = 2.0, minLength = 6) {
    const visited = new Uint8Array(w * h);
    const segments = [];
    const dirs = [
      [-1, -1], [0, -1], [1, -1],
      [-1,  0],          [1,  0],
      [-1,  1], [0,  1], [1,  1]
    ];

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (!grid[idx] || visited[idx]) continue;

        let nDegree = 0;
        for (const [dx, dy] of dirs) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && grid[ny * w + nx]) nDegree++;
        }
        if (nDegree > 2) continue; // Start at endpoints or simple pixels

        const chain = [{ x, y }];
        visited[idx] = 1;
        let currX = x, currY = y;

        while (true) {
          let foundNext = false;
          for (const [dx, dy] of dirs) {
            const nx = currX + dx, ny = currY + dy;
            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
              const nIdx = ny * w + nx;
              if (grid[nIdx] && !visited[nIdx]) {
                visited[nIdx] = 1;
                chain.push({ x: nx, y: ny });
                currX = nx;
                currY = ny;
                foundNext = true;
                break;
              }
            }
          }
          if (!foundNext) break;
        }

        if (chain.length > 2) {
          const simplified = this.rdp(chain, epsilon);
          for (let i = 0; i < simplified.length - 1; i++) {
            const p1 = simplified[i];
            const p2 = simplified[i + 1];
            if (Math.hypot(p2.x - p1.x, p2.y - p1.y) >= minLength) {
              segments.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
            }
          }
        }
      }
    }

    return segments;
  },

  rdp(points, epsilon) {
    if (points.length <= 2) return points;
    let dmax = 0, index = 0;
    const start = points[0], end = points[points.length - 1];

    for (let i = 1; i < points.length - 1; i++) {
      const d = this.perpendicularDistance(points[i], start, end);
      if (d > dmax) {
        index = i;
        dmax = d;
      }
    }

    if (dmax > epsilon) {
      const rec1 = this.rdp(points.slice(0, index + 1), epsilon);
      const rec2 = this.rdp(points.slice(index), epsilon);
      return rec1.slice(0, rec1.length - 1).concat(rec2);
    } else {
      return [start, end];
    }
  },

  perpendicularDistance(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len === 0) return Math.hypot(p.x - a.x, p.y - a.y);
    return Math.abs(dy * p.x - dx * p.y + b.x * a.y - b.y * a.x) / len;
  },

  compileAndDisplayPat() {
    const w_can = this.sourceCanvas ? this.sourceCanvas.width : 256;
    const h_can = this.sourceCanvas ? this.sourceCanvas.height : 256;
    const tileW = this.state.tileW;
    const tileH = this.state.tileH;

    const lines = [];
    if (this.state.target === 'revit') {
      lines.push(';%VERSION=3.0');
      lines.push(\`;%UNITS=\${this.state.units}\`);
      lines.push(\`*\${this.state.patName}, Generated by Antigravity BIM Linework Vectorizer\`);
      lines.push(\`;%TYPE=\${this.state.revitType}\`);
    } else {
      lines.push(\`*\${this.state.patName}, AutoCAD Hatch Pattern\`);
    }

    // Convert extracted segments to CAD physical coordinates
    const cadSegs = this.extractedSegments.map(s => {
      const cx1 = (s.x1 / w_can) * tileW;
      const cy1 = ((h_can - s.y1) / h_can) * tileH;
      const cx2 = (s.x2 / w_can) * tileW;
      const cy2 = ((h_can - s.y2) / h_can) * tileH;
      const len = Math.hypot(cx2 - cx1, cy2 - cy1);
      return { x1: cx1, y1: cy1, x2: cx2, y2: cy2, angle: s.angle, len };
    });

    for (const seg of cadSegs) {
      if (seg.len < 0.001) continue;
      const rad = seg.angle * Math.PI / 180;
      const uX = Math.cos(rad), uY = Math.sin(rad);
      const nX = -uY, nY = uX;

      if (Math.abs(seg.angle - 0) < 0.1) {
        // Horizontal Line
        const x0 = Math.min(seg.x1, seg.x2);
        const y0 = seg.y1;
        const gap = tileW - seg.len;
        if (gap <= 0.01) {
          lines.push(\`0, 0, \${y0.toFixed(4)}, 0, \${tileH.toFixed(4)}\`);
        } else {
          lines.push(\`0, \${x0.toFixed(4)}, \${y0.toFixed(4)}, 0, \${tileH.toFixed(4)}, \${seg.len.toFixed(4)}, -\${gap.toFixed(4)}\`);
        }
      } else if (Math.abs(seg.angle - 90) < 0.1) {
        // Vertical Line
        const x0 = seg.x1;
        const y0 = Math.min(seg.y1, seg.y2);
        const gap = tileH - seg.len;
        if (gap <= 0.01) {
          lines.push(\`90, \${x0.toFixed(4)}, 0, 0, \${tileW.toFixed(4)}\`);
        } else {
          lines.push(\`90, \${x0.toFixed(4)}, \${y0.toFixed(4)}, 0, \${tileW.toFixed(4)}, \${seg.len.toFixed(4)}, -\${gap.toFixed(4)}\`);
        }
      } else {
        // Diagonal / Arbitrary Angle
        const deltaX = Math.abs(tileW * uX);
        let deltaY = Math.abs(tileH * nY);
        if (deltaY < 0.001) deltaY = tileH;
        const diag = Math.hypot(tileW, tileH);
        const gap = Math.max(0.1, diag - seg.len);
        lines.push(\`\${seg.angle.toFixed(2)}, \${seg.x1.toFixed(4)}, \${seg.y1.toFixed(4)}, \${deltaX.toFixed(4)}, \${deltaY.toFixed(4)}, \${seg.len.toFixed(4)}, -\${gap.toFixed(4)}\`);
      }
    }

    this.generatedPat = lines.join('\\n');

    // Update Code Display
    const codeArea = document.getElementById('patgenCodeDisplay');
    if (codeArea) codeArea.value = this.generatedPat;

    // Update Status Chips
    const chipLines = document.getElementById('patgenChipLines');
    const chipType = document.getElementById('patgenChipType');
    const chipSize = document.getElementById('patgenChipSize');

    const lineCount = lines.filter(l => !l.startsWith(';') && !l.startsWith('*')).length;
    if (chipLines) chipLines.textContent = \`\${lineCount} Line Families\`;
    if (chipType) chipType.textContent = (this.state.target === 'revit') ? this.state.revitType : 'AUTOCAD';
    if (chipSize) {
      const uStr = (this.state.units === 'INCH') ? '"' : 'mm';
      chipSize.textContent = \`\${tileW.toFixed(1)}\${uStr} × \${tileH.toFixed(1)}\${uStr}\`;
    }
  },

  renderPreviewCanvas() {
    const canvas = document.getElementById('patgenPreviewCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cw = canvas.width, ch = canvas.height;

    // 1. Clear background
    const isDark = this.state.cadDarkTheme;
    ctx.fillStyle = isDark ? '#181c20' : '#ffffff';
    ctx.fillRect(0, 0, cw, ch);

    if (this.state.previewMode === 'source') {
      // Draw binary thresholded source
      if (this.sourceCanvas) {
        ctx.drawImage(this.sourceCanvas, 0, 0, cw, ch);
      }
      return;
    }

    if (this.state.previewMode === 'extracted') {
      // Draw single tile with extracted vector segments
      const w_can = this.sourceCanvas ? this.sourceCanvas.width : 256;
      const h_can = this.sourceCanvas ? this.sourceCanvas.height : 256;
      const scaleX = cw / w_can;
      const scaleY = ch / h_can;

      ctx.save();
      ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
      ctx.lineWidth = 2.5;
      for (const seg of this.extractedSegments) {
        ctx.beginPath();
        ctx.moveTo(seg.x1 * scaleX, seg.y1 * scaleY);
        ctx.lineTo(seg.x2 * scaleX, seg.y2 * scaleY);
        ctx.stroke();

        // Draw start/end vertex dots
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(seg.x1 * scaleX - 2, seg.y1 * scaleY - 2, 4, 4);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(seg.x2 * scaleX - 2, seg.y2 * scaleY - 2, 4, 4);
      }
      ctx.restore();
      return;
    }

    // Default: Seamless 3x3 Tiled Hatch Preview
    const w_can = this.sourceCanvas ? this.sourceCanvas.width : 256;
    const h_can = this.sourceCanvas ? this.sourceCanvas.height : 256;

    const tilesCount = 3;
    const tileSize = (cw / tilesCount) * this.state.zoom;
    const startX = (cw - tileSize * tilesCount) / 2;
    const startY = (ch - tileSize * tilesCount) / 2;

    ctx.save();
    ctx.strokeStyle = isDark ? '#e2e8f0' : '#1e293b';
    ctx.lineWidth = 1.6;

    for (let row = -1; row <= tilesCount; row++) {
      for (let col = -1; col <= tilesCount; col++) {
        const tx = startX + col * tileSize;
        const ty = startY + row * tileSize;

        // Draw segments within this tile
        for (const seg of this.extractedSegments) {
          const sx1 = tx + (seg.x1 / w_can) * tileSize;
          const sy1 = ty + (seg.y1 / h_can) * tileSize;
          const sx2 = tx + (seg.x2 / w_can) * tileSize;
          const sy2 = ty + (seg.y2 / h_can) * tileSize;

          ctx.beginPath();
          ctx.moveTo(sx1, sy1);
          ctx.lineTo(sx2, sy2);
          ctx.stroke();
        }

        // Draw Seam Boundaries if enabled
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

  render() {
    this.renderPreviewCanvas();
  }
};
`;

console.log('RevitPatGen module code generated successfully.');
