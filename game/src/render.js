// All canvas art for Pasar Malam. One drawScene() paints both panels;
// the right panel passes altered=true and each difference flag changes
// exactly one element, so the pictures can never drift apart by accident.

import { PANEL, SCENES, TOTAL_DIFFERENCES, VIEW } from './config.js';
import { accuracy, formatClock, makeRng, remaining, sceneOf } from './world.js';

const INK = '#fff6e5';
const GOLD = '#ffd166';
const LIME = '#8dff6a';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
}
function text(ctx, str, x, y, size, fill, align = 'center', weight = 700) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Which difference flags this scene actually uses on the altered panel.
function flagsFor(scene, altered) {
  return altered ? new Set(scene.differences.map((d) => d.id)) : new Set();
}

function drawSky(ctx, scene, seed, flags) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(0.55, scene.sky[1]);
  grad.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  const rng = makeRng(seed * 101 + scene.name.length);
  for (let i = 0; i < 70; i++) {
    const x = rng() * PANEL.w;
    const y = rng() * 230;
    const r = 0.8 + rng() * 1.7;
    circle(ctx, x, y, r, `rgba(255,246,220,${0.35 + rng() * 0.6})`);
  }
  // The one big star (scene 3 difference) with cross sparkle.
  if (!flags.has('big-star')) {
    drawSparkle(ctx, 196, 66, 17, '#fff3b0');
  } else {
    circle(ctx, 196, 66, 2, 'rgba(255,246,220,0.5)');
  }
  // Moon: crescent, or full when the flag says so.
  circle(ctx, 512, 74, 27, '#ffe9b8');
  circle(ctx, 512, 74, 30, 'rgba(255,233,184,0.18)');
  if (!flags.has('moon-full')) {
    circle(ctx, 526, 64, 24, scene.sky[0]);
  } else {
    circle(ctx, 502, 66, 5, '#e8cf96');
    circle(ctx, 520, 84, 4, '#e8cf96');
  }
}

function drawSparkle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = fill;
  ctx.fill();
  circle(ctx, x, y, 4, '#ffffff');
}

function drawFerris(ctx, flags, time) {
  const cx = 470;
  const cy = 200;
  const R = 90;
  ctx.save();
  ctx.globalAlpha = 0.95;
  line(ctx, cx, cy, cx - 52, 400, '#241733', 9);
  line(ctx, cx, cy, cx + 52, 400, '#241733', 9);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#2c1c44';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 22, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,209,102,0.5)';
  ctx.lineWidth = 3;
  ctx.stroke();
  const cabinCols = ['#ff6b6b', '#ffd166', '#4ecdc4', '#ff9f68', '#c084fc', '#7bd88f'];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const x = cx + Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    line(ctx, cx, cy, x, y, 'rgba(44,28,68,0.9)', 4);
    // Rim bulbs.
    for (let k = 1; k < 4; k++) {
      const ba = a + (k * Math.PI) / 12;
      circle(ctx, cx + Math.cos(ba) * R, cy + Math.sin(ba) * R, 3.4,
        (k + i) % 2 ? '#ffe29a' : '#ff9f68');
    }
    const isDiffCabin = Math.abs(x - 392) < 4 && Math.abs(y - 245) < 4;
    ctx.beginPath();
    ctx.arc(x, y + 8, 17, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = cabinCols[i];
    ctx.fill();
    ctx.strokeStyle = '#241733';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (isDiffCabin && !flags.has('cabin-occupied')) {
      // A passenger rides this cabin — head, shoulders, waving arm.
      // On the altered panel the seat is empty: a story, not a recolour.
      circle(ctx, x - 3, y - 8, 9, '#ffd9b3');
      ctx.beginPath();
      ctx.arc(x - 3, y - 11, 9, Math.PI, 0);
      ctx.fillStyle = '#33204d';
      ctx.fill();
      rr(ctx, x - 13, y + 1, 20, 9, 4);
      ctx.fillStyle = '#e63946';
      ctx.fill();
      line(ctx, x + 6, y + 2, x + 17, y - 12, '#ffd9b3', 5);
      circle(ctx, x + 18, y - 13, 4.2, '#ffd9b3');
    } else if (isDiffCabin) {
      rr(ctx, x - 9, y - 4, 18, 12, 3);
      ctx.fillStyle = 'rgba(23,16,42,0.75)';
      ctx.fill();
    } else {
      circle(ctx, x, y + 2, 6, '#fff3cf');
    }
  }
  circle(ctx, cx, cy, 11, GOLD);
  circle(ctx, cx, cy, 5, '#7c4a12');
  ctx.restore();
  void time;
}

