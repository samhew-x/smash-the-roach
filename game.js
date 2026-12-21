'use strict';
const $ = (id) => document.getElementById(id);
const header = document.querySelector('header');
const menu = document.querySelector('main');
const modal = document.querySelector('dialog');
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const random = (lo, hi) => lo + Math.random() * (hi - lo);
function load(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
const best = {
  rally: Number(load('roach.rally', 0)),
  perfect: Number(load('roach.perfect', 0)),
};
let sound = load('soundEnabled', 'true') === 'true',
  audio;
function toggleSound() {
  sound = !sound;
  $('sound').setAttribute('aria-pressed', sound);
  save('soundEnabled', sound);
  if (sound) tone(440, 800, 0.12);
}
$('sound').setAttribute('aria-pressed', sound);
$('sound').onclick = (e) => {
  toggleSound();
  if (e.detail) e.currentTarget.blur();
};
function tone(hz, end, duration, type = 'sine', volume = 0.08, delay = 0) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(hz, start);
  osc.frequency.exponentialRampToValueAtTime(end, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration);
}

let width, height, dpr, background, layout, court;
let game = null,
  time = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize() {
  width = innerWidth;
  height = innerHeight;
  dpr = Math.min(devicePixelRatio, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineJoin = ctx.lineCap = 'round';
  const portrait = width / height < 0.94;
  const s = portrait ? Math.min(width / 390, height / 780) : Math.min(width / 1200, height / 760);
  layout = { portrait, s };
  background = kitchen(width, height, portrait ? s * 0.57 : s);
  menu.style.setProperty('--u', s * (portrait ? 0.76 : 1) + 'px');
  menu.style.left = width / 2 + (portrait ? 0 : -245 * s) + 'px';
  menu.style.top = height / 2 + (portrait ? 225 : 173) * s + 'px';

  // Reserve the upper corners for sound and pause on narrow screens.
  const scale = Math.min(width / 400, height / 790);
  court = { scale, x: (width - 400 * scale) / 2, y: (height - 790 * scale) / 2 };
  if (game) {
    header.style.top = court.y + 7 * scale + 'px';
    header.style.right = Math.max(6, court.x + 10 * scale) + 'px';
    header.style.fontSize = 15 * scale + 'px';
  } else header.removeAttribute('style');
  if (modal.open) render();
}
function drawMenu(t) {
  const { s, portrait } = layout;
  place(width / 2, height / 2, s);
  if (portrait) {
    mascot(-10, -21, 0.56, t);
    logo(0, -229, 0.59);
    glint(-164, -296, 12);
    glint(167, -190, 13, gold);
  } else {
    mascot(256, -44, 1.07, t);
    logo(-245, -96, 1);
    glint(-533, -164, 20, gold);
    glint(-491, 93, 19);
    glint(-42, 194 + 5 * Math.sin(t * 4), 13, gold);
  }
  ctx.restore();
}

// Each side owns its pointer, charge and racket. Side 0 plays from the bottom.
const lines = [602, 163],
  reach = 58,
  windowSeconds = 0.18,
  targetScore = 7;
const levels = {
  Easy: { speed: 235, delay: 0.31, error: 38, pace: 1.22, spread: 94 },
  Normal: { speed: 340, delay: 0.22, error: 27, pace: 1, spread: 128 },
  Hard: { speed: 460, delay: 0.13, error: 13, pace: 0.88, spread: 146 },
};
const events = ['Panic mode', 'Mega roach', 'Roach twins', 'Revenge mode'];
const keys = new Set();
function player(name) {
  return { name, x: 200, score: 0, charge: 0, perfect: 0, swing: 0, pointer: null };
}
function start(mode) {
  clearInput();
  const local = mode === 'Local';
  game = {
    mode,
    local,
    level: levels[mode] || levels.Normal,
    players: [player(local ? 'P1' : 'You'), player(local ? 'P2' : 'CPU')],
    longest: 0,
    nextEvent: Math.floor(random(0, 4)),
    effects: [],
    frozen: 0,
    shake: 0,
  };
  modal.close();
  menu.hidden = true;
  document.body.classList.add('match');
  $('help').hidden = $('best').hidden = true;
  $('pause').hidden = false;
  resize();
  ready(0, true);
  tone(350, 780, 0.23);
}
function ready(server, first = false) {
  Object.assign(game, {
    phase: 'ready',
    timer: first ? 1.35 : 0.68,
    server,
    rally: 0,
    shot: null,
    event: null,
    warning: null,
    notice: null,
  });
  for (const p of game.players) {
    p.x = 200;
    p.swing = 0;
  }
}

function serve() {
  game.phase = 'rally';
  launch(game.server, 200 + random(-54, 54), 'serve');
}
function launch(from, target, kind) {
  const { level, rally, players, event } = game;
  const fast = kind === 'super' || kind === 'smash';
  const speedup = event === 'Revenge mode' ? 0.1 : 0;
  const duration =
    kind === 'serve'
      ? 1.16
      : Math.max(
          0.47,
          (1.02 -
            Math.min(rally, 14) * 0.017 -
            speedup -
            (fast ? 0.26 : 0) -
            (kind === 'super' ? 0.14 : 0)) *
            level.pace,
        );
  // Long rallies wear the CPU down. Its occasional misread is visible in
  // the racket movement, and a lucky contact is still a valid return.
  const misread =
    !game.local &&
    from === 0 &&
    rally >= 4 &&
    Math.random() < Math.min(0.42, (rally - 3) * level.delay * 0.066);
  const error = misread ? (target > 200 ? -79 : 79) : random(-level.error, level.error);
  game.shot = {
    from,
    start: game.shot?.target ?? players[from].x,
    target: clamp(target, 44, 356),
    duration,
    remaining: duration,
    kind,
    fast,
    timed: false,
    error,
  };
  players[from].swing = 0.23;
}

function attempt(side) {
  if (!game || modal.open || game.phase !== 'rally') return;
  const shot = game.shot;
  if (shot.from === side || shot.remaining > windowSeconds) return;
  if (Math.abs(game.players[side].x - shot.target) <= radius()) shot.timed = true;
}
function radius() {
  return game.event === 'Mega roach' ? reach + 28 : reach;
}
function contact() {
  const { players, shot, local, level } = game;
  const side = 1 - shot.from,
    p = players[side],
    cpu = side === 1 && !local;
  const offset = shot.target - p.x;
  if (Math.abs(offset) > radius()) {
    point(shot.from);
    return;
  }
  game.rally++;
  game.longest = Math.max(game.longest, game.rally);
  const perfect =
    shot.timed ||
    (cpu &&
      game.rally > 3 &&
      Math.abs(offset) < 19 &&
      Math.random() < { Easy: 0, Normal: 0.12, Hard: 0.36 }[game.mode]);
  let kind = 'return';
  if (perfect) {
    p.perfect++;
    kind = ++p.charge === 3 ? 'super' : 'smash';
    if (kind === 'super') p.charge = 0;
    game.frozen = 0.095;
    game.shake = reduced ? 0 : 0.21;
    tone(205, 38, 0.34, 'triangle', 0.32);
    tone(1400, 300, 0.23, 'square', 0.045);
  } else tone(580 + game.rally * 12, 160, 0.12, 'triangle', 0.17);
  impact(shot.target, lines[side], kind, side);

  // Preview each event for a whole flight before it affects the next two.
  if (game.rally % 4 === 3) game.warning = events[game.nextEvent];
  if (game.rally % 4 === 0) {
    game.event = game.warning;
    game.warning = null;
    game.nextEvent = (game.nextEvent + 1) % events.length;
    if (game.event === 'Panic mode') {
      for (let i = 0; i < 3; i++) tone(840 + i * 180, 1900, 0.19, 'sawtooth', 0.023, i * 0.105);
    } else tone(430, 1250, 0.29);
  }
  if (game.rally % 4 === 2) game.event = null;
  let aim;
  if (cpu) {
    const spread = level.spread * (game.rally < 4 ? 0.6 : 1);
    aim = 200 + random(-spread, spread);
    if (perfect) aim = players[0].x < 200 ? 330 : 70;
  } else {
    // Contact on the edge of the racket sends the shot across the court.
    aim = 200 + offset * 3.4 + (200 - shot.target) * 0.38;
    if (perfect) aim = offset > 5 ? 349 : offset < -5 ? 51 : players[1 - side].x <= 200 ? 349 : 51;
  }
  launch(side, aim, kind);
}

function point(side) {
  const { players, local, shot } = game;
  players[side].score++;
  game.phase = 'point';
  game.timer = 0.86;
  game.server = side;
  game.warning = game.event = null;
  game.notice = null;
  impact(shot.target, lines[1 - side], 'miss', 1 - side);
  best.rally = Math.max(best.rally, game.longest);
  best.perfect = Math.max(best.perfect, players[0].perfect, local ? players[1].perfect : 0);
  save('roach.rally', best.rally);
  save('roach.perfect', best.perfect);
  $('best').querySelector('b').textContent = best.rally;
  const happy = local || side === 0;
  tone(happy ? 440 : 300, happy ? 550 : 100, 0.22);
  tone(happy ? 660 : 160, happy ? 880 : 60, 0.28, 'sine', 0.1, 0.12);
}
function impact(x, y, kind, side) {
  const big = kind === 'super' || kind === 'smash';
  for (let i = 0; i < (big ? 24 : 9); i++) {
    const a = random(0, tau),
      v = random(80, big ? 425 : 210);
    game.effects.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      color: [gold, cream, coral][i % 3],
      life: random(0.2, 0.45),
    });
  }
  if (kind === 'miss') return;
  if (big || game.rally % 3 === 0) {
    const text = big
      ? kind === 'super'
        ? 'SUPER SMASH!'
        : 'SMASH!'
      : ['BOING!', 'YIKES!', 'BONK!'][(game.rally / 3) % 3];
    game.notice = { text, side, x: clamp(x, 123, 277), life: 0.45, big };
  }
}
function update(dt) {
  if (!game || modal.open) return;
  const { players, phase, shot, level, local } = game;
  game.shake = Math.max(0, game.shake - dt);
  if (game.frozen > 0) {
    game.frozen -= dt;
    dt *= 0.13;
  }
  if (game.notice) game.notice.life -= dt;
  game.effects = game.effects.filter((e) => {
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.vy += 390 * dt;
    e.life -= dt;
    return e.life > 0;
  });
  players.forEach((p, i) => {
    p.swing = Math.max(0, p.swing - dt);
    if (i === 1 && !local) return;
    const direction = Number(keys.has(i ? 'd' : 'arrowright')) - Number(keys.has(i ? 'a' : 'arrowleft'));
    p.x = clamp(p.x + direction * 680 * dt, 40, 360);
  });
  if (phase === 'rally') {
    shot.remaining -= dt;
    if (!local && shot.from === 0 && shot.duration - shot.remaining >= level.delay) {
      const distance = shot.target + shot.error - players[1].x;
      players[1].x = clamp(players[1].x + clamp(distance, -level.speed * dt, level.speed * dt), 40, 360);
    }
    if (shot.remaining <= 0) contact();
  } else if ((game.timer -= dt) <= 0) {
    if (phase === 'ready') serve();
    else if (players[game.server].score >= targetScore) finish();
    else ready(game.server);
  }
}

