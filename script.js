const pages = {
  home: document.querySelector('#home'),
  official: document.querySelector('#official'),
  winter: document.querySelector('#winter'),
  live: document.querySelector('#live'),
  stage: document.querySelector('#stage'),
  variety: document.querySelector('#variety'),
  fans: document.querySelector('#fans'),
  fansList: document.querySelector('#fans-list'),
  ig: document.querySelector('#ig'),
  fanWorks: document.querySelector('#fan-works')
};
// The list pages and the mirror each one belongs to (scene index on the WINTER page).
const listPages = { ig: 0, stage: 1, variety: 2, live: 3 };
let currentPage = null;
const officialNoise = document.querySelector('.official-noise');
const winterStage = document.querySelector('#winter-stage');
const pending = document.querySelector('#pending-note');
const pendingMessage = document.querySelector('#pending-message');

/* ---------- Pages (hash routes) ---------- */
function showPage(name) {
  if (name === 'fans-list') name = 'fansList';
  // Fan Archive levels: #fans/<group> keeps the orbit page, #fans/<group>/<orb> opens that orb's works.
  const fanPath = name.startsWith('fans/') ? name.split('/').slice(1) : [];
  if (fanPath.length) name = fanPath.length > 1 ? 'fanWorks' : 'fans';
  if (!pages[name]) name = 'home';
  const previous = currentPage;
  currentPage = name;
  Object.entries(pages).forEach(([key, page]) => { page.hidden = key !== name; });
  pending.hidden = true;

  setSnow(name === 'home');

  if (name === 'official') officialNoise.play().catch(() => {});
  else officialNoise.pause();

  if (name === 'live') buildLiveArchive();
  if (name === 'stage') buildStageArchive();
  if (name === 'variety') buildVarietyArchive();
  if (name === 'fansList') buildFanArchive();
  if (name === 'ig') buildIgArchive();
  if (name === 'fans') fanOrbit.show(fanPath[0]);
  if (name === 'fanWorks') buildFanWorks(fanPath[0], fanPath[1]);
  fanOrbit.set(name === 'fans');
  Object.keys(listPages).forEach(key => {
    if (key !== name) pages[key].querySelectorAll('video').forEach(video => video.pause());
  });
  liveSnow.set(name === 'live');
  stageSnow.set(name === 'stage');
  varietySnow.set(name === 'variety');
  fansSnow.set(name === 'fans');
  fansListSnow.set(name === 'fansList');
  fanWorksSnow.set(name === 'fanWorks');
  igSnow.set(name === 'ig');

  if (name === 'winter') {
    // Coming back from a list puts you in front of its mirror again.
    startWinter(listPages[previous] ?? 0);
    winterSnow.set(true);
    winterStage.focus({ preventScroll: true });
  } else {
    stopWinter();
    winterSnow.set(false);
  }
}

function showPending(message) {
  pendingMessage.textContent = message;
  pending.hidden = false;
}

window.addEventListener('hashchange', () => showPage(location.hash.slice(1)));

document.querySelector('.pending-close').addEventListener('click', () => { pending.hidden = true; });
pending.addEventListener('click', event => { if (event.target === pending) pending.hidden = true; });
document.addEventListener('keydown', event => { if (event.key === 'Escape') pending.hidden = true; });

/* ---------- WINTER: one long picture made of the four Framer scenes ----------
   Scenes A–D are used exactly as designed (background, main mirror, entrance mirror, text).
   Each next scene is shrunk so that its main mirror lies exactly on the previous scene's
   entrance mirror, which chains the four pictures into one long, receding picture.
   The camera then glides along it: at whole stops (0–3) one scene fills the screen 1:1.
   Positions are pixels of the 1920×1080 artboard; boxes are the cropped layer bounds. */
const scenes = [
  {
    name: 'A', bg: 'assets/winter-a-bg.webp',
    main: { src: 'assets/winter-a-main.webp', box: [259, 151, 771, 887], frame: [259, 157, 768, 885], label: 'INSTAGRAM：imwinter 的 ins 分类', link: '#ig',
      // imwinter's newest post fills the glass; `glass` is the opening of the frame in the frame image's pixels.
      glass: { mask: 'assets/winter-a-glass-mask.png', box: [57, 177, 453, 629], ig: true } },
    entrance: { src: 'assets/winter-a-entrance.webp', box: [1305, 203, 1651, 673], frame: [1307, 217, 1649, 657], opacity: 0.69,
      glass: { mask: 'assets/winter-a-entrance-glass-mask.png', box: [52, 67, 294, 377] } },
    texts: [{ text: 'imwinter', color: 'rgba(172, 156, 216, .9)' }]
  },
  {
    name: 'B', bg: 'assets/winter-b-bg.webp',
    main: { src: 'assets/winter-b-main.webp', box: [226, 159, 799, 937], frame: [227, 177, 797, 930], label: 'STAGE SPOTLIGHT：出道以来的直拍', link: '#stage',
      // Fancams played one after another, in order, on a loop.
      glass: { mask: 'assets/winter-b-glass-mask.png', box: [87, 112, 487, 624], videos: [1, 2, 3, 4].map(n => `assets/winter-fancam-${n}.mp4`) } },
    entrance: { src: 'assets/winter-b-entrance.webp', box: [1306, 201, 1862, 635], frame: [1308, 208, 1641, 633], opacity: 1,
      glass: { mask: 'assets/winter-b-entrance-glass-mask.png', box: [92, 126, 248, 351] } },
    texts: [{ text: 'STAGE SPOTLIGHT', color: 'rgba(162, 185, 245, .87)' }]
  },
  {
    name: 'C', bg: 'assets/winter-c-bg.webp',
    main: { src: 'assets/winter-c-main.webp', box: [203, 107, 1195, 879], frame: [206, 109, 804, 878], label: 'ON SCREEN：综艺汇总', link: '#variety',
      glass: { mask: 'assets/winter-c-glass-mask.png', box: [167, 224, 444, 627], videos: [1, 2, 3, 4, 5].map(n => `assets/winter-variety-${n}.mp4`) } },
    entrance: { src: 'assets/winter-c-entrance.webp', box: [1327, 174, 1627, 669], frame: [1333, 178, 1622, 662], opacity: 1,
      glass: { mask: 'assets/winter-c-entrance-glass-mask.png', box: [55, 127, 248, 415] } },
    texts: [{ text: 'ON SCREEN', color: 'rgba(172, 158, 204, .88)' }]
  },
  {
    name: 'D', bg: 'assets/winter-d-bg.webp',
    main: { src: 'assets/winter-d-main.webp', box: [674, 115, 1219, 1015], frame: [677, 116, 1216, 1008], label: 'LIVE ARCHIVE：直播存档', link: '#live',
      glass: { mask: 'assets/winter-d-glass-mask.png', box: [101, 231, 451, 755], videos: [1, 2, 3, 4, 5, 6].map(n => `assets/winter-live-${n}.mp4`) } },
    texts: [{ text: 'LIVE ARCHIVE', color: 'rgba(176, 156, 222, .88)' }]
  }
];

