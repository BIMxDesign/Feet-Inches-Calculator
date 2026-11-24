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
