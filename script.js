const pages = {
  home: document.querySelector('#home'),
  official: document.querySelector('#official'),
  winter: document.querySelector('#winter')
};
const officialNoise = document.querySelector('.official-noise');
const winterStage = document.querySelector('#winter-stage');
const pending = document.querySelector('#pending-note');
const pendingMessage = document.querySelector('#pending-message');

/* ---------- Pages (hash routes) ---------- */
function showPage(name) {
  if (name === 'fans') {
    showPending('Fan Archive 的页面等你发来对应设计后再继续。');
    return;
  }
  if (!pages[name]) name = 'home';
  Object.entries(pages).forEach(([key, page]) => { page.hidden = key !== name; });
  pending.hidden = true;

  setSnow(name === 'home');

  if (name === 'official') officialNoise.play().catch(() => {});
  else officialNoise.pause();

  if (name === 'winter') {
    startWinter();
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

window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === 'fans') {
    showPending('Fan Archive 的页面等你发来对应设计后再继续。');
    history.replaceState(null, '', '#home');
    return;
  }
  showPage(name);
});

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
    main: { src: 'assets/winter-a-main.webp', box: [259, 151, 771, 887], frame: [259, 157, 768, 885], label: 'INSTAGRAM：WINTER 的 ins 账号和内容' },
    entrance: { src: 'assets/winter-a-entrance.webp', box: [1305, 203, 1651, 673], frame: [1307, 217, 1649, 657], opacity: 0.69 },
    texts: [{ text: 'imwinter', x: 886, y: 494, color: 'rgba(207, 195, 217, .85)' }]
  },
  {
    name: 'B', bg: 'assets/winter-b-bg.webp',
    main: { src: 'assets/winter-b-main.webp', box: [226, 159, 799, 937], frame: [227, 177, 797, 930], label: 'STAGE SPOTLIGHT：出道以来的直拍' },
    entrance: { src: 'assets/winter-b-entrance.webp', box: [1306, 201, 1862, 635], frame: [1308, 208, 1641, 633], opacity: 1 },
    texts: [{ text: 'STAGE SPOTLIGHT', x: 367, y: 956, color: 'rgba(162, 185, 245, .87)' }]
  },
  {
    name: 'C', bg: 'assets/winter-c-bg.webp',
    main: { src: 'assets/winter-c-main.webp', box: [203, 107, 1195, 879], frame: [206, 109, 804, 878], label: '综艺汇总' },
    entrance: { src: 'assets/winter-c-entrance.webp', box: [1327, 174, 1627, 669], frame: [1333, 178, 1622, 662], opacity: 1 },
    texts: []
  },
  {
    name: 'D', bg: 'assets/winter-d-bg.webp',
    main: { src: 'assets/winter-d-main.webp', box: [674, 115, 1219, 1015], frame: [677, 116, 1216, 1008], label: '直播存档' },
    texts: []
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
  main.append(layer('', scene.main.src));
  main.addEventListener('click', () => {
    if (Math.abs(travel - index) < 0.3) showPending('这面镜子里的内容，等你整理好后再放进来。');
    else walkTo(index);
  });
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
    const p = document.createElement('p');
    p.className = 'scene-text';
    p.textContent = text.text;
    Object.assign(p.style, { left: u(text.x), top: u(text.y), color: text.color });
    element.append(p);
    return p;
  });
  scene.node = element;
  scene.bgNode = bg;
  scene.mainNode = main;
  longPicture.append(element);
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
    const visible = d > -1.2 && d < 1.05;
    scene.node.style.visibility = visible ? 'visible' : 'hidden';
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
    if (scene.solidNode) scene.solidNode.style.opacity = smooth(0.7, 1, arriving).toFixed(3);
    const mainIn = index === 0 ? 1 : smooth(0.15, 0.85, arriving);
    const mainOut = d < 0 ? 1 - smooth(0.35, 0.9, -d) : 1;
    scene.mainNode.style.opacity = (mainIn * mainOut).toFixed(3);
    scene.textNodes.forEach(node => { node.style.opacity = (smooth(0.6, 1, arriving) * (d < 0 ? 1 - smooth(0, 0.4, -d) : 1)).toFixed(3); });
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
function startWinter() {
  cancelAnimationFrame(winterFrame);
  travel = target = 0;
  held = 0;
  winterLast = 0;
  winterFrame = requestAnimationFrame(renderWinter);
}
function stopWinter() { cancelAnimationFrame(winterFrame); winterFrame = 0; held = 0; }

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
   Modelled on filmed snow: three depths. Far flakes are tiny, sharp and slow; near ones are
   big, out of focus and faint. Everything rides a shared wind that gusts, each flake
   tumbles on its own, and faster flakes smear a little like a camera's motion blur.
   On WINTER, glints also flash now and then around the mirror frames in view. */
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');

