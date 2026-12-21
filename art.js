// All illustrations use the same ink outlines and local coordinates at any scale.
const canvas = document.querySelector('canvas');
let ctx = canvas.getContext('2d');
const ink = '#231b2e',
  cream = '#fff6d8',
  gold = '#ffd122',
  coral = '#ff4934';
const tau = Math.PI * 2;
function place(x, y, s = 1, a = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(s, s);
}
function paint(fill, stroke, width) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function path(d, fill, stroke, width = 4) {
  const p = new Path2D(d);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(p);
  }
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke(p);
  }
}
function oval(x, y, w, h, fill, stroke, width = 4, a = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, a, 0, tau);
  paint(fill, stroke, width);
}
function rect(x, y, w, h, r, fill, stroke, width = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  paint(fill, stroke, width);
}
function gradient(y, h, top, bottom) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}
function label(str, x, y, size, color = cream, stroke = 0, font = 'Lilita') {
  ctx.font = size + 'px ' + font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.lineWidth = stroke;
    ctx.strokeStyle = ink;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
function glint(x, y, size, color = cream, a = 0) {
  place(x, y, size / 20, a);
  path('M0 -25 Q2 -3 18 0 Q2 2 0 25 Q-2 2 -18 0 Q-2 -3 0 -25', color);
  ctx.restore();
}
function burst(x, y, r, c, n = 12) {
  ctx.beginPath();
  for (let i = 0; i < 2 * n; i++) {
    const a = (i * Math.PI) / n,
      d = r * (i % 2 ? 0.56 : 1 + 0.12 * Math.sin(32 * i));
    ctx.lineTo(x + d * Math.cos(a), y + d * Math.sin(a));
  }
  ctx.closePath();
  paint(c);
}

function glove(x, y, angle) {
  place(x, y, 1, angle);
  path(
    'M-15 19 Q-39 6 -42 -6 Q-45 -20 -29 -16 L-38 -34 Q-40 -49 -25 -43 L-11 -25 L-12 -53 Q-7 -70 5 -57 L8 -29 L20 -51 Q36 -59 35 -39 L25 -13 Q35 -23 44 -16 Q52 -6 33 7 L11 23Z',
    '#fffbee',
    ink,
    6,
  );
  path('M-29 -1 Q-10 12 33 -5 L9 21 H-12Z', '#d2d1e1');
  path('M22 -14 Q3 -16 4 0 M-27 -14 L-18 -7', null, ink, 4);
  rect(-21, 12, 44, 17, 8, cream, ink, 5);
  ctx.restore();
}

function roach(x, y, scale, t, angle, mood = 'panic', full = false) {
  const smug = mood === 'smug',
    flap = mood === 'panic',
    wave = Math.sin(t * 12);
  place(x, y, scale, angle);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    if (flap) {
      oval(82, 51, 56, 20, '#fffbd2c9', ink, 5, -0.55 + 0.27 * wave);
    }
    path('M40 83L77 127L104 117', null, ink, 11);
    oval(105, 117, 11, 19, ink, null, 0, 0.45);
    path('M46 52L104 78L' + (136 + side * wave * 8) + ' 49', null, ink, 9);
    oval(137 + side * wave * 8, 48, 11, 16, ink, null, 0, 0.72);
    const handY = -42 + side * wave * 6;
    path('M64 16 Q118 32 143 ' + handY, null, ink, 12);
    if (full) glove(151, handY - 17, 0.54 + wave * 0.08);
    else oval(145, handY, 17, 19, cream, ink, 7);
    ctx.restore();
  }
  // Segmented shell and belly
  oval(0, 45, 80, 85, '#743020', ink, 8);
  oval(-4, 47, 59, 77, '#d96a2b', ink, 6);
  path('M-54 79Q0 99 51 79 M-41 106Q0 120 37 106', null, '#8c351d', 6);
  path('M-60 31Q-47 87 -61 100Q-81 81 -76 10 M60 31Q47 87 61 100Q81 81 76 10', '#9e4226', ink, 5);
  // Windblown sweatband tails
  path(
    'M66 -59 Q131 -111 167 -94 L149 -79 L166 -72 Q125 -77 78 -44 Q135 -67 153 -40 L129 -39 L136 -25 Q99 -43 68 -30Z',
    coral,
    ink,
    6,
  );
  for (const side of [-1, 1]) {
    const tip = side * (111 + wave * 7);
    const high = -155 + side * wave * 9;
    path('M' + side * 29 + ' -80 Q' + side * 54 + ' -196 ' + tip + ' ' + high, null, ink, 8);
    oval(tip, high, 11, 10, ink);
    oval(tip - 2, high - 3, 4, 3, '#a26456');
  }
  oval(0, -22, 94, 91, '#83351f', ink, 9);
  oval(-4, -31, 86, 83, '#be5425');
  oval(-14, -18, 71, 69, '#e47a32');
  if (mood === 'revenge') {
    path('M-103 -47Q-100 -132 0 -130Q100 -125 102 -49L77 -39Q0 -91 -103 -47Z', gold, ink, 9);
    rect(-13, -140, 26, 66, 9, '#ff8e10', ink, 6);
  } else {
    path(
      'M-88 -75 Q-8 -115 87 -78 Q101 -68 95 -39 Q4 -74 -97 -39 Q-103 -59 -88 -75Z',
      '#c62629',
      ink,
      6,
    );
    path('M-91 -73Q-14 -108 86 -75L92 -56Q0 -90 -94 -55Z', coral);
    path('M-75 -74Q-43 -85 -19 -85', null, '#ff9873', 5);
  }
  for (const side of [-1, 1]) {
    const ex = side * 40;
    oval(ex, -34, 41, smug ? 34 : 46, 'white', ink, full ? 6 : 9, 0.12 * side);
    const px = ex - side * 13 - 4;
    oval(px, -26, full ? 13 : 17, full ? 18 : 20, ink);
    oval(px - 4, -33, 5, 6, 'white');
    if (smug) path('M' + side * 9 + ' -47L' + side * 69 + ' -70', null, ink, 11);
    oval(66 * side, 8, 13, 6, '#fa6342');
  }
  if (smug) {
    path('M-46 11 Q4 31 44 4 Q18 78 -46 11Z', 'white', ink, 6);
    path('M6 20V39M-16 19V31', null, ink, 3);
  } else {
    path('M-46 16 Q-35 -6 6 9 Q45 5 42 29 Q45 82 1 77 Q-40 75 -46 16Z', ink, ink, 5);
    path('M-27 55 Q-15 36 2 49 Q32 38 34 55 Q14 93 -27 55', '#ff6572');
    path('M-38 14Q-23 4 -5 12L-4 25L-28 24Z M-1 12L28 13L22 24L0 25', 'white');
    path('M-13 59Q2 47 13 54', null, '#dd324c', 4);
  }
  ctx.restore();
}

