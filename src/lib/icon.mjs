// Pack icon: a great pyramid with a golden capstone, its sunlit face and its shadow
// side, under a setting sun; a palm and the Nile in front. Drawn at 32x32 and scaled up.
import { PNG } from 'pngjs';
import { hex, mix } from './texture.mjs';

export function packIcon(scale = 8) {
  const N = 32;
  const px = Array.from({ length: N }, () => new Array(N));
  const sky = [hex('#142a5e'), hex('#3a5aa0'), hex('#f0a848')];
  for (let y = 0; y < N; y++) {
    const t = y / 24;
    const c = t < 0.55 ? mix(sky[0], sky[1], t / 0.55) : mix(sky[1], sky[2], Math.min(1, (t - 0.55) / 0.45));
    for (let x = 0; x < N; x++) px[y][x] = c;
  }
  const set = (x, y, c) => { if (y >= 0 && y < N && x >= 0 && x < N) px[y][x] = typeof c === 'string' ? hex(c) : c; };
  // Stars high up, and the sun low behind the pyramid.
  for (const [x, y] of [[3, 2], [9, 4], [26, 3], [29, 7], [21, 1], [5, 8]]) set(x, y, '#f4ecd0');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - 23, y - 14) < 5.5) set(x, y, mix(hex('#fff2b0'), hex('#ffa040'), (y - 9) / 10));
  // The sand.
  for (let y = 24; y < N; y++) for (let x = 0; x < N; x++) set(x, y, mix(hex('#e8c080'), hex('#b8864a'), (y - 24) / 8));
  // The pyramid: apex at (15, 6), base on the sand; the left face lit, the right in shadow.
  for (let y = 6; y < 25; y++) {
    const half = Math.round((y - 6) * 0.95);
    for (let x = 15 - half; x <= 15 + half; x++) {
      const lit = x <= 15 + Math.round((y - 6) * 0.15);
      let c = lit ? hex('#f4e8c8') : hex('#c8a670');
      // Courses of great blocks.
      if (y % 3 === 0) c = mix(c, hex('#8a7048'), 0.35);
      else if ((x + Math.floor(y / 3) * 2) % 5 === 0) c = mix(c, hex('#8a7048'), 0.2);
      set(x, y, c);
    }
  }
  // The golden capstone.
  for (const [x, y] of [[15, 5], [15, 6], [14, 7], [15, 7], [16, 7], [14, 8], [15, 8], [16, 8], [13, 8], [17, 8]]) set(x, y, y < 7 ? '#fff0a0' : '#e8b830');
  // The doorway.
  set(14, 22, '#2a1a10'); set(15, 22, '#2a1a10'); set(14, 23, '#2a1a10'); set(15, 23, '#2a1a10');
  // The Nile along the bottom.
  for (let y = 28; y < 31; y++) for (let x = 0; x < N; x++) set(x, y, (x * 3 + y) % 7 === 0 ? '#8ac8e8' : '#2a6aa8');
  // A date palm on the left.
  for (let y = 15; y < 28; y++) set(4 + Math.round((y - 15) * 0.08), y, '#6a4a2a');
  for (const [dx, dy] of [[-4, 1], [-3, 0], [-2, -1], [-1, -1], [0, -2], [1, -1], [2, -1], [3, 0], [4, 1], [5, 2], [-5, 2], [-1, 0], [1, 0], [0, -1]]) set(4 + dx, 15 + dy, '#3a8a2a');
  set(3, 16, '#8a3a1a'); set(5, 16, '#8a3a1a');

  const png = new PNG({ width: N * scale, height: N * scale });
  for (let y = 0; y < N * scale; y++) for (let x = 0; x < N * scale; x++) {
    png.data.set(px[Math.floor(y / scale)][Math.floor(x / scale)], (y * N * scale + x) * 4);
  }
  return PNG.sync.write(png);
}