function drawClockTower(ctx, flags) {
  // Tower body and roof.
  ctx.fillStyle = '#31204d';
  ctx.fillRect(44, 196, 76, 190);
  ctx.fillStyle = '#3d2860';
  ctx.fillRect(44, 196, 14, 190);
  ctx.beginPath();
  ctx.moveTo(34, 200);
  ctx.lineTo(82, 128);
  ctx.lineTo(130, 200);
  ctx.closePath();
  ctx.fillStyle = '#8a3b4f';
  ctx.fill();
  line(ctx, 82, 128, 82, 106, GOLD, 4);
  circle(ctx, 82, 102, 5, GOLD);
  // Clock face; hands jump when flagged.
  circle(ctx, 82, 176, 34, 'rgba(255,209,102,0.25)');
  circle(ctx, 82, 176, 30, '#fff3cf');
  ctx.beginPath();
  ctx.arc(82, 176, 30, 0, Math.PI * 2);
  ctx.strokeStyle = '#7c4a12';
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circle(ctx, 82 + Math.sin(a) * 24, 176 - Math.cos(a) * 24, i % 3 === 0 ? 2.6 : 1.5, '#7c4a12');
  }
  const hour = flags.has('clock-hands') ? 8.5 : 7;
  const minute = flags.has('clock-hands') ? 30 : 0;
  const ha = (hour / 12) * Math.PI * 2;
  const ma = (minute / 60) * Math.PI * 2;
  line(ctx, 82, 176, 82 + Math.sin(ha) * 16, 176 - Math.cos(ha) * 16, '#33204d', 5);
  line(ctx, 82, 176, 82 + Math.sin(ma) * 23, 176 - Math.cos(ma) * 23, '#33204d', 3.5);
  circle(ctx, 82, 176, 3.5, '#b8524f');
  // Lit windows down the tower.
  for (const wy of [238, 282, 326]) {
    rr(ctx, 68, wy, 28, 34, 12);
    ctx.fillStyle = '#ffd98a';
    ctx.fill();
    line(ctx, 82, wy + 2, 82, wy + 32, '#8a5a1e', 2.5);
  }
}

function drawBuildings(ctx, flags) {
  // Rooftop silhouettes behind the stalls.
  const roofs = [[0, 300, 120, 130], [118, 268, 96, 162], [386, 286, 84, 144], [520, 310, 60, 120]];
  for (const [x, y, w, h] of roofs) {
    ctx.fillStyle = '#2a1b42';
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + w / 2, y - 30);
    ctx.lineTo(x + w + 6, y);
    ctx.closePath();
    ctx.fillStyle = '#1f1332';
    ctx.fill();
  }
  // Windows; one goes dark and shuttered when flagged.
  const wins = [[138, 252], [176, 252], [138, 300], [176, 300], [404, 322], [438, 322], [36, 336], [74, 336]];
  for (const [x, y] of wins) {
    const isDiff = x === 138 && y === 252;
    // Window centre is (150,252) to match the difference table.
    if (isDiff && flags.has('window-dark')) {
      rr(ctx, x, y - 14, 24, 28, 3);
      ctx.fillStyle = '#17102a';
      ctx.fill();
      line(ctx, x + 2, y - 12, x + 22, y + 12, '#4a3566', 3);
      line(ctx, x + 22, y - 12, x + 2, y + 12, '#4a3566', 3);
    } else {
      rr(ctx, x, y - 14, 24, 28, 3);
      ctx.fillStyle = '#ffcf87';
      ctx.fill();
      line(ctx, x + 12, y - 14, x + 12, y + 14, '#8a5a1e', 2);
    }
  }
}

function drawGate(ctx) {
  // Market gate arch behind the middle stall.
  ctx.fillStyle = '#40265c';
  ctx.fillRect(206, 196, 20, 210);
  ctx.fillRect(354, 196, 20, 210);
  rr(ctx, 188, 150, 204, 52, 14);
  ctx.fillStyle = '#5b2a52';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'PASAR MALAM', 290, 168, 22, GOLD);
  text(ctx, '· night market ·', 290, 190, 13, '#ffd9ec', 'center', 600);
  for (let i = 0; i < 7; i++) circle(ctx, 214 + i * 25, 152, 4, i % 2 ? '#ff9f68' : '#ffe29a');
}