const centre = ([x1, y1, x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2];

/* Where each scene sits in the long picture: world = origin + scale × scene pixel. */
scenes.forEach((scene, index) => {
  if (index === 0) { scene.origin = [0, 0]; scene.scale = 1; return; }
  const previous = scenes[index - 1];
  const hole = previous.entrance.frame;
  const mirror = scene.main.frame;
  const fit = ((hole[2] - hole[0]) / (mirror[2] - mirror[0]) + (hole[3] - hole[1]) / (mirror[3] - mirror[1])) / 2;
  const [hx, hy] = centre(hole);
  const [mx, my] = centre(mirror);
  const local = [hx - fit * mx, hy - fit * my];          // in the previous scene's pixels
  scene.scale = previous.scale * fit;
  scene.origin = [previous.origin[0] + previous.scale * local[0], previous.origin[1] + previous.scale * local[1]];
});

const winterScreens = [];   // every mirror video on the WINTER page, so leaving the page can pause them all
const longPicture = document.createElement('div');
longPicture.className = 'long-picture';
winterStage.insertBefore(longPicture, winterStage.querySelector('.back-button'));

function layer(className, src, box, extra = '') {
  const element = document.createElement(src ? 'img' : 'div');
  element.className = className;
  if (src) { element.src = src; element.alt = ''; element.decoding = 'async'; }
  if (box) Object.assign(element.style, { left: u(box[0]), top: u(box[1]), width: u(box[2] - box[0]), height: u(box[3] - box[1]) });
  if (extra) element.setAttribute('style', element.getAttribute('style') + extra);
  return element;
}
const u = value => `calc(var(--u) * ${value})`;

scenes.forEach((scene, index) => {
  const element = document.createElement('div');
  element.className = 'scene';
  element.dataset.scene = scene.name;
  const bg = layer('scene-bg', scene.bg);
  // Every scene after the first melts into the one before it at its edges.
  if (index > 0) bg.classList.add('is-feathered');
  // The camera pans right past the picture's edge, so a mirrored copy continues it seamlessly.
  const extension = layer('scene-bg is-extension', scene.bg);
  // Once you arrive, an unfeathered copy covers the seam so the scene looks exactly as designed.
  const solid = index > 0 ? layer('scene-bg', scene.bg) : null;
  // The background (with its vine frames) sways as one piece.
  const backdrop = document.createElement('div');
  backdrop.className = 'scene-backdrop';
  backdrop.append(extension, bg);
  if (solid) backdrop.append(solid);
  element.append(backdrop);
  scene.backdropNode = backdrop;
  scene.extensionNode = extension;
  scene.solidNode = solid;

  const main = document.createElement('button');
  main.type = 'button';
  main.className = 'scene-mirror is-main';
  main.setAttribute('aria-label', scene.main.label);
  Object.assign(main.style, { left: u(scene.main.box[0]), top: u(scene.main.box[1]), width: u(scene.main.box[2] - scene.main.box[0]), height: u(scene.main.box[3] - scene.main.box[1]) });
  if (scene.main.glass) {
    const { mask, box, ig, videos } = scene.main.glass;
    const [w, h] = [scene.main.box[2] - scene.main.box[0], scene.main.box[3] - scene.main.box[1]];
    const glass = document.createElement('div');
    glass.className = 'mirror-glass';
    glass.style.setProperty('--mask', `url('${mask}')`);
    const place = element => Object.assign(element.style, {
      left: `${box[0] / w * 100}%`, top: `${box[1] / h * 100}%`,
      width: `${(box[2] - box[0]) / w * 100}%`, height: `${(box[3] - box[1]) / h * 100}%`
    });
    if (videos) {
      // One video plays the clips in turn. Each frame is also copied onto a canvas in the
      // previous scene's distant entrance mirror, so that mirror is never empty.
      // While the next clip loads, the finished clip's last frame stays on a still canvas behind
      // the video, so the mirror never shows the background between clips.
      const video = document.createElement('video');
      Object.assign(video, { muted: true, playsInline: true, preload: 'auto', src: videos[0] });
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      place(video);
      const still = document.createElement('canvas');
      place(still);
      still.style.visibility = 'hidden';
      let clip = 0;
      video.addEventListener('ended', () => {
        if (video.videoWidth) {
          still.width = video.videoWidth;
          still.height = video.videoHeight;
          still.getContext('2d').drawImage(video, 0, 0);
          still.style.visibility = 'visible';
        }
        clip = (clip + 1) % videos.length;
        video.src = videos[clip];
        video.play().catch(() => {});
      });
      video.addEventListener('playing', () => {
        const hide = () => { still.style.visibility = 'hidden'; };
        if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(hide); else hide();
      });
      const screen = { video };
      const sharp = document.createElement('div');
      sharp.className = 'glass-set is-sharp';
      sharp.append(still, video);
      glass.append(sharp);
      winterScreens.push(screen);
      scene.screen = screen;
    } else if (ig) {
      const sharp = document.createElement('div');
      sharp.className = 'glass-set is-sharp';
      const show = el('div', 'ig-show');
      place(show);
      sharp.append(show);
      glass.append(sharp);
      igLatest(show);
    }
    main.append(glass);
    scene.glassNode = glass;
  }
  main.append(layer('', scene.main.src));
  // The main mirror and its title open the same thing.
  const openMirror = () => {
    if (Math.abs(travel - index) >= 0.3) walkTo(index);
    else if (scene.main.link?.startsWith('#')) location.hash = scene.main.link;
    else if (scene.main.link) window.open(scene.main.link, '_blank', 'noopener');
    else showPending('这面镜子里的内容，等你整理好后再放进来。');
  };
  main.addEventListener('click', openMirror);
  element.append(main);

  if (scene.entrance) {
    const entrance = document.createElement('button');
    entrance.type = 'button';
    entrance.className = 'scene-mirror is-entrance';
    entrance.setAttribute('aria-label', '走向下一面镜子');
    Object.assign(entrance.style, { left: u(scene.entrance.box[0]), top: u(scene.entrance.box[1]), width: u(scene.entrance.box[2] - scene.entrance.box[0]), height: u(scene.entrance.box[3] - scene.entrance.box[1]) });
    entrance.append(layer('', scene.entrance.src));
    entrance.addEventListener('click', () => walkTo(index + 1));
    element.append(entrance);
    scene.entranceNode = entrance;
  }
  scene.textNodes = scene.texts.map(text => {
    const title = document.createElement('button');
    title.type = 'button';
    title.className = 'scene-text';
    title.textContent = text.text;
    title.setAttribute('aria-label', scene.main.label);
    // Every title sits centred just below its mirror frame.
    const [x1, , x2, y2] = scene.main.frame;
    Object.assign(title.style, { left: u((x1 + x2) / 2), top: u(y2 + 26), color: text.color });
    title.addEventListener('click', openMirror);
    element.append(title);
    return title;
  });
  scene.node = element;
  scene.bgNode = bg;
  scene.mainNode = main;
  longPicture.append(element);
});

// A distant entrance mirror shows what plays in the mirror it leads to: a small, already blurred copy of
// those clips (assets/winter-far-*.mp4). Copying the big video into a canvas every frame made the page stutter.
scenes.forEach((scene, index) => {
  const next = scenes[index + 1];
  if (!scene.entrance || !scene.entrance.glass || !next || !next.screen) return;
  const { mask, box } = scene.entrance.glass;
  const [w, h] = [scene.entrance.box[2] - scene.entrance.box[0], scene.entrance.box[3] - scene.entrance.box[1]];
  const glass = document.createElement('div');
  glass.className = 'mirror-glass';
  glass.style.setProperty('--mask', `url('${mask}')`);
  const set = document.createElement('div');
  set.className = 'glass-set';
  const kind = next.main.glass.videos[0].match(/winter-(\w+)-\d/)[1];
  const far = document.createElement('video');
  Object.assign(far, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `assets/winter-far-${kind}.mp4` });
  far.setAttribute('muted', '');
  far.setAttribute('playsinline', '');
  Object.assign(far.style, {
    left: `${box[0] / w * 100}%`, top: `${box[1] / h * 100}%`,
    width: `${(box[2] - box[0]) / w * 100}%`, height: `${(box[3] - box[1]) / h * 100}%`
  });
  set.append(far);
  glass.append(set);
  scene.entranceNode.prepend(glass);
  scene.far = { video: far };
  winterScreens.push(scene.far);
});

/* Camera: `travel` 0 shows scene A as designed, 1 scene B, and so on. Between two stops it
   zooms about the one point that both framings share, so the motion is a single glide. */
let travel = 0;
let target = 0;
let held = 0;
let lastInput = 0;
let winterFrame = 0;
let winterLast = 0;

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function camera(position) {
  const k = Math.min(scenes.length - 2, Math.floor(position));
  const f = position - k;
  const A = scenes[k];
  const B = scenes[k + 1];
  const ratio = B.scale / A.scale;
  const fixed = [0, 1].map(i => (B.origin[i] * A.scale - A.origin[i] * B.scale) / (A.scale - B.scale));
  const scale = A.scale * Math.pow(ratio, f);
  const origin = [0, 1].map(i => fixed[i] - scale * (fixed[i] - A.origin[i]) / A.scale);
  return { scale, origin, k, f };
}

