// Run against the static site with Node and Playwright. The match clock is
// advanced explicitly to exercise short timing windows without wall-clock races.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function run(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame;
    // Stop only the game loop. Keep Playwright's own animation frames running.
    window.requestAnimationFrame = (cb) => (cb.name === 'frame' ? 0 : raf.call(window, cb));
  });
  const origin = process.env.GAME_URL || 'http://127.0.0.1:3000/';
  const button = (name) => page.getByRole('button', { name, exact: true });
  await page.goto(origin);
  await button('Toggle sound').tap();
  await button('Play now').tap();
  await button('Easy').tap();
  assert.equal(await page.evaluate(() => game.mode), 'Easy');
  await page.evaluate(() => {
    for (let i = 0; i < 80; i++) update(0.05);
    frame(1);
  });
  assert.ok(await page.evaluate(() => game.rally >= 2));
  await button('Pause').tap();
  const before = await page.evaluate(() => game.shot.remaining);
  await page.evaluate(() => update(0.05));
  assert.equal(await page.evaluate(() => game.shot.remaining), before);
  await button('Resume').tap();
  await page.keyboard.press('Escape');
  await button('Main menu').tap();

  await button('2 Players').tap();
  await button('Start match').tap();
  const session = await page.context().newCDPSession(page);
  const touch = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', [
    { x: 75, y: 600, id: 1 },
    { x: 310, y: 210, id: 2 },
  ]);
  await touch('touchMove', [
    { x: 106, y: 550, id: 1 },
    { x: 285, y: 345, id: 2 },
  ]);
  const positions = await page.evaluate(() => game.players.map((p) => Math.round(p.x)));
  assert.deepEqual(positions, [109, 292]);
  await touch('touchEnd', []);
  assert.ok(await page.evaluate(() => game.players.every((p) => p.pointer === null)));

  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('a');
  await page.evaluate(() => update(0.05));
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('a');
  assert.ok(await page.evaluate(() => game.players[0].x > 135 && game.players[1].x < 265));
  await page.evaluate(() => {
    serve();
    game.players[1].x = game.shot.target;
  });
  await page.keyboard.press('Space');
  assert.equal(await page.evaluate(() => game.shot.timed), false);
  await page.evaluate(() => (game.shot.remaining = 0.1));
  await page.keyboard.press('Space');
  await page.evaluate(() => update(0.11));
  assert.equal(await page.evaluate(() => game.shot.kind), 'smash');

  const result = await page.evaluate(() => {
    const seen = new Set(),
      shots = new Set();
    for (let i = 0; i < 19; i++) {
      const incoming = game.shot,
        side = 1 - incoming.from;
      game.players[side].x = incoming.target;
      if (incoming.duration < 0.47) throw Error('Flight too short');
      incoming.remaining = 0.1;
      attempt(side);
      while (game.shot === incoming && game.phase === 'rally') update(0.02);
      if (game.phase !== 'rally') throw Error('Unreturnable shot');
      if (game.event) seen.add(game.event);
      shots.add(game.shot.kind);
      frame(10 + i);
    }
    return [seen.size, shots.has('super'), game.longest];
  });
  assert.deepEqual(result, [4, true, 20]);

  // P2 misses seven times. A point can only be booked once.
  await page.evaluate(() => {
    for (let i = 0; i < 7; i++) {
      if (game.phase === 'ready') serve();
      game.players[1].x = game.shot.target < 200 ? 360 : 40;
      while (game.phase === 'rally') update(0.05);
      while (game.phase === 'point') update(0.05);
    }
  });
  assert.equal(await page.locator('#heading').innerText(), 'P1 WINS!');
  await button('Rematch').tap();
  assert.deepEqual(await page.evaluate(() => game.players.map((p) => p.score)), [0, 0]);
  await page.goto(new URL('project/', origin).href);
  assert.equal(await page.evaluate(() => best.rally), 20);
  assert.equal(await page.evaluate(() => sound), false);
  for (const mode of ['Normal', 'Hard']) {
    await button('Play now').click();
    await button(mode).click();
    assert.equal(await page.evaluate(() => game.mode), mode);
    await page.evaluate(() => {
      frame(50);
      pause();
    });
    await button('Main menu').click();
  }
  assert.deepEqual(errors, []);
  console.log('Game checks passed');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    await run(browser);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