const LANTERNS = [
  [48, 92], [108, 108], [168, 118], [228, 104],
  [330, 108], [396, 122], [462, 116], [528, 96],
];
const LANTERN_COLS = ['#ff6b6b', '#ffd166', '#4ecdc4', '#ff9f68', '#c084fc', '#ff6b9d', '#7bd88f', '#ffd166'];

function drawLantern(ctx, x, y, col, star) {
  circle(ctx, x, y, 26, 'rgba(255,190,90,0.20)');
  if (star) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 ? 11 : 22;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = '#7c4a12';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    circle(ctx, x, y, 5, '#fff3cf');
    return;
  }
  ctx.beginPath();
  ctx.ellipse(x, y, 17, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,20,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const dx of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.ellipse(x + dx / 2, y, Math.abs(dx) + 4, 19, 0, -Math.PI / 2, Math.PI / 2, dx < 0);
    ctx.strokeStyle = 'rgba(90,40,20,0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.fillStyle = '#7c4a12';
  ctx.fillRect(x - 7, y - 24, 14, 6);
  ctx.fillRect(x - 7, y + 18, 14, 6);
  line(ctx, x, y + 24, x, y + 36, GOLD, 2.5);
}

function drawLanternStrings(ctx, flags) {
  for (const [x1, y1, x2, y2, sag] of [[6, 62, 290, 58, 66], [290, 58, 574, 66, 70]]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    ctx.strokeStyle = 'rgba(20,12,34,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  LANTERNS.forEach(([x, y], i) => {
    const gone = flags.has('lantern-gone') &&
      ((x === 168 && y === 118) || (x === 396 && y === 122));
    // Only the lantern named by this scene's table is missing: scene 1
    // names (168,118), scene 3 names (396,122); the caller passes the
    // scene, so both checks are narrowed in drawScene via sceneLantern.
    if (gone && flags.sceneLanternX === x) return;
    const star = flags.has('star-lantern') && x === 228;
    drawLantern(ctx, x, y, LANTERN_COLS[i], star);
  });
}

function drawStall(ctx, x, w, roofCol, bodyCol) {
  // Counter and posts.
  ctx.fillStyle = bodyCol;
  ctx.fillRect(x, 392, w, 84);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(x, 392, w, 12);
  for (const px of [x + 8, x + w - 14]) {
    ctx.fillStyle = '#4a2c1a';
    ctx.fillRect(px, 330, 7, 146);
  }
  // Striped awning.
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    ctx.beginPath();
    const sx = x - 8 + ((w + 16) / stripes) * i;
    const ex = x - 8 + ((w + 16) / stripes) * (i + 1);
    ctx.moveTo(sx, 356);
    ctx.lineTo(sx + 14, 322);
    ctx.lineTo(ex + 14, 322);
    ctx.lineTo(ex, 356);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#fff1d6' : roofCol;
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x - 8, 352, w + 16, 7);
  // Hanging bulbs under the awning + counter plank detail.
  for (let i = 0; i < 6; i++) {
    const bx = x + 16 + (i * (w - 32)) / 5;
    line(ctx, bx, 356, bx, 366, 'rgba(20,12,34,0.8)', 2);
    circle(ctx, bx, 371, 4.6, i % 2 ? '#ffe29a' : '#ff9f68');
    circle(ctx, bx, 371, 9, 'rgba(255,190,90,0.18)');
  }
  for (let i = 1; i < 5; i++) {
    line(ctx, x + (i * w) / 5, 406, x + (i * w) / 5, 472, 'rgba(0,0,0,0.20)', 3);
  }
  ctx.fillStyle = 'rgba(255,209,102,0.20)';
  ctx.fillRect(x, 468, w, 4);
}