function renderWinter(time) {
  const dt = Math.min(0.05, (time - (winterLast || time)) / 1000);
  winterLast = time;
  const last = scenes.length - 1;
  if (held) { target = Math.max(0, Math.min(last, target + held * dt * 0.7)); lastInput = time; }
  else if (time - lastInput > 600) target = Math.round(target);
  travel += (target - travel) * Math.min(1, dt * 3.6);
  if (Math.abs(target - travel) < 0.0004) travel = target;

  const view = camera(travel);
  scenes.forEach((scene, index) => {
    const zoom = scene.scale / view.scale;
    const x = (scene.origin[0] - view.origin[0]) / view.scale;
    const y = (scene.origin[1] - view.origin[1]) / view.scale;
    // How far this scene is from the one you are standing in (0 = this one).
    const d = index - travel;
    // Once you stand in the next scene, its unfeathered background covers this one completely,
    // so it is not drawn at all (it is hugely magnified by then, which was the most expensive thing to draw).
    const visible = d > -0.9995 && d < 1.05;
    scene.node.style.visibility = visible ? 'visible' : 'hidden';
    // Only play videos you can see: the main mirror while it is shown (it is invisible while still far
    // away or once walked past), the small distant one while this scene is on screen and not itself far away.
    [[scene.screen, d > -0.9 && d < 0.85], [scene.far, visible && d < 0.5]].forEach(([screen, shown]) => {
      if (!screen) return;
      const { video } = screen;
      if (shown && video.paused && winterFrame) video.play().catch(() => {});
      else if (!shown && !video.paused) video.pause();
    });
    if (!visible) return;
    scene.node.style.transform = `translate3d(${u(x)}, ${u(y)}, 0) scale(${zoom})`;

    // Gentle motion, given in screen pixels and converted to this scene's own pixels.
    if (!calmMotion.matches) {
      const seconds = time / 1000;
      const lag = (travel - target) * 14;                 // the backdrop trails a little while you walk
      const swayX = Math.sin(seconds * 0.55 + index) * 5 + lag;
      const swayY = Math.cos(seconds * 0.42 + index * 1.7) * 3.5;
      scene.backdropNode.style.translate = `${u(swayX / zoom)} ${u(swayY / zoom)}`;
      scene.backdropNode.style.rotate = `${Math.sin(seconds * 0.35 + index) * 0.18}deg`;
      // Mirror n floats on the same beat whether it is this scene's main mirror or the previous
      // scene's entrance mirror, so the hand-over between them stays seamless.
      const float = mirror => Math.sin(seconds * 1.1 + mirror * 1.9) * 7;
      scene.mainNode.style.translate = `0 ${u(float(index) / zoom)}`;
      if (scene.entranceNode) scene.entranceNode.style.translate = `0 ${u(float(index + 1) / zoom)}`;
    }

    // Coming closer (d from 1 to 0): its background fades in over the previous one and its
    // main mirror takes over from the previous scene's entrance mirror at the same spot.
    const arriving = d > 0 ? 1 - d : 1;
    scene.bgNode.style.opacity = index === 0 ? 1 : smooth(0, 0.75, arriving).toFixed(3);
    scene.extensionNode.style.opacity = scene.bgNode.style.opacity;
    if (scene.solidNode) scene.solidNode.style.opacity = smooth(0.94, 1, arriving).toFixed(3);
    const mainIn = index === 0 ? 1 : smooth(0.15, 0.85, arriving);
    const mainOut = d < 0 ? 1 - smooth(0.35, 0.9, -d) : 1;
    scene.mainNode.style.opacity = (mainIn * mainOut).toFixed(3);
    // Like a camera focusing: a mirror is soft while it is still far away and sharp once you stand before it.
    if (scene.glassNode) {
      // Set only when it changes (a new value restyles the whole mirror), and no filter at all once sharp.
      const defocus = (9 * (1 - smooth(0.35, 1, arriving))).toFixed(2);
      if (defocus !== scene.defocus) {
        scene.defocus = defocus;
        scene.glassNode.style.setProperty('--defocus', defocus);
        scene.glassNode.classList.toggle('is-focused', defocus === '0.00');
      }
    }
    scene.textNodes.forEach(node => {
      const shown = smooth(0.6, 1, arriving) * (d < 0 ? 1 - smooth(0, 0.4, -d) : 1);
      node.style.opacity = shown.toFixed(3);
      node.style.pointerEvents = shown > 0.5 ? 'auto' : 'none';   // faded-out titles can't catch clicks
    });
    if (scene.entranceNode) {
      // Your next mirror: shown while you stand here, handed over to the next scene's main mirror as you walk on.
      const handOver = d < 0 ? 1 - smooth(0.15, 0.85, -d) : 1;
      scene.entranceNode.style.opacity = (scene.entrance.opacity * smooth(0.5, 1, arriving) * handOver).toFixed(3);
    }
    scene.node.style.zIndex = String(index + 1);
  });
  winterFrame = requestAnimationFrame(renderWinter);
}

function walkTo(index) {
  target = Math.max(0, Math.min(scenes.length - 1, index));
  lastInput = performance.now();
}
function startWinter(at = 0) {
  cancelAnimationFrame(winterFrame);
  travel = target = at;
  held = 0;
  winterLast = 0;
  winterFrame = requestAnimationFrame(renderWinter);
}
function stopWinter() { cancelAnimationFrame(winterFrame); winterFrame = 0; held = 0; winterScreens.forEach(screen => screen.video.pause()); }

const forwardKeys = ['ArrowRight', 'ArrowUp', 'd', 'D', 'w', 'W'];
const backKeys = ['ArrowLeft', 'ArrowDown', 'a', 'A', 's', 'S'];
document.addEventListener('keydown', event => {
  if (pages.winter.hidden || !pending.hidden) return;
  if (forwardKeys.includes(event.key)) { held = 1; event.preventDefault(); }
  else if (backKeys.includes(event.key)) { held = -1; event.preventDefault(); }
});
document.addEventListener('keyup', event => {
  if ((forwardKeys.includes(event.key) && held === 1) || (backKeys.includes(event.key) && held === -1)) {
    held = 0;
    lastInput = performance.now();
  }
});
window.addEventListener('blur', () => { held = 0; });
winterStage.addEventListener('wheel', event => {
  event.preventDefault();
  const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
  target = Math.max(0, Math.min(scenes.length - 1, target + delta * 0.002));
  lastInput = performance.now();
}, { passive: false });
let touchX = null;
winterStage.addEventListener('touchstart', event => { touchX = event.touches[0].clientX; }, { passive: true });
winterStage.addEventListener('touchmove', event => {
  if (touchX === null) return;
  const x = event.touches[0].clientX;
  target = Math.max(0, Math.min(scenes.length - 1, target + (touchX - x) * 0.005));
  touchX = x;
  lastInput = performance.now();
}, { passive: true });
winterStage.addEventListener('touchend', () => { touchX = null; });

/* ---------- Snowfall (homepage and WINTER) ----------
   Soft flakes drift down, near ones larger; a few twinkle. On WINTER, glints also flash
   now and then around the mirror frames in view. */
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');

function createSnowfall(canvas, { density = 150, edge = null, glintSpots = null } = {}) {
  const context = canvas.getContext('2d');
  let flakes = [];
  let glints = [];
  let frame = 0;
  let last = 0;
  let nextGlint = 0;
  let size = { width: 0, height: 0 };

  function makeFlake(anywhere) {
    const { width, height } = size;
    const depth = Math.random();                       // 0 = far and small, 1 = near and large
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -10 - Math.random() * height * 0.2,
      r: (1.1 + depth * depth * 4.2) * (width / 1920) * 1.8,
      speed: (18 + depth * 52) * (height / 1080),     // pixels per second
      sway: 8 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      spin: 0.4 + Math.random() * 0.9,
      alpha: 0.55 + depth * 0.45,
      sparkle: Math.random() < 0.12
    };
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = canvas.getBoundingClientRect();
    if (!width) return;
    size = { width, height };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.round((calmMotion.matches ? density / 3 : density) * Math.min(1, width / 1200 + 0.35));
    flakes = Array.from({ length: count }, () => makeFlake(true));
  }

  function star(x, y, arm, alpha, width) {
    context.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(x - arm, y); context.lineTo(x + arm, y);
    context.moveTo(x, y - arm); context.lineTo(x, y + arm);
    context.stroke();
  }

  function draw(time) {
    const { width, height } = size;
    const dt = Math.min(0.05, (time - (last || time)) / 1000);
    last = time;
    const slow = calmMotion.matches ? 0.35 : 1;
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      flake.y += flake.speed * dt * slow;
      flake.phase += flake.spin * dt * slow;
      const x = flake.x + Math.sin(flake.phase) * flake.sway * (width / 1920);
      if (flake.y - flake.r > height) Object.assign(flake, makeFlake(false));
      const glow = context.createRadialGradient(x, flake.y, 0, x, flake.y, flake.r * 2.4);
      glow.addColorStop(0, `rgba(255, 255, 255, ${flake.alpha})`);
      glow.addColorStop(0.45, `rgba(255, 246, 252, ${flake.alpha * 0.55})`);
      glow.addColorStop(1, 'rgba(255, 240, 250, 0)');
      context.fillStyle = glow;
      context.beginPath();
      context.arc(x, flake.y, flake.r * 2.4, 0, Math.PI * 2);
      context.fill();
      if (edge) {
        // On a pale background a faint lilac rim keeps the flake visible.
        context.strokeStyle = `rgba(${edge}, ${flake.alpha * 0.35})`;
        context.lineWidth = Math.max(0.5, flake.r * 0.25);
        context.beginPath();
        context.arc(x, flake.y, flake.r * 1.15, 0, Math.PI * 2);
        context.stroke();
      }
      if (flake.sparkle) {
        const twinkle = 0.5 + 0.5 * Math.sin(time / 260 + flake.phase * 3);
        star(x, flake.y, flake.r * 3.2 * twinkle, 0.55 * twinkle, Math.max(0.6, flake.r * 0.35));
      }
    }

    // Glints: a short four-point flash somewhere on the edge of a mirror frame.
    if (glintSpots && !calmMotion.matches && time > nextGlint) {
      const spots = glintSpots();
      if (spots.length) {
        const [x1, y1, x2, y2] = spots[Math.floor(Math.random() * spots.length)];
        const angle = Math.random() * Math.PI * 2;
        glints.push({
          x: (x1 + x2) / 2 + Math.cos(angle) * (x2 - x1) * 0.46,
          y: (y1 + y2) / 2 + Math.sin(angle) * (y2 - y1) * 0.46,
          born: time,
          size: (10 + Math.random() * 12) * (width / 1920) * 1.6
        });
      }
      nextGlint = time + 260 + Math.random() * 520;
    }
    glints = glints.filter(glint => time - glint.born < 1100);
    for (const glint of glints) {
      const age = (time - glint.born) / 1100;
      const pulse = Math.sin(age * Math.PI);
      const halo = context.createRadialGradient(glint.x, glint.y, 0, glint.x, glint.y, glint.size * 1.4);
      halo.addColorStop(0, `rgba(255, 252, 235, ${0.7 * pulse})`);
      halo.addColorStop(1, 'rgba(255, 245, 230, 0)');
      context.fillStyle = halo;
      context.beginPath();
      context.arc(glint.x, glint.y, glint.size * 1.4, 0, Math.PI * 2);
      context.fill();
      star(glint.x, glint.y, glint.size * pulse, 0.9 * pulse, Math.max(0.8, glint.size * 0.09));
    }
    frame = requestAnimationFrame(draw);
  }

  return {
    resize,
    set(running) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      glints = [];
      if (!running) return;
      const { width } = canvas.getBoundingClientRect();
      if (!flakes.length || Math.abs(size.width - width) > 2) resize();
      frame = requestAnimationFrame(draw);
    }
  };
}

