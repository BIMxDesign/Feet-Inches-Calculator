const fs = require('fs');
const zlib = require('zlib');

function createPng(width, height, drawFn) {
  // RGBA buffer
  const buffer = Buffer.alloc(width * height * 4);

  function setPixel(x, y, r, g, b, a = 255) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = (y * width + x) * 4;
    buffer[idx] = r;
    buffer[idx + 1] = g;
    buffer[idx + 2] = b;
    buffer[idx + 3] = a;
  }

  drawFn(width, height, setPixel);

  // Build raw IDAT scanlines (each row preceded by filter byte 0)
  const rowSize = width * 4 + 1;
  const rawData = Buffer.alloc(height * rowSize);
  for (let y = 0; y < height; y++) {
    rawData[y * rowSize] = 0; // Filter type 0 (None)
    buffer.copy(rawData, y * rowSize + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(rawData, { level: 9 });

  function crc32(buf) {
    let crc = -1;
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
    }
    return (crc ^ -1) >>> 0;
  }

  // Precompute CRC table
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }

  function makeChunk(type, data) {
    const len = data.length;
    const chunk = Buffer.alloc(4 + 4 + len + 4);
    chunk.writeUInt32BE(len, 0);
    chunk.write(type, 4, 4, 'ascii');
    data.copy(chunk, 8);
    const typeAndData = chunk.subarray(4, 8 + len);
    chunk.writeUInt32BE(crc32(typeAndData), 8 + len);
    return chunk;
  }

  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type 6: RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Draw a construction-themed icon (tape measure, ruler ticks, fraction)
function drawIcon(width, height, setPixel) {
  const cx = width / 2;
  const cy = height / 2;
  const radius = width * 0.45;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Background rounded squircle / card
      const cornerR = width * 0.22;
      const inX = Math.abs(x - cx) - (cx - cornerR);
      const inY = Math.abs(y - cy) - (cy - cornerR);
      let isInsideSquircle = false;
      if (inX <= 0 || inY <= 0) {
        isInsideSquircle = (Math.abs(x - cx) <= cx && Math.abs(y - cy) <= cy);
      } else {
        isInsideSquircle = (inX * inX + inY * inY <= cornerR * cornerR);
      }

      if (isInsideSquircle) {
        // Dark slate charcoal background with subtle radial gradient
        const grad = 1 - (dist / (width * 0.7));
        const bgR = Math.round(24 + grad * 14);
        const bgG = Math.round(28 + grad * 14);
        const bgB = Math.round(36 + grad * 16);
        setPixel(x, y, bgR, bgG, bgB, 255);
      } else {
        setPixel(x, y, 0, 0, 0, 0); // transparent
      }

      // Yellow Construction Tape Ribbon across middle-bottom
      const tapeTop = height * 0.52;
      const tapeBottom = height * 0.78;
      const tapeLeft = width * 0.12;
      const tapeRight = width * 0.88;

      if (x >= tapeLeft && x <= tapeRight && y >= tapeTop && y <= tapeBottom) {
        // Vibrant construction safety yellow/amber
        let r = 245, g = 175, b = 25;
        // Top border highlight
        if (y === Math.round(tapeTop) || y === Math.round(tapeTop) + 1) {
          r = 255; g = 215; b = 75;
        }
        // Bottom border shadow
        if (y >= Math.round(tapeBottom) - 2) {
          r = 210; g = 140; b = 10;
        }
        setPixel(x, y, r, g, b, 255);

        // Ruler ticks on tape
        const tickWidth = tapeRight - tapeLeft;
        const tickSpacing = tickWidth / 16;
        const relX = x - tapeLeft;
        const tickIdx = Math.round(relX / tickSpacing);
        const distToTick = Math.abs(relX - tickIdx * tickSpacing);

        if (distToTick < 1.2) {
          let tickH = 0;
          if (tickIdx % 8 === 0) tickH = (tapeBottom - tapeTop) * 0.65; // Inch / foot mark
          else if (tickIdx % 4 === 0) tickH = (tapeBottom - tapeTop) * 0.48; // 1/4"
          else if (tickIdx % 2 === 0) tickH = (tapeBottom - tapeTop) * 0.35; // 1/8"
          else tickH = (tapeBottom - tapeTop) * 0.22; // 1/16"

          if (y - tapeTop <= tickH) {
            // Dark ruler tick mark
            setPixel(x, y, 20, 20, 20, 255);
          }
        }
      }

      // Draw Top "FT / IN" Badge & Fraction Symbol 7/16
      // Draw a subtle golden framing square icon in top half
      const sqLeft = width * 0.28;
      const sqTop = height * 0.18;
      const sqThick = width * 0.08;
      const sqWidth = width * 0.44;
      const sqHeight = height * 0.28;

      // Vertical arm of square
      if (x >= sqLeft && x <= sqLeft + sqThick && y >= sqTop && y <= sqTop + sqHeight) {
        setPixel(x, y, 251, 191, 36, 255);
      }
      // Horizontal arm of square
      if (y >= sqTop && y <= sqTop + sqThick && x >= sqLeft && x <= sqLeft + sqWidth) {
        setPixel(x, y, 251, 191, 36, 255);
      }
      // Diagonal hypotenuse brace
      const diagDist = Math.abs((x - sqLeft) + (y - sqTop) - sqWidth);
      if (diagDist < sqThick * 0.4 && x >= sqLeft && x <= sqLeft + sqWidth && y >= sqTop && y <= sqTop + sqHeight) {
        setPixel(x, y, 245, 158, 11, 255);
      }
    }
  }
}

const p192 = createPng(192, 192, drawIcon);
fs.writeFileSync('icon-192.png', p192);

const p512 = createPng(512, 512, drawIcon);
fs.writeFileSync('icon-512.png', p512);

console.log('Generated icon-192.png and icon-512.png successfully!');