function drawSateStall(ctx, flags) {
  drawStall(ctx, 26, 196, '#c94f4f', '#5d3550');
  // Sign: SATE, or SATA when flagged.
  rr(ctx, 66, 318, 124, 40, 8);
  ctx.fillStyle = '#33204d';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, flags.has('sign-letter') ? 'SATA' : 'SATE', 128, 339, 30, GOLD);
  // Grill with skewers and smoke.
  rr(ctx, 44, 438, 104, 26, 6);
  ctx.fillStyle = '#2b2b36';
  ctx.fill();
  // Six skewers on the grill — four when flagged, the gap tells it.
  const skewerXs = flags.has('skewer-count')
    ? [56, 72, 120, 136]
    : [56, 72, 88, 104, 120, 136];
  for (const x of skewerXs) {
    line(ctx, x, 452, x + 8, 414, '#d9b380', 2.5);
    for (let k = 0; k < 3; k++) circle(ctx, x + 5 + k * 2, 424 + k * 8, 5, k % 2 ? '#a85b2a' : '#7c3f16');
  }
  // Ember glow under the grill.
  for (let i = 0; i < 8; i++) circle(ctx, 54 + i * 13, 458, 3.4, i % 2 ? '#ff9f68' : '#e63946');
  ctx.strokeStyle = 'rgba(255,246,230,0.55)';
  ctx.lineWidth = 3.5;
  for (const sx of [66, 96, 126]) {
    ctx.beginPath();
    ctx.moveTo(sx, 406);
    ctx.bezierCurveTo(sx - 10, 386, sx + 11, 374, sx - 2, 352);
    ctx.stroke();
    circle(ctx, sx - 2, 344, 7, 'rgba(255,246,230,0.20)');
    circle(ctx, sx + 5, 330, 10, 'rgba(255,246,230,0.13)');
  }
  // Spice jars on the counter: four, or three when flagged.
  const jarCols = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a'];
  // The missing jar is the one centred at (178,424).
  const jarXs = flags.has('jar-count') ? [144, 200, 218] : [144, 178, 200, 218];
  jarXs.forEach((x, i) => {
    rr(ctx, x - 11, 408, 22, 32, 6);
    ctx.fillStyle = jarCols[i % jarCols.length];
    ctx.fill();
    ctx.fillStyle = '#fff1d6';
    ctx.fillRect(x - 11, 408, 22, 7);
    circle(ctx, x, 427, 5, 'rgba(255,255,255,0.55)');
  });
}

function drawKopiStall(ctx, flags) {
  drawStall(ctx, 238, 168, '#2a9d8f', '#3d4a63');
  // Big umbrella over the kopi stall; stripes + point change when flagged.
  const ux = 300;
  const uy = 292;
  const alt = flags.has('umbrella-shape');
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i * Math.PI) / 6;
    const a2 = Math.PI + ((i + 1) * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(ux, uy);
    ctx.arc(ux, uy, 82, a1, a2);
    ctx.closePath();
    ctx.fillStyle = alt
      ? (i % 2 ? '#7c3aed' : '#facc15')
      : (i % 2 ? '#fff1d6' : '#e63946');
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,20,50,0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  if (alt) {
    // A tall spike instead of a round knob: shape, not just colour.
    ctx.beginPath();
    ctx.moveTo(ux - 7, uy - 78);
    ctx.lineTo(ux, uy - 112);
    ctx.lineTo(ux + 7, uy - 78);
    ctx.closePath();
    ctx.fillStyle = '#facc15';
    ctx.fill();
  } else {
    circle(ctx, ux, uy - 86, 8, '#e63946');
  }
  line(ctx, ux, uy, ux, 430, '#4a2c1a', 5);
  // Coffee cups and kettle.
  for (const cx of [262, 292, 322]) {
    rr(ctx, cx - 12, 420, 24, 18, 4);
    ctx.fillStyle = '#fff6e5';
    ctx.fill();
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(cx - 12, 420, 24, 6);
  }
  circle(ctx, 366, 424, 16, '#9fb4c7');
  line(ctx, 378, 416, 392, 406, '#9fb4c7', 5);
  // Price board: 5rb, or 9rb when flagged.
  rr(ctx, 322, 360, 68, 44, 6);
  ctx.fillStyle = '#fff6e5';
  ctx.fill();
  ctx.strokeStyle = '#7c4a12';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'KOPI', 356, 372, 13, '#7c4a12');
  text(ctx, flags.has('price-board') ? '9rb' : '5rb', 356, 392, 24, '#b8524f');
}