const homeSnow = createSnowfall(document.querySelector('#home-snow'));
const winterCanvas = document.createElement('canvas');
winterCanvas.className = 'snow-canvas winter-snow';
winterCanvas.setAttribute('aria-hidden', 'true');
winterStage.insertBefore(winterCanvas, winterStage.querySelector('.back-button'));
const winterSnow = createSnowfall(winterCanvas, {
  glintSpots: () => {
    // Frames of the mirrors you can see, in canvas pixels.
    const box = winterCanvas.getBoundingClientRect();
    return [...winterStage.querySelectorAll('.scene-mirror')]
      .filter(node => node.closest('.scene').style.visibility !== 'hidden' && Number(node.style.opacity || 1) > 0.6)
      .map(node => node.getBoundingClientRect())
      .filter(r => r.right > box.left && r.left < box.right)
      .map(r => [r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top]);
  }
});
function setSnow(running) { homeSnow.set(running); }
const liveSnow = createSnowfall(document.querySelector('#live-snow'));
const stageSnow = createSnowfall(document.querySelector('#stage-snow'));
const varietySnow = createSnowfall(document.querySelector('#variety-snow'));
const fansSnow = createSnowfall(document.querySelector('#fans-snow'));
const fansListSnow = createSnowfall(document.querySelector('#fans-list-snow'));
const igSnow = createSnowfall(document.querySelector('#ig-snow'));
const fanWorksSnow = createSnowfall(document.querySelector('#fan-works-snow'));

window.addEventListener('resize', () => {
  if (!pages.home.hidden) homeSnow.resize();
  if (!pages.winter.hidden) winterSnow.resize();
  if (!pages.live.hidden) liveSnow.resize();
  if (!pages.stage.hidden) stageSnow.resize();
  if (!pages.variety.hidden) varietySnow.resize();
  if (!pages.fans.hidden) fansSnow.resize();
  if (!pages.fansList.hidden) fansListSnow.resize();
  if (!pages.ig.hidden) igSnow.resize();
  if (!pages.fanWorks.hidden) fanWorksSnow.resize();
});
document.addEventListener('visibilitychange', () => {
  homeSnow.set(!document.hidden && !pages.home.hidden);
  winterSnow.set(!document.hidden && !pages.winter.hidden);
  liveSnow.set(!document.hidden && !pages.live.hidden);
  stageSnow.set(!document.hidden && !pages.stage.hidden);
  varietySnow.set(!document.hidden && !pages.variety.hidden);
  fansSnow.set(!document.hidden && !pages.fans.hidden);
  fansListSnow.set(!document.hidden && !pages.fansList.hidden);
  igSnow.set(!document.hidden && !pages.ig.hidden);
  fanWorksSnow.set(!document.hidden && !pages.fanWorks.hidden);
  fanOrbit.set(!document.hidden && !pages.fans.hidden);
});

/* ---------- Card lists behind the mirrors (LIVE ARCHIVE, STAGE SPOTLIGHT) ----------
   Cards are grouped by year: three per row on a computer, one per row on a phone. A filter bar on top
   narrows them down; single-choice rows match one value, multi-choice rows need every chosen tag. */
const listClips = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  if (isIntersecting && !target.closest('.page').hidden) target.play().catch(() => {});
  else target.pause();
}), { threshold: 0.25 });
const SNOWFLAKE_SVG = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">'
  + [0, 60, 120].map(a => `<g transform="rotate(${a})"><path d="M0-10V10M-3-7.5 0-5 3-7.5M-3 7.5 0 5 3 7.5"/></g>`).join('')
  + '</g></svg>';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// root holds .live-filters, .live-empty and .live-years; count is the element showing "N 场".
// Cards are grouped by year unless sectionOf names another heading for each item.
function buildCardList({ root, count, items, unit, makeCard, groups, values, sectionOf = item => item.date.slice(0, 4) }) {
  const years = root.querySelector('.live-years');
  const cards = [];
  const byYear = new Map();
  items.forEach(item => {
    const year = sectionOf(item);
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year).push(item);
  });
  byYear.forEach((list, year) => {
    const section = el('section', 'live-year');
    const heading = el('h2');
    heading.append(el('span', '', year), el('small'));
    const grid = el('div', 'live-grid');
    list.forEach(item => {
      const card = makeCard(item);
      card.filterValues = values(item);
      cards.push(card);
      grid.append(card);
    });
    section.append(heading, grid);
    years.append(section);
  });

  const bar = root.querySelector('.live-filters');
  const chosen = {};
  groups.forEach(group => {
    chosen[group.key] = new Set();
    const row = el('div', 'live-filter-row');
    const chips = el('div', 'live-chips');
    group.chips = [['', '全部'], ...group.options].map(([value, text]) => {
      const chip = el('button', 'live-chip', text);
      chip.type = 'button';
      chip.dataset.value = value;
      chip.addEventListener('click', () => {
        const set = chosen[group.key];
        if (!value) set.clear();
        else if (set.has(value)) set.delete(value);
        else { if (!group.multi) set.clear(); set.add(value); }
        apply();
      });
      chips.append(chip);
      return chip;
    });
    row.append(el('span', 'live-filter-name', group.label), chips);
    bar.append(row);
  });

  function apply() {
    groups.forEach(group => group.chips.forEach(chip => {
      const set = chosen[group.key];
      const on = chip.dataset.value ? set.has(chip.dataset.value) : !set.size;
      chip.classList.toggle('is-on', on);
      chip.setAttribute('aria-pressed', String(on));
    }));
    cards.forEach(card => {
      card.hidden = !groups.every(group => [...chosen[group.key]].every(value => card.filterValues[group.key].includes(value)));
    });
    let shown = 0;
    years.querySelectorAll('.live-year').forEach(section => {
      const inYear = section.querySelectorAll('.live-card:not([hidden])').length;
      section.hidden = !inYear;
      section.querySelector('h2 small').textContent = `${inYear} ${unit}`;
      shown += inYear;
    });
    count.textContent = shown === items.length ? `${shown} ${unit}` : `${shown} / ${items.length} ${unit}`;
    root.querySelector('.live-empty').hidden = shown > 0;
  }
  apply();
}

// Options for a filter row: every value used, in a preferred order when one is given.
function usedOptions(items, pick, order) {
  const used = [...new Set(items.flatMap(pick))];
  if (order) used.sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999));
  return used.map(value => [value, value]);
}

/* LIVE ARCHIVE: WINTER's Weverse lives behind the fourth mirror, newest first. */
let liveBuilt = false;
const OUTFIT_ORDER = ['白色', '米色', '粉色', '黄色', '棕色', '灰色', '黑色', '蓝色', '绿色',
  'T恤', '衬衫', '毛衣', '卫衣', '外套', '吊带', '睡衣', '毛领', '帽子', '眼镜'];
