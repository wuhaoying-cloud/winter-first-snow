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
    goToScene(0, false);
    winterStage.focus({ preventScroll: true });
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

/* ---------- WINTER scenes ----------
   Positions are in pixels of the 1920×1080 Framer artboard.
   box: where the cropped image sits; frame: the mirror frame itself, used to fly one mirror onto the next. */
const scenes = [
  {
    name: 'B',
    bg: 'assets/winter-scene-b-bg.webp',
    main: { src: 'assets/mirror-2.webp', box: [226, 159, 799, 937], frame: [227, 178, 796, 930], label: 'STAGE SPOTLIGHT' },
    label: { text: 'STAGE SPOTLIGHT', x: 367, y: 956 },
    entrance: { src: 'assets/mirror-3-entrance.webp', box: [1306, 201, 1862, 635], frame: [1308, 209, 1642, 633], label: '下一面镜子' }
  },
  {
    name: 'C',
    bg: 'assets/winter-scene-c-bg.webp',
    main: { src: 'assets/mirror-3.webp', box: [203, 107, 1195, 879], frame: [205, 109, 805, 878], label: '第二面主镜' },
    entrance: { src: 'assets/mirror-4-entrance.webp', box: [1327, 174, 1627, 669], frame: [1334, 179, 1621, 661], label: '下一面镜子' }
  }
];

const u = value => `calc(var(--u) * ${value})`;
let currentScene = 0;
let moving = false;

function placeBox(element, [x1, y1, x2, y2]) {
  Object.assign(element.style, { left: u(x1), top: u(y1), width: u(x2 - x1), height: u(y2 - y1) });
}

function buildMirror(mirror, role, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `scene-mirror is-${role}`;
  button.setAttribute('aria-label', mirror.label);
  placeBox(button, mirror.box);
  const [bx1, by1] = mirror.box;
  const [fx1, fy1, fx2, fy2] = mirror.frame;
  button.style.setProperty('--ox', u((fx1 + fx2) / 2 - bx1));
  button.style.setProperty('--oy', u((fy1 + fy2) / 2 - by1));
  const image = document.createElement('img');
  image.src = mirror.src;
  image.alt = '';
  image.decoding = 'async';
  button.append(image);
  button.addEventListener('click', () => {
    if (moving) return;
    if (role === 'main') showPending('进入主镜之后的交互，等你发来参考例子后再做。');
    else if (index + 1 < scenes.length) goToScene(index + 1, true);
    else showPending('下一幕的镜子还在设计中，等你发来对应设计后再继续。');
  });
  return button;
}

const sceneElements = scenes.map((scene, index) => {
  const element = document.createElement('div');
  element.className = 'scene';
  element.dataset.scene = scene.name;
  const bg = document.createElement('img');
  bg.className = 'scene-layer scene-bg stage-art';
  bg.src = scene.bg;
  bg.alt = '';
  element.append(bg, buildMirror(scene.main, 'main', index), buildMirror(scene.entrance, 'entrance', index));
  if (scene.label) {
    const label = document.createElement('p');
    label.className = 'scene-label';
    label.textContent = scene.label.text;
    Object.assign(label.style, { left: u(scene.label.x), top: u(scene.label.y) });
    element.append(label);
  }
  winterStage.insertBefore(element, winterStage.querySelector('.back-button'));
  return element;
});

function goToScene(index, animate) {
  const from = sceneElements[currentScene];
  const to = sceneElements[index];
  currentScene = index;
  pages.winter.style.setProperty('--page-art', `url('${scenes[index].bg}')`);

  if (!animate || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sceneElements.forEach(element => {
      element.classList.toggle('is-current', element === to);
      element.classList.remove('is-leaving', 'is-fading', 'is-arriving');
      element.querySelectorAll('.scene-mirror').forEach(mirror => { mirror.style.transform = ''; });
    });
    return;
  }

  // Fly the entrance mirror onto the spot where the next scene's main mirror stands.
  moving = true;
  const entrance = scenes[index - 1].entrance.frame;
  const target = scenes[index].main.frame;
  const scale = ((target[2] - target[0]) / (entrance[2] - entrance[0]) + (target[3] - target[1]) / (entrance[3] - entrance[1])) / 2;
  const dx = (target[0] + target[2]) / 2 - (entrance[0] + entrance[2]) / 2;
  const dy = (target[1] + target[3]) / 2 - (entrance[1] + entrance[3]) / 2;
  const flyer = from.querySelector('.scene-mirror.is-entrance');

  from.classList.add('is-leaving');
  from.classList.remove('is-current');
  flyer.style.transform = `translate(${u(dx)}, ${u(dy)}) scale(${scale})`;
  to.classList.add('is-current', 'is-arriving');

  setTimeout(() => {
    to.classList.remove('is-arriving');
    from.classList.add('is-fading');
    setTimeout(() => {
      from.classList.remove('is-leaving', 'is-fading');
      flyer.style.transform = '';
      moving = false;
    }, 900);
  }, 1100);
}