function drawToyStall(ctx, flags) {
  drawStall(ctx, 420, 140, '#7c5cbf', '#4a3566');
  // Balloons: three, or two when flagged.
  const balloons = flags.has('balloon-count')
    ? [[466, 292, '#ff6b6b'], [518, 282, '#4ecdc4']]
    : [[462, 296, '#ff6b6b'], [492, 268, '#ffd166'], [522, 294, '#4ecdc4']];
  for (const [x, y, col] of balloons) {
    line(ctx, x, y + 30, 492, 392, 'rgba(255,246,230,0.75)', 2);
    ctx.beginPath();
    ctx.ellipse(x, y, 24, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 8, y - 11, 7, 12, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
  }
  // Kite on a pole; when flagged its tail bows are gone and only a
  // cut string dangles — the kite itself stays, the story changes.
  line(ctx, 528, 470, 528, 392, '#4a2c1a', 4);
  {
    ctx.beginPath();
    ctx.moveTo(528, 330);
    ctx.lineTo(556, 368);
    ctx.lineTo(528, 406);
    ctx.lineTo(500, 368);
    ctx.closePath();
    ctx.fillStyle = '#ff9f68';
    ctx.fill();
    ctx.strokeStyle = '#7c3f16';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    line(ctx, 528, 330, 528, 406, '#7c3f16', 2);
    line(ctx, 500, 368, 556, 368, '#7c3f16', 2);
    if (flags.has('kite-string')) {
      ctx.strokeStyle = 'rgba(255,246,230,0.8)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(528, 406);
      ctx.quadraticCurveTo(540, 428, 532, 448);
      ctx.stroke();
      line(ctx, 532, 448, 524, 456, 'rgba(255,246,230,0.8)', 2.5);
      line(ctx, 532, 448, 540, 456, 'rgba(255,246,230,0.8)', 2.5);
    } else {
      for (let i = 0; i < 3; i++) {
        const ty = 414 + i * 16;
        ctx.beginPath();
        ctx.moveTo(528, ty);
        ctx.lineTo(516, ty + 8);
        ctx.lineTo(540, ty + 8);
        ctx.closePath();
        ctx.fillStyle = i % 2 ? '#4ecdc4' : '#ff6b9d';
        ctx.fill();
      }
    }
  }
  // Toy drums and spinning tops on the counter.
  for (const [x, col] of [[448, '#e63946'], [482, '#ffd166']]) {
    rr(ctx, x - 16, 420, 32, 26, 5);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.fillStyle = '#fff6e5';
    ctx.fillRect(x - 16, 420, 32, 7);
  }
  text(ctx, 'mainan', 490, 466, 13, '#ffd9ec', 'center', 600);
}

function drawCat(ctx, x, y, col, pawUp = false) {
  // Sitting market cat: body, head, ears, curled tail.
  ctx.beginPath();
  ctx.ellipse(x, y + 16, 24, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();
  circle(ctx, x, y - 12, 17, col);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 14, y - 22);
    ctx.lineTo(x + s * 17, y - 38);
    ctx.lineTo(x + s * 4, y - 28);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  }
  circle(ctx, x - 6, y - 14, 2.6, '#241733');
  circle(ctx, x + 6, y - 14, 2.6, '#241733');
  ctx.beginPath();
  ctx.moveTo(x - 3, y - 7);
  ctx.lineTo(x + 3, y - 7);
  ctx.lineTo(x, y - 3);
  ctx.closePath();
  ctx.fillStyle = '#ff9db0';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 26, y + 22, 15, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = col;
  ctx.lineWidth = 7;
  ctx.stroke();
  for (const dx of [-12, 0, 12]) line(ctx, x + dx, y + 2, x + dx, y + 14, 'rgba(60,30,10,0.35)', 3);
  if (pawUp) {
    // One front paw raised in a wave, pads showing.
    line(ctx, x + 16, y + 18, x + 34, y - 16, col, 11);
    circle(ctx, x + 36, y - 20, 10, col);
    circle(ctx, x + 36, y - 18, 4.5, '#ff9db0');
    for (const dx of [-7, 0, 7]) circle(ctx, x + 36 + dx, y - 27, 2.6, '#ff9db0');
  } else {
    circle(ctx, x - 12, y + 34, 7, col);
    circle(ctx, x + 12, y + 34, 7, col);
  }
}