function makeLiveCard(live) {
  const card = el('a', 'live-card');
  Object.assign(card, { href: live.url, target: '_blank', rel: 'noopener noreferrer' });
  const no = String(live.no).padStart(2, '0');
  const cover = el('div', 'live-cover');
  if (live.cover === 'video') {
    // A short silent clip that only plays while its card is on screen.
    const video = document.createElement('video');
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none', src: `assets/live/${no}.mp4` });
    video.setAttribute('muted', '');
    video.setAttribute('aria-hidden', 'true');
    cover.append(video);
    listClips.observe(video);
  } else if (live.cover) {
    const img = el('img');
    Object.assign(img, { src: `assets/live/${no}.webp`, alt: '', loading: 'lazy' });
    cover.append(img);
  } else {
    cover.classList.add('is-placeholder');
    const mark = el('span', 'live-cover-mark');
    mark.innerHTML = SNOWFLAKE_SVG;
    cover.append(mark, el('span', 'live-cover-date', live.date.slice(5).replace('-', '.')));
  }
  cover.append(el('span', 'live-badge', 'LIVE'));
  const info = el('div', 'live-info');
  info.append(el('p', 'live-when', `${live.date.replaceAll('-', '.')}  ${live.time}`.trim()), el('h3', 'live-title', live.title));
  if (live.tag) info.append(el('span', 'live-tag', live.tag));
  card.setAttribute('aria-label', `${live.date} ${live.time} 直播：${live.title}`.replace('  ', ' '));
  card.append(cover, info);
  return card;
}
function buildLiveArchive() {
  if (liveBuilt) return;
  liveBuilt = true;
  buildCardList({
    root: document.querySelector('#live-scroll'),
    count: document.querySelector('#live-count'),
    items: LIVE_ARCHIVE,
    unit: '场',
    makeCard: makeLiveCard,
    groups: [
      { key: 'year', label: '年份', options: usedOptions(LIVE_ARCHIVE, live => [live.date.slice(0, 4)]) },
      { key: 'month', label: '月份', options: Array.from({ length: 12 }, (_, i) => [String(i + 1), `${i + 1}月`]) },
      { key: 'outfit', label: '衣服', multi: true, options: usedOptions(LIVE_ARCHIVE, live => live.outfit || [], OUTFIT_ORDER) }
    ],
    values: live => ({ year: [live.date.slice(0, 4)], month: [String(Number(live.date.slice(5, 7)))], outfit: live.outfit || [] })
  });
}

/* STAGE SPOTLIGHT: stage fancams behind the second mirror, oldest first, in two blocks
   (official channel fancams and fan-shot fancams), each with its own song and stage filters. */
let stageBuilt = false;
const STAGE_ORDER = ['音乐银行', '人气歌谣', '音乐中心', 'M COUNTDOWN', 'STUDIO CHOOM', 'KBS 歌谣大祝祭', 'SBS 歌谣大战', 'MBC 歌谣大祭典',
  '演唱会', '颁奖典礼', '大学庆典', 'SMTOWN', '音乐节/活动'];
function makeStageCard(cam, kind) {
  const card = el('a', 'live-card stage-card');
  Object.assign(card, { href: cam.url, target: '_blank', rel: 'noopener noreferrer' });
  const cover = el('div', 'live-cover stage-cover');
  const img = el('img');
  Object.assign(img, { src: `https://i.ytimg.com/vi/${cam.yt}/hqdefault.jpg`, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
  cover.append(img, el('span', 'live-badge', kind === 'official' ? 'OFFICIAL' : 'FANCAM'));
  const info = el('div', 'live-info');
  info.append(
    el('p', 'live-when', `${cam.date.replaceAll('-', '.')}  ·  ${cam.stage}`),
    el('h3', 'live-title', cam.songs.join(' + ') || cam.title),
    el('p', 'stage-detail', cam.title),
    el('span', 'live-tag', cam.channel)
  );
  card.setAttribute('aria-label', `${cam.date} ${cam.stage}：${cam.songs.join(' + ')}（${cam.channel}）`);
  card.append(cover, info);
  return card;
}
function buildStageArchive() {
  if (stageBuilt) return;
  stageBuilt = true;
  ['official', 'fan'].forEach(kind => {
    // Newest first, like the LIVE ARCHIVE list.
    const items = [...STAGE_ARCHIVE[kind]].reverse();
    buildCardList({
      root: document.querySelector(`#stage-${kind}`),
      count: document.querySelector(`#stage-count-${kind}`),
      items,
      unit: '条',
      makeCard: cam => makeStageCard(cam, kind),
      groups: [
        { key: 'song', label: '歌曲', options: usedOptions(items, cam => cam.songs) },
        { key: 'stage', label: '舞台', options: usedOptions(items, cam => [cam.stage], STAGE_ORDER) }
      ],
      values: cam => ({ song: cam.songs, stage: [cam.stage] })
    });
  });
  // The two blocks are tabs: one shows at a time.
  const tabs = [...document.querySelectorAll('.stage-tab')];
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(other => {
      const on = other === tab;
      other.classList.toggle('is-on', on);
      other.setAttribute('aria-selected', String(on));
      document.querySelector(`#stage-${other.dataset.kind}`).hidden = !on;
    });
    document.querySelector('#stage-scroll').scrollTo({ top: 0 });
  }));
}

/* ON SCREEN: variety shows behind the third mirror, newest first. Filters: year, who is on screen,
   kind of show, and the series with several episodes. Shows with no official replay are cards without a link. */