// One soft round sprite per blur level, drawn once and stamped for every flake.
function makeFlakeSprite(blur, edge) {
  const size = 64;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = size;
  const g = sprite.getContext('2d');
  const c = size / 2;
  const core = 1 - blur * 0.8;                       // share of the radius that stays solid
  const fill = g.createRadialGradient(c, c, 0, c, c, c);
  fill.addColorStop(0, 'rgba(255, 255, 255, 1)');
  fill.addColorStop(core * 0.55, 'rgba(255, 255, 255, 0.95)');
  if (edge) {
    // On a pale page a faint cool shade around the flake gives it body, instead of a hard ring.
    fill.addColorStop(Math.min(0.92, core * 0.55 + 0.25), `rgba(${edge}, 0.42)`);
  } else {
    fill.addColorStop(Math.min(0.92, core * 0.55 + 0.25), 'rgba(255, 255, 255, 0.35)');
  }
  fill.addColorStop(1, 'rgba(255, 255, 255, 0)');
  g.fillStyle = fill;
  g.fillRect(0, 0, size, size);
  return sprite;
}

function createSnowfall(canvas, { density = 150, edge = null, glintSpots = null } = {}) {
  const context = canvas.getContext('2d');
  const sprites = [0, 0.35, 0.7, 1].map(blur => makeFlakeSprite(blur, edge));
  let flakes = [];
  let glints = [];
  let frame = 0;
  let last = 0;
  let nextGlint = 0;
  let size = { width: 0, height: 0 };

  function makeFlake(anywhere) {
    const { width, height } = size;
    const unit = width / 1920;
    const roll = Math.random();
    // 70% far specks, 24% mid flakes, 6% close out-of-focus ones.
    const layer = roll < 0.7 ? 0 : roll < 0.94 ? 1 : 2;
    const depth = layer === 0 ? Math.random() * 0.35 : layer === 1 ? 0.35 + Math.random() * 0.4 : 0.8 + Math.random() * 0.2;
    const r = (layer === 0 ? 1.5 + Math.random() * 1.8 : layer === 1 ? 2.6 + Math.random() * 3 : 9 + Math.random() * 14) * unit * 1.6;
    return {
      x: Math.random() * width * 1.2 - width * 0.1,
      y: anywhere ? Math.random() * height : -r * 2 - Math.random() * height * 0.15,
      r,
      depth,
      sprite: sprites[layer === 0 ? 0 : layer === 1 ? (Math.random() < 0.6 ? 1 : 2) : 3],
      fall: (22 + depth * 70 + Math.random() * 14) * (height / 1080),   // pixels per second
      tumbleA: 0.6 + Math.random() * 1.4,
      tumbleB: 1.7 + Math.random() * 2.3,
      ampA: (6 + Math.random() * 18) * unit,
      ampB: (1.5 + Math.random() * 4) * unit,
      phase: Math.random() * Math.PI * 2,
      alpha: layer === 0 ? 0.55 + Math.random() * 0.4 : layer === 1 ? 0.6 + Math.random() * 0.35 : 0.22 + Math.random() * 0.2,
      vx: 0,
      vy: 0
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
    const count = Math.round((calmMotion.matches ? density / 3 : density) * 1.6 * Math.min(1, width / 1200 + 0.35));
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

  // A light breeze from the left that rises and dies away irregularly.
  function wind(seconds) {
    const gust = Math.sin(seconds * 0.23) + 0.6 * Math.sin(seconds * 0.57 + 1.3) + 0.3 * Math.sin(seconds * 1.31 + 4.1);
    return 10 + 14 * gust;
  }

  function draw(time) {
    const { width, height } = size;
    const dt = Math.min(0.05, (time - (last || time)) / 1000);
    last = time;
    const seconds = time / 1000;
    const slow = calmMotion.matches ? 0.35 : 1;
    const breeze = wind(seconds) * (width / 1920);
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      flake.phase += dt * slow;
      // Near flakes feel the wind more, like they are closer to the camera.
      const push = breeze * (0.45 + flake.depth);
      const drift = Math.cos(flake.phase * flake.tumbleA) * flake.ampA * flake.tumbleA
        + Math.cos(flake.phase * flake.tumbleB + 2) * flake.ampB * flake.tumbleB;
      const lift = Math.sin(flake.phase * flake.tumbleB) * flake.ampB * 2;
      flake.vx = push + drift;
      flake.vy = flake.fall + lift;
      flake.x += flake.vx * dt * slow;
      flake.y += flake.vy * dt * slow;
      if (flake.y - flake.r * 2 > height || flake.x - flake.r * 2 > width * 1.1) {
        Object.assign(flake, makeFlake(false));
        continue;
      }
      if (flake.x < -width * 0.1) flake.x += width * 1.2;

      // Smear along the direction of travel, more for faster flakes.
      const speed = Math.hypot(flake.vx, flake.vy) * slow;
      const stretch = 1 + Math.min(0.9, speed / (height * 0.35));
      const angle = Math.atan2(flake.vy, flake.vx) - Math.PI / 2;
      const d = flake.r * 2.2;
      context.save();
      context.globalAlpha = flake.alpha;
      context.translate(flake.x, flake.y);
      context.rotate(angle);
      context.drawImage(flake.sprite, -d / 2, -d * stretch / 2, d, d * stretch);
      context.restore();
    }
    context.globalAlpha = 1;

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
  density: 90,
  edge: '168, 148, 214',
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

window.addEventListener('resize', () => {
  if (!pages.home.hidden) homeSnow.resize();
  if (!pages.winter.hidden) winterSnow.resize();
});
document.addEventListener('visibilitychange', () => {
  homeSnow.set(!document.hidden && !pages.home.hidden);
  winterSnow.set(!document.hidden && !pages.winter.hidden);
});

showPage(location.hash.slice(1));