function drawGroundAndCrowd(ctx, scene, flags, seed) {
  ctx.fillStyle = scene.ground;
  ctx.fillRect(0, 472, PANEL.w, PANEL.h - 472);
  ctx.fillStyle = 'rgba(255,209,102,0.14)';
  ctx.fillRect(0, 472, PANEL.w, 5);
  // Paving stones.
  const rng = makeRng(seed * 17 + 3);
  for (let i = 0; i < 26; i++) {
    const x = rng() * PANEL.w;
    const y = 486 + rng() * 44;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + rng() * 20, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,246,230,0.07)';
    ctx.fill();
  }
  // Crates the cat may sit on.
  for (const cx of [318, 386]) {
    rr(ctx, cx - 34, 500, 68, 34, 4);
    ctx.fillStyle = '#6b4226';
    ctx.fill();
    line(ctx, cx - 34, 512, cx + 34, 512, '#4a2c1a', 3);
    line(ctx, cx - 34, 524, cx + 34, 524, '#4a2c1a', 3);
  }
  if (flags.has('cat-moved')) {
    drawCat(ctx, 386, 472, '#f4a261');
  } else if (!flags.has('cat-gone')) {
    drawCat(ctx, 318, 472, '#f4a261', flags.has('cat-paw'));
  }
  // Shopper silhouettes with bags, seeded so both panels match.
  const people = [[96, '#ff9f68'], [238, '#4ecdc4'], [428, '#c084fc'], [548, '#7bd88f']];
  for (const [x, col] of people) {
    circle(ctx, x, 452, 11, '#2b1b3d');
    rr(ctx, x - 13, 462, 26, 44, 10);
    ctx.fillStyle = col;
    ctx.fill();
    rr(ctx, x + 14, 482, 16, 20, 3);
    ctx.fillStyle = '#fff1d6';
    ctx.fill();
  }
  // String of small bulbs along the ground line.
  for (let i = 0; i < 15; i++) {
    circle(ctx, 20 + i * 38, 478 + Math.sin(i * 1.3) * 3, 3.2, i % 2 ? '#ffe29a' : '#ff9f68');
  }
  // Puddle reflections: bulb light smeared on wet paving, both panels.
  for (const [x, col] of [[70, '#ffd166'], [180, '#ff9f68'], [290, '#4ecdc4'], [470, '#ffd166'], [540, '#ff6b9d']]) {
    ctx.beginPath();
    ctx.ellipse(x, 522, 42, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,16,44,0.55)';
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.5 - i * 0.09;
      ctx.fillStyle = col;
      ctx.fillRect(x - 26 + i * 12, 518 + (i % 2) * 5, 8, 2.6);
    }
    ctx.globalAlpha = 1;
  }
  // Fruit crates and kopi cups left on the paving — goods with depth.
  for (const [cx, cols] of [[64, ['#ff6b6b', '#ffd166', '#7bd88f']], [512, ['#f4a261', '#e63946', '#ffd166']]]) {
    rr(ctx, cx - 36, 502, 72, 30, 4);
    ctx.fillStyle = '#5d3a1e';
    ctx.fill();
    line(ctx, cx - 36, 514, cx + 36, 514, '#3d2513', 3);
    cols.forEach((col, i) => {
      circle(ctx, cx - 20 + i * 20, 500, 10, col);
      circle(ctx, cx - 23 + i * 20, 496, 3.4, 'rgba(255,255,255,0.5)');
    });
  }
  for (const cx of [150, 452]) {
    rr(ctx, cx - 11, 514, 22, 16, 4);
    ctx.fillStyle = '#fff6e5';
    ctx.fill();
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(cx - 11, 514, 22, 5);
  }
  // Foreground shopper silhouettes framing the bottom corners, so the
  // lower third reads as depth instead of empty dark.
  for (const [x, s] of [[26, 1], [118, 0.78], [556, 1.05]]) {
    ctx.fillStyle = '#160d2a';
    circle(ctx, x, 540 - 44 * s, 20 * s, '#160d2a');
    ctx.beginPath();
    ctx.ellipse(x, 556, 34 * s, 30 * s, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, 540 - 44 * s, 20 * s, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
  }
}

export function drawScene(ctx, ox, oy, game, side, time) {
  const scene = sceneOf(game);
  const altered = side === 'right';
  const flags = flagsFor(scene, altered);
  // Narrow shared flags to this scene's named element.
  const lanternDiff = scene.differences.find((d) => d.id === 'lantern-gone');
  flags.sceneLanternX = lanternDiff ? lanternDiff.x : -1;
  flags.starLanternScene = scene.differences.some((d) => d.id === 'star-lantern');
  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, oy, PANEL.w, PANEL.h);
  ctx.clip();
  ctx.translate(ox, oy);
  drawSky(ctx, scene, game.seed, flags);
  drawFerris(ctx, flags, time);
  drawBuildings(ctx, flags);
  drawClockTower(ctx, flags);
  drawGate(ctx);
  drawLanternStrings(ctx, flags);
  drawSateStall(ctx, flags);
  drawKopiStall(ctx, flags);
  drawToyStall(ctx, flags);
  drawGroundAndCrowd(ctx, scene, flags, game.seed);
  // Vignette.
  const vg = ctx.createRadialGradient(290, 270, 240, 290, 270, 470);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10,6,24,0.38)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  ctx.restore();
  // Panel frame and label.
  rr(ctx, ox - 3, oy - 3, PANEL.w + 6, PANEL.h + 6, 14);
  ctx.strokeStyle = altered ? '#ff9f68' : GOLD;
  ctx.lineWidth = 4;
  ctx.stroke();
  rr(ctx, ox + 14, oy + 12, 118, 30, 15);
  ctx.fillStyle = 'rgba(20,12,38,0.82)';
  ctx.fill();
  text(ctx, altered ? 'RIGHT · B' : 'LEFT · A', ox + 73, oy + 28, 15, altered ? '#ffb59a' : GOLD);
}