function racket(x, y, scale, angle, color) {
  place(x, y, scale, angle);
  rect(-7, 76, 14, 137, 6, cream, ink, 6);
  rect(-14, 155, 28, 95, 7, color, ink, 6);
  for (let i = 161; i < 235; i += 14) path('M-11 ' + i + 'l22 10', null, ink, 3);
  path('M-40 70L-7 113H7L40 70Z', color, ink, 6);
  oval(0, 0, 79, 100, color, ink, 7);
  oval(0, 0, 66, 86, '#143855cc', ink, 5);
  ctx.save();
  ctx.clip();
  for (let i = -90; i <= 90; i += 15) {
    path('M' + i + ' -90v180 M-80 ' + i + 'h160', null, '#fffce4', 3);
  }
  ctx.restore();
  path('M-72 1Q-73 -64 -24 -88 M32 83Q63 62 68 31', null, '#ffffffb8', 5);
  ctx.restore();
}

// Cache the kitchen once per viewport. The moving cast is painted separately.
function kitchen(w, h, unit) {
  const back = document.createElement('canvas');
  back.width = canvas.width;
  back.height = canvas.height;
  const front = ctx;
  ctx = back.getContext('2d');
  ctx.setTransform(front.getTransform());
  ctx.lineJoin = ctx.lineCap = 'round';
  const counter = h * 0.83,
    tile = 110 * unit;
  rect(0, 0, w, h, 0, gradient(0, h, '#008e91', '#6be5c2'));
  for (let i = -1; i < w / tile; i++)
    for (let j = 0; j < counter / tile + 1; j++) {
      const x = i * tile + ((w / 2) % tile),
        y = counter - (j + 1) * tile;
      rect(x + 1, y + 1, tile - 2, tile - 2, 7, '#077b851e', '#00546238', 3);
      rect(x + 5, y + 4, tile - 10, 4, 2, '#ddffd72a');
      if ((i + 5 * j) % 7 === 0) {
        path(
          'M' + (x + 10) + ' ' + (y + tile * 0.44) + 'l' + tile * 0.33 + ' ' + -tile * 0.33,
          null,
          '#eeffdf29',
          7,
        );
      }
    }
  // Radial comic speed lines behind the mascot
  place(w * 0.63, h * 0.47);
  for (let i = 0; i < 34; i++) {
    ctx.rotate(tau / 34);
    ctx.beginPath();
    ctx.moveTo(130 * unit, 0);
    ctx.lineTo(w + h, -(w + h) * 0.067);
    ctx.lineTo(w + h, (w + h) * 0.06);
    paint('#dbffb91a');
  }
  ctx.restore();
  for (const side of [-1, 1]) {
    place(side === 1 ? 0 : w, 0, unit);
    ctx.scale(side, 1);
    // Overhead cupboards and hanging implements
    const edge = Math.min(245, (w / unit) * 0.19);
    rect(-50, -80, edge + 50, 180, 12, '#147674', '#176463', 5);
    rect(-25, -30, edge + 56, 117, 8, '#228983', '#165e64', 5);
    rect(-10, -45, edge + 21, 118, 7, '#32a195', '#187777', 4);
    rect(-30, 84, edge + 66, 14, 5, '#5ac5a5', '#176264', 4);
    rect(-20, 110, edge + 28, 9, 5, '#2b8178', '#185e64', 4);
    place(44, 118, 1, side * 0.1);
    if (side === 1) {
      rect(-9, 0, 18, 119, 8, '#1f726e', '#145c5e', 5);
      oval(0, 142, 56, 57, '#35817a', '#15575e', 6);
      oval(0, 142, 45, 46, '#236867', '#5baa92', 4);
      path('M-33 132Q-26 110 -5 107', null, '#489587', 5);
    } else {
      rect(-6, 0, 12, 110, 6, '#9ed7b3', '#216d70', 5);
      rect(-11, 0, 22, 57, 10, '#207e75', '#165e64', 4);
      rect(-31, 90, 62, 80, 11, '#89ceab', '#226d6c', 5);
      for (let i = -1; i < 2; i++) rect(i * 14 - 3, 109, 6, 44, 3, '#277e77');
    }
    ctx.restore();
    ctx.restore();
  }
  // Kitchen counter and plank seams
  place(0, counter, unit);
  rect(-8, -21, w / unit + 16, 29, 4, '#cd7634', '#562f32', 5);
  rect(-10, -16, w / unit + 20, 5, 2, '#ffe396');
  rect(
    -10,
    0,
    w / unit + 20,
    h / unit,
    0,
    gradient(0, (h * 0.2) / unit, '#ffdb86', '#ec8942'),
    '#713936',
    5,
  );
  for (let i = 0; i < 10; i++) {
    let x = ((w / unit) * i) / 9;
    path('M' + x + ' 0l' + (x - w / unit / 2) * 0.8 + ' 450', null, '#b658326b', 3);
  }
  for (let i = 0; i < 65; i++) {
    oval(
      ((((i * 731) % 139) / 139) * w) / unit,
      ((((i * 269) % 143) / 143) * h * 0.17) / unit,
      8 + (i % 6) * 6,
      1 + (i % 3),
      i % 3 ? '#c068323f' : '#fff49a88',
    );
  }
  ctx.restore();
  // Condiments, milk jug and crumbs
  place(w, counter, unit);
  place(-39, -93, 1, 0.08);
  path(
    'M-52 106V-43Q-49 -60 -25 -72L-20 -104H21L26 -71Q50 -58 51 -42V106Q0 119 -52 106Z',
    '#d33227',
    ink,
    5,
  );
  rect(-24, -114, 48, 23, 4, gold, ink, 5);
  path('M-11 -115L-6 -142H6L11 -115Z', cream, ink, 4);
  rect(-46, -28, 91, 91, 15, '#fff2bc', ink, 4);
  oval(0, 17, 29, 26, coral, ink, 4);
  path('M1 1l-20 -13 18 3 10 -16 0 17 18 -2 -19 13Z', '#45b171', ink, 3);
  ctx.restore();
  place(-127, -28, 1, -0.1);
  rect(-33, -54, 66, 114, 14, '#fffcdd', ink, 5);
  rect(-31, -60, 62, 25, 9, '#99bcc2', ink, 5);
  label('S', 0, 10, 40, ink);
  ctx.restore();
  ctx.restore();
  place(31, counter - 53, unit);
  oval(56, -1, 47, 47, null, ink, 23);
  oval(56, -1, 47, 47, null, '#4fa5d4', 12);
  rect(-67, -66, 125, 145, 29, '#4191c1', ink, 6);
  rect(-66, -64, 108, 131, 25, '#61c6e8');
  oval(-4, -58, 63, 14, cream, ink, 5);
  oval(-6, -54, 48, 7, '#77432d');
  glint(19, -14, 18);
  ctx.restore();
  place(w * 0.86, h * 0.95, unit, -0.12);
  path('M-57 -14L-10 -56L52 -37V0L-57 9Z', '#ffad15', ink, 5);
  path('M-57 -14L-10 -56L52 -37Z', '#ffea68', ink, 5);
  oval(-5, -36, 10, 4, '#d88415');
  oval(29, -19, 9, 8, '#d88415');
  oval(-25, -9, 6, 5, '#d88415');
  ctx.restore();
  for (let i = 1; i <= 17; i++) {
    place((w * ((i * 47) % 41)) / 41, h * (0.87 + ((i * 19) % 13) / 100), unit, i);
    rect(-4, -3, 8 + (i % 6), 7 + (i % 5), 3, '#ffdf6c', '#87412a', 2.5);
    ctx.restore();
  }
  ctx = front;
  return back;
}

