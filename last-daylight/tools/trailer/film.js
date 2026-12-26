// Renders the trailer from the game, one picture at a time.
//
//   node film.js <width> <folder> <shot[:from-to]> ...     for example: node film.js 3840 frames town walk moss:0-50
//
// Every picture is a JPEG named by its place in the film (120 per second), so shots can be rendered side by side and a
// stopped render goes on where it was. EVERY=10 renders only every tenth picture, for a quick look.
// The trailer was made with the graphics of version 2.9. From 3.0 on the game has its own glow and edge light (gfx.js), so
// film from a checkout of 2.9 to get the same look.
// Needs playwright and three.full.js, the complete three.js r188 as one classic script:
//   echo "export * from 'three'" > e.js && npx esbuild e.js --bundle --minify --format=iife --global-name=THREE --outfile=three.full.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const web = path.join(__dirname, '../../web/'), read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const [width, dir, ...shots] = process.argv.slice(2), W = +width, H = W * 9 / 16, every = +(process.env.EVERY || 1);

(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 900)); });
  await page.addInitScript(() => {
    window.STOP = true; // the game does not run by itself
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, o) { return get.call(this, type, type[0] === 'w' ? { ...o, preserveDrawingBuffer: true, antialias: false } : o); };
  });
  const js = body => ({ contentType: 'text/javascript', body });
  await page.route('**/three.min.js', r => r.fulfill(js(read('three.full.js'))));
  await page.route('**/util.js', r => r.fulfill(js(fs.readFileSync(web + 'util.js', 'utf8') + '\n' + read('look.js'))));
  await page.goto('file://' + web + 'index.html');
  await page.waitForTimeout(1200);
  await page.evaluate(require('./save.js'));
  await page.evaluate(async ([W, H]) => { await document.fonts.load('80px Germania'); await document.fonts.ready; Look.init(W, H, 0); G.cam.aspect = 16 / 9; G.fit = () => {}; }, [W, H]);
  await page.evaluate(read('shots.js'));
  for (const shot of shots) {
    const [id, range] = shot.split(':'), [n, at] = await page.evaluate(id => { Film.open(id); return [Film.s.n, TL.find(x => x[0] === id)[1]]; }, id);
    const [from, to] = range ? range.split('-').map(Number) : [0, n];
    for (let i = 0; i < to; i++) {
      const file = path.join(dir, String(at + i).padStart(4, '0') + '.jpg'), want = i >= from && (i - from) % every === 0 && !fs.existsSync(file);
      const url = await page.evaluate(([f, want]) => { Film.step(); if (!want) return; Film.frame(f); return G.r.domElement.toDataURL('image/jpeg', 0.94); }, [at + i, want]);
      if (url) { fs.writeFileSync(file + '.part', Buffer.from(url.split(',')[1], 'base64')); fs.renameSync(file + '.part', file); }
    }
    console.log(id, 'done');
  }
  await browser.close();
})();