function panel(title, html, buttons) {
  clearInput();
  $('heading').textContent = title;
  $('details').innerHTML = html;
  $('actions').replaceChildren();
  buttons.forEach(([text, action], i) => {
    const button = document.createElement('button');
    button.textContent = text;
    if (i === 0) button.className = 'gold';
    button.onclick = action;
    $('actions').append(button);
  });
  if (!modal.open) modal.showModal();
  $('actions').firstChild.focus();
}
function home() {
  game = null;
  menu.hidden = false;
  $('help').hidden = $('best').hidden = false;
  $('pause').hidden = true;
  document.body.classList.remove('match');
  modal.close();
  resize();
}
function closePanel() {
  modal.close();
  if (game) document.activeElement.blur();
}
function finish() {
  const { players, server, mode, local, longest } = game;
  game.phase = 'over';
  const [p1, p2] = players;
  const perfect = local ? players[server].perfect : p1.perfect;
  const award =
    perfect >= 3
      ? 'Roach Destroyer'
      : perfect
        ? 'Perfect Timing'
        : longest >= 8
          ? 'Rally Royalty'
          : 'Butter Fingers';
  const title = local ? players[server].name + ' wins!' : server ? 'Roach wins!' : 'You win!';
  panel(
    title,
    `<p>${p1.name} &nbsp; ${p1.score} – ${p2.score} &nbsp; ${p2.name}</p>
    <p>Longest rally &nbsp; ${longest}<br>Perfect smashes &nbsp; ${local ? p1.perfect + ' – ' + p2.perfect : perfect}</p>
    <p><strong>${local ? players[server].name + ' · ' : ''}${award}</strong></p>`,
    [
      ['Rematch', () => start(mode)],
      ['Main menu', home],
    ],
  );
}
function pause() {
  if (!game || modal.open) return;
  panel(
    'Paused',
    `<p>${game.mode === 'Local' ? '2 Players' : game.mode} · First to 7</p>
    <p>Line up with the ring to return. Tap or release when it turns gold to smash!</p>`,
    [
      ['Resume', closePanel],
      ['Restart', () => start(game.mode)],
      ['Main menu', home],
    ],
  );
}
$('pause').onclick = pause;
$('play').onclick = () => {
  tone(350, 520, 0.12);
  panel(
    'Solo match',
    '<p>Slide to the ring for an automatic return. Tap or release on gold to smash!</p>',
    [...Object.keys(levels).map((name) => [name, () => start(name)]), ['Back', closePanel]],
  );
};
$('local').onclick = () =>
  panel(
    '2 Players',
    '<p>Each player slides on their half. Tap or release when the ring turns gold to smash.</p><p><strong>P1 · Bottom</strong><br>Arrow keys + Enter</p><p><strong>P2 · Top</strong><br>A / D + Space</p>',
    [
      ['Start match', () => start('Local')],
      ['Back', closePanel],
    ],
  );