function logo(x, y, s) {
  place(x, y, s, -0.095);
  ctx.transform(1, 0, -0.07, 1, 0, 0);
  function word(str, dy, fill) {
    place(0, dy);
    ctx.font = '132px Titan';
    ctx.scale(505 / ctx.measureText(str).width, 1.13);
    label(str, 0, 13, 132, ink, 24, 'Titan');
    label(str, 0, 7, 132, '#f15c25', 15, 'Titan');
    label(str, 0, 1, 132, fill, 13, 'Titan');
    ctx.restore();
  }
  word('SMASH', -65, gradient(-50, 110, '#fffef4', '#ffebbd'));
  word('ROACH', 65, gradient(-45, 100, '#ffea41', '#ffae03'));
  place(0, 0, 1, 0.032);
  path('M-105 -3L-66 -12L-67 -22H66L65 -12L105 -3L68 6L62 23H-62L-68 6Z', coral, ink, 6);
  label('THE', 0, 1, 35, cream, 0, 'Titan');
  ctx.restore();
  ctx.restore();
}

function mascot(x, y, s, t) {
  place(x, y, s);
  // Halftone patches, flying droplets and a swinging racket
  for (let i = -17; i <= 17; i++)
    for (let j = -16; j < 14; j++) {
      const d = Math.hypot(i, j);
      if (d < 17) oval(i * 15 + (j % 2) * 7, j * 15, (17 - d) * 0.32, (17 - d) * 0.32, '#0075795c');
    }
  place(32, 199, 1, -0.12);
  path('M-86 61Q135 100 292 -90Q215 78 -86 61 M-81 82Q101 102 213 38Q76 133 -81 82', cream);
  path('M-10 47Q148 34 252 -65Q148 62 -10 47', gold);
  ctx.restore();
  racket(87, 195, 1.1, -1.19 + 0.045 * Math.sin(t * 3), coral);
  burst(4, 138, 88, gold, 10);
  burst(4, 138, 61, cream, 10);
  roach(-13, -20 + 9 * Math.sin(t * 3), 1.16, t, 0.24 + Math.sin(t * 3) * 0.05, 'panic', true);
  if (s > 1) {
    place(-119, -211, 0.74, -0.31);
    path('M0 0L-15 -47L4 -51Z M-15 6L-51 -16L-40 -30Z M17 4L23 -35L40 -31Z', gold, ink, 4);
    ctx.restore();
  }
  place(177, -124, 1, 0.2 + Math.sin(t * 4) * 0.07);
  path('M0 0Q9 -67 32 -56Q56 -41 0 0 M31 5Q70 -38 78 -11Q81 5 31 5', '#b6f7ff', ink, 5);
  ctx.restore();
  glint(-214, 94, 21, gold);
  glint(226, 82, 27);
  glint(72, -222, 16);
  ctx.restore();
}
