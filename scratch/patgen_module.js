// RevitPatGen Web Application Engine
// Handles: Presets, B&W Thresholding, Vector Linework Extraction, PAT Compilation, Tiled Canvas Rendering, Download

const RevitPatGen = {
  isInitialized: false,
  sourceImage: null,
  processedCanvas: null,
  extractedSegments: [],
  generatedPat: '',
  state: {
    threshold: 128,
    invert: false,
    minLength: 5,
    angleSnap: 'arch', // 'arch', 'ortho', 'free'
    patName: 'CUSTOM_PATTERN',
    target: 'revit', // 'revit' or 'autocad'
    revitType: 'MODEL', // 'MODEL' or 'DRAFTING'
    units: 'INCH', // 'INCH' or 'MM'
    tileW: 24,
    tileH: 24,
    previewMode: 'tiled', // 'tiled', 'extracted', 'source'
    showBorders: true,
    cadDarkTheme: false,
    zoom: 1.0
  },

  // 8 Architectural Pattern Presets
  presets: {
    brick: {
      name: 'RUNNING_BOND_BRICK',
      tileW: 16,
      tileH: 8,
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(2, w * 0.02);
        // Horizontal bed joints
        ctx.beginPath();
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
        ctx.lineWidth = Math.max(2, w * 0.02);
        ctx.beginPath();
        // 45 degree zigzag planks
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
        ctx.lineWidth = Math.max(2, w * 0.02);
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
        // Corner segments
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
        ctx.lineWidth = Math.max(2, w * 0.02);
        ctx.beginPath();
        // Top-left horizontal pair
        ctx.moveTo(0, 0); ctx.lineTo(w * 0.5, 0);
        ctx.moveTo(0, h * 0.25); ctx.lineTo(w * 0.5, h * 0.25);
        ctx.moveTo(0, h * 0.5); ctx.lineTo(w * 0.5, h * 0.5);
        ctx.moveTo(0, 0); ctx.lineTo(0, h * 0.5);
        ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h * 0.5);
        // Top-right vertical pair
        ctx.moveTo(w * 0.5, 0); ctx.lineTo(w, 0);
        ctx.moveTo(w * 0.75, 0); ctx.lineTo(w * 0.75, h * 0.5);
        ctx.moveTo(w, 0); ctx.lineTo(w, h * 0.5);
        ctx.moveTo(w * 0.5, h * 0.5); ctx.lineTo(w, h * 0.5);
        // Bottom-left vertical pair
        ctx.moveTo(0, h * 0.5); ctx.lineTo(w * 0.5, h * 0.5);
        ctx.moveTo(w * 0.25, h * 0.5); ctx.lineTo(w * 0.25, h);
        ctx.moveTo(0, h); ctx.lineTo(w * 0.5, h);
        ctx.moveTo(0, h * 0.5); ctx.lineTo(0, h);
        // Bottom-right horizontal pair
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
        ctx.lineWidth = Math.max(2, w * 0.02);
        ctx.beginPath();
        const count = 6;
        for (let i = 0; i <= count; i++) {
          const x = (i / count) * w;
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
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
        ctx.lineWidth = Math.max(2, w * 0.02);
        ctx.beginPath();
        // Octagram star in center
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
        // Boundary connecting lines
        ctx.moveTo(0, 0); ctx.lineTo(cx, 0);
        ctx.moveTo(cx, 0); ctx.lineTo(w, 0);
        ctx.moveTo(0, h); ctx.lineTo(cx, h);
        ctx.moveTo(cx, h); ctx.lineTo(w, h);
        ctx.moveTo(0, 0); ctx.lineTo(0, cy);
        ctx.moveTo(w, 0); ctx.lineTo(w, cy);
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
        ctx.lineWidth = Math.max(2, w * 0.02);
        ctx.beginPath();
        const steps = 4;
        for (let i = 0; i <= steps; i++) {
          const y = (i / steps) * h;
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
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(2, w * 0.02);
        ctx.beginPath();
        // 45 and 135 deg lines
        ctx.moveTo(0, h * 0.5); ctx.lineTo(w * 0.5, 0);
        ctx.moveTo(w * 0.5, 0); ctx.lineTo(w, h * 0.5);
        ctx.moveTo(w, h * 0.5); ctx.lineTo(w * 0.5, h);
        ctx.moveTo(w * 0.5, h); ctx.lineTo(0, h * 0.5);
        ctx.moveTo(0, 0); ctx.lineTo(w, h);
        ctx.moveTo(0, h); ctx.lineTo(w, 0);
        ctx.stroke();
      }
    }
  }
};

console.log('RevitPatGen preset engine ready:', Object.keys(RevitPatGen.presets));