$('best').querySelector('b').textContent = best.rally;
$('best').onclick = () =>
  panel(
    'Records',
    `<p>Longest rally &nbsp; <strong>${best.rally}</strong></p><p>Most perfect smashes by one player in a match &nbsp; <strong>${best.perfect}</strong></p>`,
    [['Back', closePanel]],
  );
$('help').onclick = () =>
  panel(
    'How to play',
    `<p><strong>First to 7 wins.</strong> Drag or move the mouse sideways to meet the landing ring. Line up for an automatic return.</p>
   <p>Hit with the edge of your racket to aim sideways. Tap, click, release or press Enter when the ring turns gold to smash.</p>
   <p><strong>Every third smash is a Super Smash!</strong> Watch for roach tricks every four returns. Follow the solid roach.</p>
   <p>Keyboard · Left / Right + Enter<br>Pause · Esc</p>`,
    [['Got it', closePanel]],
  );
modal.oncancel = (e) => {
  e.preventDefault();
  if (game?.phase === 'over') home();
  else closePanel();
};
function clearInput() {
  keys.clear();
  game?.players.forEach((p) => (p.pointer = null));
}
window.addEventListener('blur', () => {
  clearInput();
  pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
window.addEventListener('resize', resize);
function position(e) {
  return {
    x: clamp((e.clientX - court.x) / court.scale, 40, 360),
    y: (e.clientY - court.y) / court.scale,
  };
}
canvas.onpointerdown = (e) => {
  if (!game || modal.open || e.button !== 0) return;
  const { x, y } = position(e);
  const side = game.local && y < 382 ? 1 : 0;
  const p = game.players[side];
  if (p.pointer !== null) return;
  canvas.setPointerCapture(e.pointerId);
  p.pointer = e.pointerId;
  // A tap on the bottom prompt should never pull an aligned racket away.
  p.dragOffset = y >= 680 ? p.x - (e.clientX - court.x) / court.scale : 0;
  if (y < 680) p.x = x;
  attempt(side);
};
canvas.onpointermove = (e) => {
  if (!game || modal.open) return;
  const { x, y } = position(e);
  const owner = game.players.find((p) => p.pointer === e.pointerId);
  if (owner) {
    const raw = (e.clientX - court.x) / court.scale;
    owner.x = clamp(raw + owner.dragOffset, 40, 360);
    owner.dragOffset = owner.x - raw;
  } else if (e.pointerType === 'mouse' && !e.buttons) {
    const p = game.players[game.local && y < 382 ? 1 : 0];
    if (p.pointer === null) p.x = x;
  }
};
canvas.onpointerup = (e) => {
  if (!game) return;
  const side = game.players.findIndex((p) => p.pointer === e.pointerId);
  if (side < 0) return;
  game.players[side].pointer = null;
  attempt(side);
};
canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
  game?.players.forEach((p) => {
    if (p.pointer === e.pointerId) p.pointer = null;
  });
};
window.addEventListener('keydown', (e) => {
  if (!game || modal.open || e.repeat) return;
  if (e.target.tagName === 'BUTTON' && ['Enter', ' '].includes(e.key)) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') {
    e.preventDefault();
    pause();
    return;
  }
  if (!['a', 'd', 'arrowleft', 'arrowright', ' ', 'enter'].includes(k)) return;
  e.preventDefault();
  keys.add(k);
  if (k === 'enter' || k === ' ') attempt(k === ' ' && game.local ? 1 : 0);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

// Match rendering. Court coordinates stay fixed across input devices.
function scoreboard() {
  const { players, rally, event, warning } = game;
  const superReady = game.phase === 'rally' && players[1 - game.shot.from].charge === 2;
  rect(7, 6, 283, 46, 17, ink);
  players.forEach((p, i) => {
    const x = i ? 171 : 19,
      color = i ? '#ff9476' : gold;
    label(p.name.toUpperCase(), x + 21, 26, 17, color);
    label(p.score, x + 67, 30, 27, cream, 0, 'Titan');
    for (let j = 0; j < 3; j++) rect(x + 6 + 12 * j, 38, 9, 5, 2, j < p.charge ? color : '#645466');
  });
  label('TO 7', 141, 29, 13, cream);
  const msg = warning ? 'Next · ' + warning : event || (superReady ? 'Super ready!' : 'Rally  ' + rally);
  rect(97, 57, 206, 34, 16, warning || event || superReady ? gold : cream, ink, 3);
  label(msg.toUpperCase(), 200, 75, 18, ink);
}
function drawCourt(t) {
  rect(6, 106, 388, 565, 16, ink);
  rect(10, 110, 380, 553, 14, gradient(110, 553, '#126164', '#0e9780'), ink, 2);
  for (let y = 112; y < 639; y += 70) rect(12, y, 376, 35, 2, '#00192a13');
  rect(26, 124, 348, 520, 2, null, '#fffedd9f', 2);
  path('M26 251H374M26 516H374M200 124V644M46 124V644M354 124V644', null, '#fffedd70', 2);
  for (const y of lines) path('M27 ' + y + 'H373', null, '#fffedd6b', 2);
  // Mesh and net posts
  rect(10, 368, 380, 29, 3, '#131e35ab');
  for (let x = 15; x < 386; x += 10) rect(x, 369, 1, 26, 0, '#fffaff70');
  for (let y = 368; y <= 394; y += 8) rect(14, y, 374, 1, 0, '#fffaff70');
  rect(9, 364, 382, 7, 3, cream, ink, 2);
  for (const x of [10, 390]) rect(x - 6, 358, 12, 47, 4, coral, ink, 3);

  for (const [side, p] of game.players.entries()) {
    const x = p.x,
      y = lines[side],
      c = side ? '#ff7653' : gold;
    const swing = Math.sin((p.swing / 0.23) * Math.PI);
    const dir = side ? -1 : 1;
    oval(x, y + 8, 32, 12, '#11132155');
    rect(x - 4, y + dir * 25 - 2, 8, 20, 3, c);
    racket(x, y, 0.32, dir * (swing * 1.65 - 0.64) + (side ? Math.PI : 0), c);
    const r = radius();
    rect(
      Math.max(14, x - r),
      y + dir * 37,
      Math.min(386, x + r) - Math.max(14, x - r),
      6,
      3,
      c,
      ink,
      1.6,
    );
  }
  if (game.phase === 'ready') {
    roach(game.players[game.server].x, lines[game.server] - 14, 0.17, t, 0.18, 'smug');
  } else if (game.phase === 'rally') drawShot(t);
  for (const e of game.effects) {
    glint(e.x, e.y, Math.min(7, 35 * e.life), e.color, e.life * 8);
  }
  const n = game.notice;
  if (n && n.life > 0) {
    place(n.x, lines[n.side] + (n.side ? 1 : -1) * (65 + (0.45 - n.life) * 65), 1, -0.1);
    label(n.text, 0, 0, n.big ? 26 : 20, n.big ? gold : cream, 6, 'Titan');
    ctx.restore();
  }
  if (game.phase !== 'rally') {
    const p = game.players[game.server];
    const text =
      game.phase === 'ready' ? p.name + (p.name === 'You' ? ' serve' : ' serves') : p.name + ' +1!';
    rect(80, 349, 240, 66, 18, cream, ink, 5);
    label(text.toUpperCase(), 200, 384, 28, ink, 0, 'Titan');
  }
}
function drawShot(t) {
  const { shot, event, players, rally } = game;
  const { from, start, target, remaining, duration, fast, kind } = shot;
  const side = 1 - from,
    y = lines[side],
    u = clamp(1 - remaining / duration, 0, 1);
  const x = start + (target - start) * u,
    ground = lines[from] + (y - lines[from]) * u;
  const arc = Math.sin(u * Math.PI);
  const z = arc * (fast ? 36 : 78);
  const size = (event === 'Mega roach' ? 0.245 : 0.146) * (1 + arc * 0.35);
  const hot = remaining <= windowSeconds;
  const aligned = Math.abs(players[side].x - target) <= radius();
  const color = hot ? gold : aligned ? '#b8ffcc' : '#ffffff';
  const r = 27 + Math.min(0.65, remaining) * 38;
  oval(target, y, 27, 27, hot ? '#ffdd2277' : '#fff3', color, 2);
  oval(target, y, r, r, null, color, hot ? 5 : 3);
  if (hot && (game.local || !side)) {
    const hint = shot.timed ? 'YES!' : aligned ? 'TAP!' : 'MOVE!';
    label(hint, target + (target > 200 ? -80 : 80), y, 19, gold, 4, 'Titan');
  }
  oval(x, ground + 9, 18 - arc * 6, 7, '#17233870');
  if (fast) {
    for (let i = 12; i > 0; i--) {
      const v = Math.max(0, u - i * 0.012);
      oval(
        start + (target - start) * v,
        lines[from] + (y - lines[from]) * v - Math.sin(v * Math.PI) * 36,
        (14 - i) * (kind === 'super' ? 2.4 : 1.4),
        17 - i,
        i > 6 ? coral : gold,
      );
    }
  }
  const a = Math.sin(t * 10) * 0.18 + (target - start) * 0.002;
  if (event === 'Roach twins') {
    ctx.save();
    ctx.globalAlpha = 0.32;
    roach(x + (x < 200 ? 76 : -76) * arc, ground - z, size, t, -a, 'panic');
    ctx.restore();
  }
  const mood =
    event === 'Revenge mode'
      ? 'revenge'
      : fast || rally >= 8 || event === 'Panic mode'
        ? 'panic'
        : 'smug';
  roach(x, ground - z, size, t * (1 + 0.09 * rally), a, mood);
}
function drawMatch(t) {
  rect(0, 0, width, height, 0, '#13233950');
  place(court.x, court.y, court.scale);
  if (court.x < 60) {
    for (const x of [49, 351]) {
      roach(x, 88 - 3 * Math.sin(t * 6 + x), 0.116, t, 0.12, game.shake ? 'panic' : 'smug');
    }
  }
  // The peanut gallery sits on the kitchen ledges on wider screens.
  for (const y of [250, 492]) {
    for (const x of [-267, 409]) {
      rect(x, y + 19, 258, 17, 5, '#ae592e', ink, 3);
      rect(x + 1, y + 20, 256, 7, 3, '#ffc961');
    }
  }
  for (let i = -4; i <= 4; i++) {
    if (!i) continue;
    const x = i < 0 ? i * 66 + 28 : 372 + i * 66;
    for (const y of [250, 492]) {
      if (x * court.scale + court.x < -34 || x * court.scale + court.x > width + 34) continue;
      const size = 0.135 + 0.031 * Math.sin(24 * i + y);
      oval(x, y + 25, 31, 8, '#201b303d');
      roach(
        x,
        y + 18 - 124 * size - 4 * Math.sin(t * 6 + i),
        size,
        t + i,
        0.15 * Math.sign(i),
        game.shake ? 'panic' : i % 3 ? 'smug' : 'revenge',
      );
    }
  }
  ctx.save();
  ctx.translate(random(-18, 18) * game.shake, random(-14, 14) * game.shake);
  drawCourt(t);
  ctx.restore();
  scoreboard();
  const incoming = game.phase === 'rally' && game.shot.from === 1;
  const now =
    incoming &&
    game.shot.remaining <= windowSeconds &&
    Math.abs(game.shot.target - game.players[0].x) <= radius();
  rect(11, 684, 378, 86, 24, now ? gold : cream, ink, 4);
  label(
    now
      ? game.shot.timed
        ? 'PERFECT!'
        : 'TAP TO SMASH!'
      : game.local
        ? 'SLIDE ON YOUR SIDE'
        : 'SLIDE TO MOVE',
    200,
    712,
    22,
    ink,
    0,
    'Titan',
  );
  label('Auto-return  •  Tap or release on gold', 200, 742, 17, ink);
  ctx.restore();
}
let previous = 0;
function frame(ms) {
  const dt = Math.min(0.05, (ms - previous) / 1000);
  previous = ms;
  if (modal.open) return requestAnimationFrame(frame);
  time += dt;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
function render() {
  ctx.drawImage(background, 0, 0, width, height);
  if (game) drawMatch(time);
  else drawMenu(reduced ? 0 : time);
}
resize();
requestAnimationFrame(frame);