winterStage.addEventListener('keydown', event => {
  if (moving) return;
  if (event.key === 'ArrowRight' && currentScene + 1 < scenes.length) goToScene(currentScene + 1, true);
  if (event.key === 'ArrowLeft' && currentScene > 0) goToScene(currentScene - 1, false);
});
winterStage.tabIndex = 0;

/* ---------- Home snowfall ---------- */
const snowCanvas = document.querySelector('#home-snow');
const snowContext = snowCanvas.getContext('2d');
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
let flakes = [];
let snowFrame = 0;
let lastSnowTime = 0;

function makeFlake(width, height, anywhere) {
  const depth = Math.random();                       // 0 = far and small, 1 = near and large
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -10 - Math.random() * height * 0.2,
    r: (1.1 + depth * depth * 4.2) * (width / 1920) * 1.8,
    speed: (18 + depth * 52) * (height / 1080),       // pixels per second
    sway: 8 + Math.random() * 22,
    phase: Math.random() * Math.PI * 2,
    spin: 0.4 + Math.random() * 0.9,
    alpha: 0.55 + depth * 0.45,
    sparkle: Math.random() < 0.12
  };
}

function resizeSnow() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const { width, height } = snowCanvas.getBoundingClientRect();
  if (!width) return;
  snowCanvas.width = Math.round(width * ratio);
  snowCanvas.height = Math.round(height * ratio);
  snowContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = Math.round((calmMotion.matches ? 50 : 150) * Math.min(1, width / 1200 + 0.35));
  flakes = Array.from({ length: count }, () => makeFlake(width, height, true));
}

function drawSnow(time) {
  const { width, height } = snowCanvas.getBoundingClientRect();
  const dt = Math.min(0.05, (time - (lastSnowTime || time)) / 1000);
  lastSnowTime = time;
  const slow = calmMotion.matches ? 0.35 : 1;
  snowContext.clearRect(0, 0, width, height);
  for (const flake of flakes) {
    flake.y += flake.speed * dt * slow;
    flake.phase += flake.spin * dt * slow;
    const x = flake.x + Math.sin(flake.phase) * flake.sway * (width / 1920);
    if (flake.y - flake.r > height) Object.assign(flake, makeFlake(width, height, false));
    const glow = snowContext.createRadialGradient(x, flake.y, 0, x, flake.y, flake.r * 2.4);
    glow.addColorStop(0, `rgba(255, 255, 255, ${flake.alpha})`);
    glow.addColorStop(0.45, `rgba(255, 246, 252, ${flake.alpha * 0.55})`);
    glow.addColorStop(1, 'rgba(255, 240, 250, 0)');
    snowContext.fillStyle = glow;
    snowContext.beginPath();
    snowContext.arc(x, flake.y, flake.r * 2.4, 0, Math.PI * 2);
    snowContext.fill();
    if (flake.sparkle) {
      const twinkle = 0.5 + 0.5 * Math.sin(time / 260 + flake.phase * 3);
      snowContext.strokeStyle = `rgba(255, 255, 255, ${0.55 * twinkle})`;
      snowContext.lineWidth = Math.max(0.6, flake.r * 0.35);
      const arm = flake.r * 3.2 * twinkle;
      snowContext.beginPath();
      snowContext.moveTo(x - arm, flake.y); snowContext.lineTo(x + arm, flake.y);
      snowContext.moveTo(x, flake.y - arm); snowContext.lineTo(x, flake.y + arm);
      snowContext.stroke();
    }
  }
  snowFrame = requestAnimationFrame(drawSnow);
}

function setSnow(running) {
  cancelAnimationFrame(snowFrame);
  snowFrame = 0;
  lastSnowTime = 0;
  if (!running) return;
  const { width } = snowCanvas.getBoundingClientRect();
  if (!flakes.length || Math.abs(snowCanvas.width / Math.min(window.devicePixelRatio || 1, 2) - width) > 2) resizeSnow();
  snowFrame = requestAnimationFrame(drawSnow);
}

window.addEventListener('resize', () => { if (!pages.home.hidden) resizeSnow(); });
document.addEventListener('visibilitychange', () => setSnow(!document.hidden && !pages.home.hidden));

showPage(location.hash.slice(1));