let varietyBuilt = false;
// 个人 = WINTER without any aespa member; 成员 = with one or two members; 全员 = the whole group.
const VARIETY_CAST = [['全员', 'aespa 全员'], ['成员', '和成员'], ['个人', 'WINTER 个人']];
const VARIETY_KIND = [['自制', 'aespa 自制'], ['网综', '网络综艺'], ['电视', '电视 / 平台'], ['电台', '电台'], ['音乐', '音乐']];
const VARIETY_BADGE = { 自制: 'ORIGINAL', 网综: 'WEB', 电视: 'TV', 电台: 'RADIO', 音乐: 'MUSIC' };
function makeVarietyCard(show) {
  const card = el(show.url ? 'a' : 'div', 'live-card stage-card variety-card');
  if (show.url) Object.assign(card, { href: show.url, target: '_blank', rel: 'noopener noreferrer' });
  else card.classList.add('is-unlinked');
  const cover = el('div', 'live-cover stage-cover');
  // Covers: a YouTube thumbnail, or a still from the streaming site (wavve, Netflix) for paid episodes.
  if (show.yt || show.img) {
    const img = el('img');
    Object.assign(img, { src: show.img || `https://i.ytimg.com/vi/${show.yt}/hqdefault.jpg`, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
    cover.append(img);
  } else {
    cover.classList.add('is-placeholder');
    const mark = el('span', 'live-cover-mark');
    mark.innerHTML = SNOWFLAKE_SVG;
    cover.append(mark, el('span', 'live-cover-date', show.date.slice(5).replace('-', '.')));
  }
  cover.append(el('span', 'live-badge', VARIETY_BADGE[show.kind]));
  const info = el('div', 'live-info');
  info.append(el('p', 'live-when', `${show.date.replaceAll('-', '.')}  ·  ${show.show}`), el('h3', 'live-title variety-title', show.title));
  if (show.who && show.who !== '全员') info.append(el('p', 'stage-detail', show.cast === '个人' ? `同台：${show.who}` : show.who));
  const note = show.url ? show.note : (show.note || '暂无官方回放');
  if (note) info.append(el('span', 'live-tag', note));
  card.setAttribute('aria-label', `${show.date} ${show.show}：${show.title}${show.url ? '' : '（暂无官方回放）'}`);
  card.append(cover, info);
  return card;
}
function buildVarietyArchive() {
  if (varietyBuilt) return;
  varietyBuilt = true;
  const items = [...VARIETY_ARCHIVE].reverse();
  const counts = new Map();
  items.forEach(show => counts.set(show.show, (counts.get(show.show) || 0) + 1));
  // Only series with three or more entries get a chip, newest series first.
  const series = [...new Set(items.map(show => show.show))].filter(name => counts.get(name) >= 3);
  buildCardList({
    root: document.querySelector('#variety-scroll'),
    count: document.querySelector('#variety-count'),
    items,
    unit: '条',
    makeCard: makeVarietyCard,
    groups: [
      { key: 'year', label: '年份', options: usedOptions(items, show => [show.date.slice(0, 4)]) },
      { key: 'cast', label: '出演', options: VARIETY_CAST },
      { key: 'kind', label: '类型', options: VARIETY_KIND },
      { key: 'series', label: '系列', options: series.map(name => [name, name]) }
    ],
    values: show => ({ year: [show.date.slice(0, 4)], cast: [show.cast], kind: [show.kind], series: [show.show] })
  });
}

/* Fan Archive: WINTER-only fan accounts (fan-archive.js, checked one by one), in sections by platform, then
   category (站姐 = own event photos, 粉丝站 = fanbases, 二创 = edits/art, 搬运粉 = updates and archives, 大粉 = big personal
   accounts). Accounts with no posts in the last two months are dimmed, the ones with none this year more so. */
let fansBuilt = false;
const FAN_STATUS = [['活跃', '近两个月活跃'], ['今年有更新', '今年有更新'], ['停更', '停更']];
function makeFanCard(fan) {
  const card = el('a', 'live-card fan-card');
  Object.assign(card, { href: fan.url, target: '_blank', rel: 'noopener noreferrer' });
  if (fan.status === '今年有更新') card.classList.add('is-quiet');
  if (fan.status === '停更') card.classList.add('is-quiet', 'is-stopped');
  const top = el('div', 'fan-top');
  top.append(el('span', 'live-badge fan-badge', fan.platform), el('span', 'fan-status', fan.status));
  const info = el('div', 'live-info');
  info.append(top, el('h3', 'live-title', fan.name));
  if (fan.platform === 'X') info.append(el('p', 'live-when', `@${fan.handle}`));
  const meta = [fan.followers && `${fan.followers} 粉丝`, fan.last && `最近 ${fan.last.replaceAll('-', '.')}`].filter(Boolean).join(' · ');
  if (meta) info.append(el('p', 'stage-detail', meta));
  if (fan.note) info.append(el('span', 'live-tag', fan.note));
  card.setAttribute('aria-label', `${fan.platform} ${fan.cat} ${fan.name}，${fan.status}`);
  card.append(info);
  return card;
}
function buildFanArchive() {
  if (fansBuilt) return;
  fansBuilt = true;
  const platforms = ['X', '微博', '小红书', 'Instagram'];
  const cats = ['站姐', '粉丝站', '二创', '搬运粉', '大粉'];
  const rank = (list, value) => list.indexOf(value) + 1 || 99;
  const items = [...FAN_CREATORS].sort((a, b) => rank(platforms, a.platform) - rank(platforms, b.platform) || rank(cats, a.cat) - rank(cats, b.cat));
  buildCardList({
    root: document.querySelector('#fans-scroll'),
    count: document.querySelector('#fans-count'),
    items,
    unit: '个',
    makeCard: makeFanCard,
    sectionOf: fan => `${fan.platform} · ${fan.cat}`,
    groups: [
      { key: 'platform', label: '平台', options: usedOptions(items, fan => [fan.platform], platforms) },
      { key: 'cat', label: '分类', options: usedOptions(items, fan => [fan.cat], cats) },
      { key: 'status', label: '状态', options: FAN_STATUS }
    ],
    values: fan => ({ platform: [fan.platform], cat: [fan.cat], status: [fan.status] })
  });
}

/* imwinter's posts taking turns (WINTER's first mirror and the middle of the Fan Archive page): newest first, every
   post once, then round again. Two layers cross-fade; each has a blurred copy on top for the soft glow. Runs only
   while visible() says its page is on screen. */
// Shows imwinter's newest post (IG_POSTS is newest first), as one still photo: no rotation, so nothing redraws.
function igLatest(root) {
  root.classList.add('ig-show');
  const layer = el('div', 'ig-slide is-on');
  const url = `assets/ig/${IG_POSTS[0].c}.webp`;
  // No blurred glow copy on top: blending it in cost frames on the WINTER page.
  const photo = el('img');
  Object.assign(photo, { alt: '', decoding: 'async', src: url });
  layer.append(photo);
  root.append(layer);
}

/* Fan Archive centre: imwinter's newest posts stacked like playing cards. The top card slides off
   every few seconds and goes to the bottom; the cards under it show a corner. Only a few posts,
   only transforms are animated, and nothing runs while the page is hidden. */
const DECK_SPOTS = [[0, 0, 0], [5, 16, -6], [-6, -16, 10], [9, 26, 12], [-10, -26, -4]];
function igDeck(root) {
  root.classList.add('ig-deck');
  const posts = IG_POSTS.slice(0, 8);
  const cards = posts.map((post, i) => {
    const card = el('div', 'deck-card');
    const photo = el('img');
    Object.assign(photo, { alt: '', decoding: 'async', loading: i < 3 ? 'eager' : 'lazy', src: `assets/ig/${post.c}.webp` });
    card.append(photo);
    root.append(card);
    return card;
  });
  let order = cards.map((_, i) => i);
  function lay() {
    order.forEach((index, depth) => {
      const card = cards[index];
      const [rot, x, y] = DECK_SPOTS[Math.min(depth, DECK_SPOTS.length - 1)];
      card.style.zIndex = String(cards.length - depth);
      card.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
      card.classList.toggle('is-top', depth === 0);
      card.classList.toggle('is-hidden', depth >= DECK_SPOTS.length);
    });
  }
  lay();
  if (cards.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(() => {
    if (document.hidden || !root.offsetParent) return;
    const top = cards[order[0]];
    top.classList.add('is-leaving');
    top.style.transform = 'translate(-118%, -4%) rotate(-14deg)';
    setTimeout(() => {
      // Jump to the bottom of the deck while invisible, then fade back in behind the others.
      top.style.transition = 'none';
      order = [...order.slice(1), order[0]];
      lay();
      top.classList.remove('is-leaving');
      top.style.opacity = '0';
      void top.offsetWidth;
      top.style.transition = '';
      top.style.opacity = '';
    }, 650);
  }, 4200);
}

/* imwinter: every Instagram post behind the first mirror, newest first, with the official account on top. */
let igBuilt = false;
const IG_ORDERS = {
  t: ['自拍', '日常', '写真', '旅行', '舞台后台', '商务', '宠物', '风景'],
  h: ['金', '橘', '棕', '红棕', '黑', '银灰', '彩色'],
  cl: ['白', '米棕', '灰', '黑', '粉', '红', '黄', '绿', '蓝', '紫', '花色'],
  s: ['吊带背心', 'T恤', '衬衫', '针织', '卫衣', '毛绒', '外套夹克', '皮衣', '西装', '大衣', '羽绒', '裙子', '牛仔', '运动', '舞台装'],
  n: ['韩国', '日本', '中国香港', '中国澳门', '中国台湾', '泰国', '新加坡', '印度尼西亚', '越南', '澳大利亚', '美国', '加拿大', '墨西哥', '巴西', '智利', '秘鲁', '英国', '法国', '德国', '荷兰', '西班牙', '摩洛哥'],
  tr: ['SYNK: HYPER LINE', 'SYNK: PARALLEL LINE', 'SYNK: aeXIS LINE', 'SYNK: COMPLæXITY'],
  se: ['春', '夏', '秋', '冬']
};
const HAIR_NAMES = { 金: '金发', 橘: '橘发', 棕: '棕发', 红棕: '红棕发', 黑: '黑发', 银灰: '银灰发', 彩色: '彩色发' };
function makeIgCard(post) {
  const card = el('a', 'live-card ig-card');
  Object.assign(card, { href: `https://www.instagram.com/p/${post.c}/`, target: '_blank', rel: 'noopener noreferrer' });
  const cover = el('div', 'live-cover');
  const img = el('img');
  Object.assign(img, { src: `assets/ig/${post.c}.webp`, alt: '', loading: 'lazy', decoding: 'async' });
  cover.append(img, el('span', 'live-badge', post.v ? '视频' : 'INS'));
  const info = el('div', 'live-info');
  info.append(el('p', 'live-when', post.d.replaceAll('-', '.')));
  const place = post.p ? `${post.n} · ${post.p}` : post.n;
  if (place) info.append(el('p', 'ig-place', place));
  const tags = el('div', 'ig-tags');
  [post.t, post.b, post.tr, post.h && HAIR_NAMES[post.h]].filter(Boolean).forEach(tag => tags.append(el('span', 'live-tag', tag)));
  info.append(tags);
  card.setAttribute('aria-label', `${post.d} 的 ins${post.v ? '视频' : ''}${place ? `，${place}` : ''}`);
  card.append(cover, info);
  return card;
}
function buildIgArchive() {
  if (igBuilt) return;
  igBuilt = true;
  const one = key => post => post[key] ? [post[key]] : [];
  buildCardList({
    root: document.querySelector('#ig-scroll'),
    count: document.querySelector('#ig-count'),
    items: IG_POSTS.map(post => ({ ...post, date: post.d })),
    unit: '条',
    makeCard: makeIgCard,
    groups: [
      { key: 'year', label: '年份', options: usedOptions(IG_POSTS, post => [post.d.slice(0, 4)]) },
      { key: 'se', label: '季节', options: usedOptions(IG_POSTS, one('se'), IG_ORDERS.se) },
      { key: 't', label: '类型', options: usedOptions(IG_POSTS, one('t'), IG_ORDERS.t) },
      { key: 'b', label: '商务', options: usedOptions(IG_POSTS, one('b')) },
      { key: 'tr', label: '巡演', options: usedOptions(IG_POSTS, one('tr'), IG_ORDERS.tr) },
      { key: 'n', label: '地点', options: usedOptions(IG_POSTS, one('n'), IG_ORDERS.n) },
      { key: 'h', label: '发色', options: usedOptions(IG_POSTS, one('h'), IG_ORDERS.h).map(([v]) => [v, HAIR_NAMES[v]]) },
      { key: 'cl', label: '衣服颜色', options: usedOptions(IG_POSTS, one('cl'), IG_ORDERS.cl) },
      { key: 's', label: '衣服款式', options: usedOptions(IG_POSTS, one('s'), IG_ORDERS.s) }
    ],
    values: post => ({ year: [post.d.slice(0, 4)], se: one('se')(post), t: one('t')(post), b: one('b')(post), tr: one('tr')(post),
      n: one('n')(post), h: one('h')(post), cl: one('cl')(post), s: one('s')(post) })
  });
}

/* Fan Archive has three levels.
   1. #fans: imwinter's posts take turns in the middle, and four big orbs (站姐 / 大粉 / 二创 / 粉丝站) circle her on a tilted
      ring. Each big orb has its own small moons, one per orb inside it, so you can see there is more behind it.
   2. #fans/<group>: the chosen orb sits in the middle and its smaller orbs circle it.
   3. #fans/<group>/<orb>: the list of that orb's best works (see buildFanWorks). */
const PLATFORM_ORBS = [
  { key: 'x', emoji: '🕊️', label: 'X', hue: 220 },
  { key: 'weibo', emoji: '👁️', label: 'WEIBO', hue: 10 }
];
const FAN_TREE = [
  { key: 'zj', emoji: '📸', label: 'FANSITES', hue: 205, subs: PLATFORM_ORBS },
  { key: 'df', emoji: '💖', label: 'DEVOTED FANS', hue: 330, subs: PLATFORM_ORBS },
  { key: 'ec', emoji: '🎨', label: 'FAN CREATIONS', hue: 270, subs: [
    { key: 'edit', emoji: '🖼️', label: 'PHOTO EDITS', hue: 250 },
    { key: 'draw', emoji: '🖌️', label: 'ILLUSTRATIONS', hue: 320 },
    { key: 'video', emoji: '🎬', label: 'VIDEO EDITS', hue: 200 },
    { key: 'gif', emoji: '🎞️', label: 'GIFS', hue: 285 }
  ] },
  { key: 'fs', emoji: '🏰', label: 'FAN CLUBS', hue: 40, subs: [
    { key: 'kr', emoji: '🏙️', label: 'KOREA', hue: 210 },
    { key: 'cn', emoji: '🏮', label: 'CHINA', hue: 0 },
    { key: 'th', emoji: '🐘', label: 'THAILAND', hue: 260 },
    { key: 'id', emoji: '🌺', label: 'INDONESIA', hue: 345 },
    { key: 'vn', emoji: '🪷', label: 'VIETNAM', hue: 300 },
    { key: 'br', emoji: '🦜', label: 'BRAZIL', hue: 120 },
    { key: 'global', emoji: '🌍', label: 'GLOBAL', hue: 180 }
  ] }
];
const fanWorksOf = (group, sub) => FAN_WORKS.filter(work => work.g === group && work.s === sub);
// Only orbs that hold works are shown: drop empty small orbs, then big orbs left with none.
FAN_TREE.forEach(group => { group.subs = group.subs.filter(sub => fanWorksOf(group.key, sub.key).length); });
FAN_TREE.splice(0, FAN_TREE.length, ...FAN_TREE.filter(group => group.subs.length));
function makeOrb({ label, emoji, hue }, href) {
  const orb = el('a', 'memory-orb');
  orb.href = href;
  orb.style.setProperty('--hue', hue);
  orb.setAttribute('aria-label', label);
  const system = el('span', 'orb-system');
  const ball = el('span', 'orb-ball');
  ball.append(el('span', 'orb-emoji', emoji));
  system.append(ball);
  const name = el('span', 'orb-label', label);
  orb.append(system, name);
  orb.moons = [];
  return orb;
}
function fillOrbBall(ball, { emoji }) {
  ball.textContent = '';
  ball.append(el('span', 'orb-emoji', emoji));
}

const fanOrbit = (() => {
  const stage = document.querySelector('#orbit-stage');
  const glass = document.querySelector('#core-glass');
  const nav = stage.querySelector('.orbit-orbs');
  const coreOrb = document.querySelector('#core-orb');
  const back = document.querySelector('#fans-back');
  const sparks = document.querySelector('#orbit-sparks');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const TILT = -6 * Math.PI / 180;
  // imwinter's newest posts sit in the middle as a stacked deck of cards.
  igDeck(glass);
  let running = false, frame = 0, last = 0, angle = 0, paused = false, sparkAt = 0, group = null, orbs = [];

  function build(groupKey) {
    group = FAN_TREE.find(g => g.key === groupKey) || null;
    nav.textContent = '';
    stage.classList.toggle('is-inner', !!group);
    back.href = group ? '#fans' : '#home';
    back.setAttribute('aria-label', group ? 'Back to Fan Archive' : 'Back home');
    if (group) {
      fillOrbBall(coreOrb.querySelector('.orb-ball'), group);
      const name = coreOrb.querySelector('.orb-label');
      name.textContent = group.label;
      coreOrb.style.setProperty('--hue', group.hue);
      orbs = group.subs.map(sub => {
        const orb = makeOrb(sub, `#fans/${group.key}/${sub.key}`);
        const works = fanWorksOf(group.key, sub.key);
        if (!works.length) {
          orb.classList.add('is-empty');
          orb.addEventListener('click', event => {
            event.preventDefault();
            showPending(`${group.label} · ${sub.label} — coming soon.`);
          });
        }
        return orb;
      });
    } else {
      orbs = FAN_TREE.map(g => {
        const orb = makeOrb(g, `#fans/${g.key}`);
        const system = orb.querySelector('.orb-system');
        // One small moon for each orb inside this one.
        orb.moons = g.subs.map(sub => {
          const moon = el('i', 'orb-moon');
          moon.style.setProperty('--hue', sub.hue);
          system.append(moon);
          return moon;
        });
        return orb;
      });
    }
    orbs.forEach((orb, i) => {
      orb.style.setProperty('--i', i);
      orb.addEventListener('pointerenter', () => { paused = true; stage.classList.add('is-paused'); });
      orb.addEventListener('pointerleave', () => { paused = false; stage.classList.remove('is-paused'); });
      orb.addEventListener('focus', () => { paused = true; });
      orb.addEventListener('blur', () => { paused = false; });
      nav.append(orb);
    });
    paused = false;
    stage.classList.remove('is-paused');
    place(performance.now());
  }
  function geometry() {
    const r = stage.getBoundingClientRect();
    const narrow = r.width < 640;
    const rx = narrow ? r.width * 0.4 : Math.min(r.width * 0.42, r.height * 0.95);
    const ry = narrow ? r.height * 0.24 : Math.min(rx * 0.34, r.height * 0.24);
    return { cx: r.width / 2, cy: r.height * 0.6, rx, ry, size: Math.min(r.width, r.height) };
  }
  function place(now) {
    const g = geometry();
    stage.style.setProperty('--rx', `${g.rx}px`);
    stage.style.setProperty('--ry', `${g.ry}px`);
    orbs.forEach((orb, i) => {
      const a = angle + i * 2 * Math.PI / orbs.length;
      const x = g.rx * Math.cos(a), y = g.ry * Math.sin(a);
      const depth = Math.sin(a); // -1 back, 1 front
      const sx = x * Math.cos(TILT) - y * Math.sin(TILT), sy = x * Math.sin(TILT) + y * Math.cos(TILT);
      const scale = 0.72 + 0.28 * (depth + 1) / 2;
      orb.style.transform = `translate(${g.cx + sx}px, ${g.cy + sy}px) translate(-50%, -50%) scale(${scale})`;
      orb.style.zIndex = depth > 0 ? 20 + Math.round(depth * 10) : 2 + Math.round((depth + 1) * 5);
      orb.style.setProperty('--depth', ((depth + 1) / 2).toFixed(3));
      orb.orbitPoint = [g.cx + sx, g.cy + sy];
      // The small moons circle their orb on a little tilted ring of their own, behind it at the back.
      orb.moons.forEach((moon, j) => {
        const b = (calm.matches ? 0 : now * 0.0007) + i * 0.9 + j * 2 * Math.PI / orb.moons.length;
        const d = Math.sin(b);
        moon.style.transform = `translate(-50%, -50%) rotate(-14deg) translate(calc(var(--size) * ${(Math.cos(b) * 0.74).toFixed(3)}), calc(var(--size) * ${(d * 0.2).toFixed(3)})) rotate(14deg) scale(${(0.75 + 0.25 * (d + 1) / 2).toFixed(3)})`;
        moon.style.zIndex = d > 0 ? 3 : 0;
      });
    });
  }
  function spark() {
    const from = orbs[Math.floor(Math.random() * orbs.length)]?.orbitPoint;
    if (!from) return;
    const g = geometry();
    const dot = el('i');
    sparks.append(dot);
    const to = [g.cx + (Math.random() - 0.5) * g.size * 0.12, g.cy - g.size * 0.12 + (Math.random() - 0.5) * g.size * 0.15];
    const mid = [(from[0] + to[0]) / 2 + (Math.random() - 0.5) * 80, Math.min(from[1], to[1]) - 40];
    dot.animate([
      { transform: `translate(${from[0]}px, ${from[1]}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${mid[0]}px, ${mid[1]}px) scale(1)`, opacity: 1, offset: .45 },
      { transform: `translate(${to[0]}px, ${to[1]}px) scale(.2)`, opacity: 0 }
    ], { duration: 2600, easing: 'ease-in-out' }).onfinish = () => dot.remove();
  }
  function tick(now) {
    if (!running) return;
    const dt = Math.min(64, now - (last || now));
    last = now;
    if (!paused && !calm.matches) angle += dt * 0.00011;
    place(now);
    if (!calm.matches && now > sparkAt) { spark(); sparkAt = now + 900 + Math.random() * 900; }
    frame = requestAnimationFrame(tick);
  }
  build(null);
  return {
    show(groupKey) { if ((group?.key || null) !== (groupKey || null) || !orbs.length) build(groupKey); },
    set(on) {
      if (on === running) return;
      running = on;
      if (on) { last = 0; frame = requestAnimationFrame(tick); }
      else cancelAnimationFrame(frame);
    }
  };
})();

/* Level 3: one orb's works, best first (likes on the day they were checked). Each card shows the work, the creator's
   avatar, name and @id, and opens the creator's page. Moving clips (GIFs, edits) play while on screen. */
function formatCount(n) { return n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(1)}K` : `${n}`; }
function makeFanWorkCard(work) {
  const card = el('a', 'live-card fw-card');
  Object.assign(card, { href: work.u, target: '_blank', rel: 'noopener noreferrer' });
  const cover = el('div', 'live-cover');
  const img = el('img');
  Object.assign(img, { src: `assets/fans/w/${work.id}.webp`, alt: '', loading: 'lazy', decoding: 'async' });
  cover.append(img);
  if (work.clip) {
    const video = el('video');
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none', src: `assets/fans/w/${work.id}.mp4` });
    video.setAttribute('muted', '');
    video.setAttribute('aria-hidden', 'true');
    cover.append(video);
    listClips.observe(video);
  }
  if (work.k !== 'img') cover.append(el('span', 'live-badge', work.k === 'gif' ? 'GIF' : 'VIDEO'));
  const who = el('div', 'fw-creator');
  const avatar = el('span', 'fw-avatar');
  if (work.av) {
    const face = el('img');
    Object.assign(face, { src: `assets/fans/av/${work.av}.webp`, alt: '', loading: 'lazy' });
    avatar.append(face);
  } else avatar.textContent = (work.n || work.h)[0];
  const names = el('span', 'fw-names');
  names.append(el('b', '', work.n), el('small', '', work.h ? `@${work.h}` : work.p || ''));
  who.append(avatar, names);
  const info = el('div', 'live-info');
  const stats = el('p', 'fw-stats');
  stats.append(el('span', 'fw-likes', `♥ ${formatCount(work.l)}`));
  if (work.v) stats.append(el('span', 'fw-views', `${work.k === 'img' ? 'VIEWS' : 'PLAYS'} ${formatCount(work.v)}`));
  info.append(who, stats);
  if (work.d) info.append(el('p', 'live-when', work.d.replaceAll('-', '.')));
  if (work.t) info.append(el('p', 'fw-text', work.t));
  card.setAttribute('aria-label', `${work.n} (${work.h ? '@' + work.h : work.p}), ${formatCount(work.l)} likes, open profile`);
  card.append(cover, info);
  return card;
}
function buildFanWorks(groupKey, subKey) {
  const page = pages.fanWorks;
  const group = FAN_TREE.find(g => g.key === groupKey);
  const sub = group?.subs.find(s => s.key === subKey);
  page.querySelector('#fan-works-back').href = group ? `#fans/${group.key}` : '#fans';
  const grid = page.querySelector('.fw-grid');
  const bar = page.querySelector('.fw-filters');
  const empty = page.querySelector('.fw-empty');
  grid.textContent = '';
  bar.textContent = '';
  if (!sub) { location.hash = '#fans'; return; }
  const works = fanWorksOf(group.key, sub.key).sort((a, b) => b.l - a.l);
  const who = w => w.h || w.av;
  const creators = [...new Set(works.map(who))];
  page.querySelector('#fan-works-title').textContent = `${group.label} · ${sub.label}`;
  page.querySelector('#fan-works-sub').textContent = works.length ? `${creators.length} CREATORS · ${works.length} WORKS · BY LIKES` : '';
  empty.hidden = !!works.length;
  empty.textContent = 'Coming soon.';
  const cards = works.map(work => { const card = makeFanWorkCard(work); card.creator = who(work); grid.append(card); return card; });
  bar.hidden = creators.length < 2;
  if (creators.length > 1) {
    const row = el('div', 'live-filter-row');
    const chips = el('div', 'live-chips');
    const names = Object.fromEntries(works.map(w => [who(w), w.n]));
    const chipList = [['', 'ALL'], ...creators.map(h => [h, names[h]])].map(([value, text]) => {
      const chip = el('button', 'live-chip', text);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        chipList.forEach(c => c.classList.toggle('is-on', c === chip));
        cards.forEach(card => { card.hidden = !!value && card.creator !== value; });
      });
      return chip;
    });
    chipList[0].classList.add('is-on');
    chips.append(...chipList);
    row.append(el('span', 'live-filter-name', 'CREATOR'), chips);
    bar.append(row);
  }
  page.querySelector('#fan-works-scroll').scrollTop = 0;
}

