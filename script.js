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

showPage(location.hash.slice(1));
