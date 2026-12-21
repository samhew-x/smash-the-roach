# Smash the Roach

Arcade badminton on a kitchen counter. Keep a very unhappy cockroach in the air, aim past your opponent and win seven points.

Open [index.html](index.html) in a modern browser or serve this directory with `python -m http.server 3000`. The game needs no build, account or network connection.

## Playing

Choose **Play now** for Easy, Normal or Hard, or **2 Players** to share a device.

| Player | Touch and mouse | Keyboard |
| --- | --- | --- |
| Bottom | Slide on the bottom half, tap or release to smash | Left / Right and Enter |
| Top in 2 Players | Slide on the top half, tap or release to smash | A / D and Space |

- Move the colored bar under the landing ring. The racket returns any shot in reach. Use the left or right edge of the racket to aim.
- Tap or release when the shrinking ring turns gold. A perfect hit sends a fast shot toward the corner. Every third perfect hit fires a Super Smash.
- Watch the event warning. Panic Mode gives the roach flapping wings and a scream. Mega Roach widens your reach. Follow the solid roach during Roach Twins. A helmet means Revenge Mode and faster shots.
- A miss gives your opponent a point and the next serve. The first to seven wins. Use the pause button or Esc to pause.
- The trophy shows the longest rally and the most perfect smashes by a player in one match. Records and sound preferences stay in this browser.

## Hosting and testing

Publish the repository root on GitHub Pages. Keep `index.html`, `style.css`, `art.js`, `game.js` and `fonts/` together when copying the game. The alternate entry point at `project/index.html` loads the same assets from its parent. The original swipe guides, deployment notes and Android release describe the earlier version.

With the local server running, Node.js and Playwright installed, run `node tests/game.cjs`. The checks use Chromium. Set `CHROMIUM_PATH` to use a system Chromium installation or `GAME_URL` to test a different server.

## Credits

The game uses original Canvas illustrations and synthesized sound. Lilita One and Titan One are bundled under the SIL Open Font License. See [Lilita One](fonts/lilita-one-LICENSE.txt) and [Titan One](fonts/titan-one-LICENSE.txt).