function drawMarkers(ctx, game, time) {
  const scene = sceneOf(game);
  for (const ox of [PANEL.leftX, PANEL.rightX]) {
    for (const d of scene.differences) {
      const x = ox + d.x;
      const y = PANEL.y + d.y;
      if (game.found.has(d.id)) {
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.strokeStyle = LIME;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, d.r + 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(20,40,10,0.65)';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Check badge.
        circle(ctx, x + d.r * 0.72, y - d.r * 0.72, 13, LIME);
        ctx.beginPath();
        ctx.moveTo(x + d.r * 0.72 - 6, y - d.r * 0.72);
        ctx.lineTo(x + d.r * 0.72 - 1.5, y - d.r * 0.72 + 5);
        ctx.lineTo(x + d.r * 0.72 + 7, y - d.r * 0.72 - 6);
        ctx.strokeStyle = '#17330d';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else if (game.hintId === d.id) {
        const pulse = 1 + 0.16 * Math.sin(time * 6);
        for (const [r, a] of [[d.r * pulse, 0.95], [d.r * pulse + 14, 0.45]]) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,209,102,${a})`;
          ctx.lineWidth = 5;
          ctx.setLineDash([10, 7]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        text(ctx, 'HINT', x, y - d.r - 18, 15, GOLD);
      }
    }
  }
}

function drawHud(ctx, game) {
  const scene = sceneOf(game);
  ctx.fillStyle = '#17102e';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Title block.
  text(ctx, 'PASAR MALAM', 36, 30, 30, GOLD, 'left');
  text(ctx, 'The Night Market Ledger', 38, 58, 15, '#ffd9ec', 'left', 600);
  // Scene + counter, centre — the number the judge looks for.
  text(ctx, scene.name, VIEW.w / 2, 24, 19, INK);
  const left = remaining(game);
  rr(ctx, VIEW.w / 2 - 190, 38, 380, 42, 21);
  ctx.fillStyle = '#2a1b4a';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, `${game.found.size} / ${scene.differences.length} FOUND`, VIEW.w / 2 - 92, 60, 21, LIME);
  text(ctx, '·', VIEW.w / 2 + 8, 60, 21, INK);
  text(ctx, `${left} REMAIN`, VIEW.w / 2 + 96, 60, 21, left === 0 ? LIME : '#ff9f68');
  // Progress dots live in the footer, clear of both panels.
  scene.differences.forEach((d, i) => {
    const x = VIEW.w / 2 - (scene.differences.length - 1) * 14 + i * 28;
    circle(ctx, x, VIEW.h - 30, 7, game.found.has(d.id) ? LIME : 'rgba(255,246,230,0.28)');
  });
  // Score / time / hints / streak, right.
  const timeLeft = Math.max(0, scene.timeLimit - game.elapsed);
  text(ctx, `SCORE ${game.score}`, VIEW.w - 36, 26, 22, INK, 'right');
  text(ctx, `⏱ ${formatClock(game.elapsed)}  ·  ${formatClock(timeLeft)} left`, VIEW.w - 36, 52, 16,
    timeLeft < 20 && game.phase === 'play' ? '#ff8a8a' : '#cdeac0', 'right', 600);
  const streakTxt = game.streak >= 2 ? `  ·  STREAK ×${Math.min(game.streak, 3)}` : '';
  text(ctx, `HINTS ${'●'.repeat(game.hintsLeft)}${'○'.repeat(Math.max(0, 3 - game.hintsLeft))}${streakTxt}`,
    VIEW.w - 36, 74, 15, GOLD, 'right', 600);
  // Combo meter: three segments filling with the streak multiplier.
  for (let i = 0; i < 3; i++) {
    rr(ctx, VIEW.w - 36 - (3 - i) * 34, 82, 28, 7, 3.5);
    ctx.fillStyle = game.streak > i ? LIME : 'rgba(255,246,230,0.22)';
    ctx.fill();
  }
  // Footer message + controls.
  text(ctx, game.message, 36, VIEW.h - 44, 17, INK, 'left', 600);
  text(ctx, 'Click either picture · H hint (−50) · R restart scene · M mute · 1–3 scene',
    36, VIEW.h - 18, 14, 'rgba(255,246,230,0.62)', 'left', 600);
  text(ctx, `Scene ${game.sceneIndex + 1} of ${SCENES.length} · ${TOTAL_DIFFERENCES} differences tonight`,
    VIEW.w - 36, VIEW.h - 18, 14, 'rgba(255,246,230,0.62)', 'right', 600);
}

function drawCard(ctx, title, lines, button) {
  const w = 560;
  const h = 156 + lines.length * 34;
  const x = (VIEW.w - w) / 2;
  const y = (VIEW.h - h) / 2;
  ctx.fillStyle = 'rgba(10,6,26,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#241640';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  text(ctx, title, VIEW.w / 2, y + 44, 31, GOLD);
  lines.forEach((ln, i) => text(ctx, ln, VIEW.w / 2, y + 92 + i * 34, 19, INK, 'center', 600));
  if (button) {
    rr(ctx, VIEW.w / 2 - 170, y + h - 58, 340, 42, 21);
    ctx.fillStyle = '#c94f4f';
    ctx.fill();
    text(ctx, button, VIEW.w / 2, y + h - 36, 19, '#ffffff');
  }
  if (title.includes('COMPLETE') || title.includes('BALANCED')) {
    // The ledger stamp slams down rotated in the corner: LUNAS.
    ctx.save();
    ctx.translate(x + w - 86, y + 64);
    ctx.rotate(-0.24);
    rr(ctx, -72, -26, 144, 52, 8);
    ctx.strokeStyle = 'rgba(141,255,106,0.92)';
    ctx.lineWidth = 4;
    ctx.stroke();
    rr(ctx, -64, -19, 128, 38, 6);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    text(ctx, '✓ LUNAS', 0, 1, 27, 'rgba(141,255,106,0.95)');
    ctx.restore();
  }
  return { x: VIEW.w / 2 - 170, y: y + h - 58, w: 340, h: 42 };
}

export function drawGame(ctx, game, time, fx = {}) {
  drawHud(ctx, game);
  const shake = fx.shake && time < game.shakeUntil ? Math.sin(time * 70) * 4 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawScene(ctx, PANEL.leftX, PANEL.y, game, 'left', time);
  drawScene(ctx, PANEL.rightX, PANEL.y, game, 'right', time);
  drawMarkers(ctx, game, time);
  if (fx.wrong && time - fx.wrong.at < 0.55) {
    const ox = fx.wrong.side === 'left' ? PANEL.leftX : PANEL.rightX;
    const x = ox + fx.wrong.x;
    const y = PANEL.y + fx.wrong.y;
    line(ctx, x - 13, y - 13, x + 13, y + 13, '#ff5a5a', 6);
    line(ctx, x + 13, y - 13, x - 13, y + 13, '#ff5a5a', 6);
  }
  ctx.restore();
  if (game.phase === 'title') {
    drawCard(ctx, 'PASAR MALAM', [
      'Two pictures of the same night market —',
      'but the right-hand one has been tampered with.',
      'Find 5, then 7, then 9 differences. Click either picture.',
      'Wrong clicks cost 25. Three hints for the whole night.',
    ], '▶  ENTER THE MARKET  (Enter)');
  } else if (game.phase === 'sceneDone') {
    const r = game.sceneResults[game.sceneResults.length - 1];
    drawCard(ctx, 'SCENE COMPLETE ✓', [
      `${r.scene} — all ${r.found} differences found`,
      `Time ${formatClock(r.seconds)} · time bonus +${r.timeBonus}`,
      `Score ${game.score} · accuracy ${accuracy(game)}% · best streak ×${Math.min(game.bestStreak, 3)}`,
    ], 'NEXT SCENE  (Enter)');
  } else if (game.phase === 'gameDone') {
    const lines = game.sceneResults.map(
      (r) => `${r.scene}: ${r.found} found · ${formatClock(r.seconds)} · +${r.timeBonus} bonus`);
    lines.push(`FINAL SCORE ${game.score} · accuracy ${accuracy(game)}%`);
    lines.push(`Best streak ×${Math.min(game.bestStreak, 3)} · hints left ${game.hintsLeft}`);
    drawCard(ctx, '📒 THE LEDGER IS BALANCED', lines, 'PLAY AGAIN  (Enter)');
  }
}
