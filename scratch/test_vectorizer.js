// Zhang-Suen Thinning + Line Tracing + RDP Test
function zhangSuenThinning(grid, w, h) {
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
}

// Ramer-Douglas-Peucker simplification
function rdp(points, epsilon) {
  if (points.length <= 2) return points;

  let dmax = 0;
  let index = 0;
  const start = points[0];
  const end = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicularDistance(points[i], start, end);
    if (d > dmax) {
      index = i;
      dmax = d;
    }
  }

  if (dmax > epsilon) {
    const rec1 = rdp(points.slice(0, index + 1), epsilon);
    const rec2 = rdp(points.slice(index), epsilon);
    return rec1.slice(0, rec1.length - 1).concat(rec2);
  } else {
    return [start, end];
  }
}

function perpendicularDistance(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  return Math.abs(dy * p.x - dx * p.y + b.x * a.y - b.y * a.x) / len;
}

// Trace skeleton into lines
function traceSkeletonToLines(grid, w, h, epsilon = 2.0, minLength = 6) {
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

      // Count neighbors to prefer starting at endpoints (degree 1)
      let nDegree = 0;
      for (const [dx, dy] of dirs) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < w && ny >= 0 && ny < h && grid[ny * w + nx]) nDegree++;
      }
      if (nDegree > 2) continue; // Skip junction centers as start points

      // Trace chain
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
        const simplified = rdp(chain, epsilon);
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
}

// Test on synthetic 100x100 tile
const w = 100, h = 100;
const grid = new Uint8Array(w * h);
// Draw 3 horizontal lines and 2 vertical lines with 3px thickness
for (let x = 10; x < 90; x++) {
  for (let dy = -1; dy <= 1; dy++) {
    grid[(25 + dy) * w + x] = 1;
    grid[(75 + dy) * w + x] = 1;
  }
}
for (let y = 10; y < 90; y++) {
  for (let dx = -1; dx <= 1; dx++) {
    grid[y * w + (50 + dx)] = 1;
  }
}

console.log('Original black pixels:', grid.reduce((a, b) => a + b, 0));
zhangSuenThinning(grid, w, h);
console.log('Thinned black pixels:', grid.reduce((a, b) => a + b, 0));
const segs = traceSkeletonToLines(grid, w, h);
console.log('Extracted segments count:', segs.length);
console.log('Segments:', segs);