/* ---------- Background music ----------
   Four songs play in order and loop for the whole visit (the site is one page, so changing
   pages never interrupts them). Browsers only allow sound after the visitor interacts, so
   playback starts at the first click, tap or key press, unless the visitor switched music off
   before; that choice is remembered. The videos in the mirrors stay muted. */
const music = (() => {
  const songs = [
    { title: 'Lips', src: 'assets/music/1-lips-inst.mp3' },
    { title: 'Spark', src: 'assets/music/2-spark-inst.mp3' },
    { title: 'Blue', src: 'assets/music/3-blue-inst.mp3' },
    { title: 'Saddle Up', src: 'assets/music/4-saddle-up-inst.mp3' }
  ];
  // The files carry the quiet level (-32 dB) and a 3 s fade-in / 5 s fade-out, because iPhones
  // ignore audio.volume. Two players take turns: the next song starts while the last one fades out.
  const OVERLAP = 4;
  const player = document.querySelector('#music-player');
  const toggle = player.querySelector('.music-toggle');
  const next = player.querySelector('.music-next');
  const title = player.querySelector('.music-title');
  const decks = [new Audio(), new Audio()];
  decks.forEach(deck => { deck.preload = 'none'; });
  let deck = 0;
  let index = 0;
  let handedOver = false;
  let wanted = localStorage.getItem('winter-music') !== 'off';
  // Only one tab plays: starting here pauses the site in any other open tab.
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('winter-music') : null;
  if (channel) channel.onmessage = () => stop();

  const current = () => decks[deck];
  const playing = () => decks.some(d => !d.paused);
  function render() {
    player.classList.toggle('is-playing', playing());
    toggle.setAttribute('aria-pressed', String(playing()));
  }
  function load(n) {
    index = (n + songs.length) % songs.length;
    handedOver = false;
    current().src = songs[index].src;
    title.textContent = songs[index].title;
  }
  function play() {
    if (channel) channel.postMessage('playing');
    current().play().then(render).catch(render);
  }
  function stop() { decks.forEach(d => d.pause()); render(); }
  // Hand over to the other player, leaving this one to finish its fade-out.
  function advance(fadeOut) {
    const old = current();
    if (!fadeOut) old.pause();
    deck = 1 - deck;
    load(index + 1);
    play();
  }

  load(0);
  decks.forEach(d => {
    d.addEventListener('timeupdate', () => {
      if (d !== current() || handedOver || !d.duration) return;
      if (d.duration - d.currentTime <= OVERLAP) { handedOver = true; advance(true); }
    });
    d.addEventListener('ended', () => { if (d === current()) advance(false); render(); });
    d.addEventListener('play', render);
    d.addEventListener('pause', render);
  });
  toggle.addEventListener('click', () => {
    wanted = !playing();
    localStorage.setItem('winter-music', wanted ? 'on' : 'off');
    wanted ? play() : stop();
  });
  next.addEventListener('click', () => {
    wanted = true;
    localStorage.setItem('winter-music', 'on');
    advance(false);
  });
  // The first interaction anywhere starts the music (clicks on the player handle themselves).
  const start = event => {
    ['pointerdown', 'keydown'].forEach(type => document.removeEventListener(type, start, true));
    if (player.contains(event.target)) return;
    if (wanted && !playing()) play();
  };
  ['pointerdown', 'keydown'].forEach(type => document.addEventListener(type, start, true));
  return { decks, get audio() { return current(); } };
})();

showPage(location.hash.slice(1));
