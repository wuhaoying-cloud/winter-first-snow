// A little snowball pet that follows the pointer around every page.
// Moods: idle (blinks, eyes follow the pointer), walk, shy (pointer resting on it),
// excited (pointer over a mirror or a button), happy (clicked), pout (clicked too often),
// dizzy (pointer whirled around fast), sleepy / asleep (no movement for a while),
// surprised (woken up).
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const pet = document.createElement('div');
  pet.className = 'pet';
  pet.dataset.mood = 'idle';
  pet.setAttribute('aria-hidden', 'true');
  pet.innerHTML = `
    <div class="pet-shadow"></div>
    <div class="pet-hop">
      <div class="pet-lean">
        <svg class="pet-svg" viewBox="0 0 100 100">
          <defs>
            <radialGradient id="pet-snow" cx="38%" cy="30%" r="75%">
              <stop offset="0" stop-color="#ffffff"/>
              <stop offset=".6" stop-color="#fbf6fd"/>
              <stop offset="1" stop-color="#e3d6ee"/>
            </radialGradient>
          </defs>
          <g class="pet-feet">
            <ellipse class="pet-foot pet-foot-l" cx="38" cy="86" rx="8" ry="5"/>
            <ellipse class="pet-foot pet-foot-r" cx="62" cy="86" rx="8" ry="5"/>
          </g>
          <circle class="pet-ball" cx="50" cy="54" r="34" fill="url(#pet-snow)"/>
          <g class="pet-flake" transform="translate(66 22)">
            <path d="M0-7V7M-6-3.5L6 3.5M-6 3.5L6-3.5"/>
          </g>
          <g class="pet-face">
            <ellipse class="pet-cheek" cx="30" cy="63" rx="7" ry="4.2"/>
            <ellipse class="pet-cheek" cx="70" cy="63" rx="7" ry="4.2"/>
            <g class="eyes eyes-open">
              <g class="pet-eye"><ellipse cx="38" cy="52" rx="4.6" ry="5.6"/><circle class="pet-glint" cx="39.6" cy="50" r="1.6"/></g>
              <g class="pet-eye"><ellipse cx="62" cy="52" rx="4.6" ry="5.6"/><circle class="pet-glint" cx="63.6" cy="50" r="1.6"/></g>
            </g>
            <g class="eyes eyes-happy"><path d="M33 54q5-7 10 0M57 54q5-7 10 0"/></g>
            <g class="eyes eyes-closed"><path d="M33 52q5 5 10 0M57 52q5 5 10 0"/></g>
            <g class="eyes eyes-pout"><path d="M33 49l10 4M67 49l-10 4"/><circle cx="38" cy="55" r="2.6"/><circle cx="62" cy="55" r="2.6"/></g>
            <g class="eyes eyes-star"><path d="M38 46l1.8 4 4.2.4-3.2 2.8 1 4.2-3.8-2.2-3.8 2.2 1-4.2-3.2-2.8 4.2-.4zM62 46l1.8 4 4.2.4-3.2 2.8 1 4.2-3.8-2.2-3.8 2.2 1-4.2-3.2-2.8 4.2-.4z"/></g>
            <g class="eyes eyes-dizzy"><path d="M38 52m-1 0a1 1 0 1 1 2 0a2.5 2.5 0 1 1-5 0a4 4 0 1 1 8 0M62 52m-1 0a1 1 0 1 1 2 0a2.5 2.5 0 1 1-5 0a4 4 0 1 1 8 0"/></g>
            <g class="eyes eyes-wide"><circle cx="38" cy="52" r="5.4"/><circle cx="62" cy="52" r="5.4"/><circle class="pet-glint" cx="39.4" cy="50.4" r="1.8"/><circle class="pet-glint" cx="63.4" cy="50.4" r="1.8"/></g>
            <path class="mouth mouth-smile" d="M45 62q5 5 10 0"/>
            <path class="mouth mouth-open" d="M45 61q5 9 10 0z"/>
            <path class="mouth mouth-o" d="M50 60.5a3 3.6 0 1 0 .01 0z"/>
            <path class="mouth mouth-flat" d="M46 64h8"/>
            <path class="mouth mouth-wave" d="M44 64q2-3 4 0t4 0t4 0"/>
            <path class="mouth mouth-pout" d="M46 65q4-4 8 0"/>
          </g>
        </svg>
      </div>
    </div>
    <div class="pet-zzz"><span>z</span><span>z</span><span>Z</span></div>`;
  document.body.appendChild(pet);

  const hop = pet.querySelector('.pet-hop');
  const lean = pet.querySelector('.pet-lean');
  const face = pet.querySelector('.pet-face');
  const pupils = pet.querySelectorAll('.eyes-open, .eyes-wide');

  const size = () => pet.offsetWidth || 64;
  let x = innerWidth - 110, y = innerHeight - 150;   // where the pet stands (centre of its body)
  let tx = x, ty = y;                                  // where it wants to go
  let px = x, py = y;                                  // last pointer position
  let vx = 0, vy = 0;
  let pointerSpeed = 0, whirl = 0;
  let lastMove = performance.now();
  let mood = 'idle', moodUntil = 0;
  let clicks = [];
  let overTarget = false;
  let blinkAt = performance.now() + 2500;

  const setMood = (next, ms = 0) => {
    if (mood !== next) { mood = next; pet.dataset.mood = next; }
    moodUntil = ms ? performance.now() + ms : 0;
  };
  const locked = (now) => moodUntil && now < moodUntil;

  // Pointer tracking: the pet trails a little behind and below the pointer.
  addEventListener('pointermove', (e) => {
    const now = performance.now();
    const dt = Math.max(16, now - lastMove);
    const d = Math.hypot(e.clientX - px, e.clientY - py);
    pointerSpeed = pointerSpeed * .8 + (d / dt * 1000) * .2;
    px = e.clientX; py = e.clientY;
    const wasAsleep = mood === 'sleepy' || mood === 'asleep';
    lastMove = now;
    if (wasAsleep) setMood('surprised', 900);
    overTarget = !!(e.target.closest && e.target.closest('.scene-mirror, .scene-text, .social-links a, .live-card, .stage-card, .variety-card, .back-button'));
  }, { passive: true });

  // Taps on phones move the pet to where you tapped.
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') { px = e.clientX; py = e.clientY; lastMove = performance.now(); }
  }, { passive: true });

  const burst = (kind, n) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'pet-spark';
      s.textContent = kind === 'heart' ? '♡' : kind === 'puff' ? '💢' : '✦';
      const a = -Math.PI / 2 + (Math.random() - .5) * 1.8;
      const r = 34 + Math.random() * 30;
      s.style.left = `${x}px`;
      s.style.top = `${y - size() * .35}px`;
      s.style.setProperty('--dx', `${Math.cos(a) * r}px`);
      s.style.setProperty('--dy', `${Math.sin(a) * r}px`);
      s.style.animationDelay = `${i * 60}ms`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1400 + i * 60);
    }
  };

  pet.addEventListener('click', (e) => {
    e.stopPropagation();
    const now = performance.now();
    clicks = clicks.filter((t) => now - t < 2200).concat(now);
    lastMove = now;
    if (clicks.length >= 5) {
      clicks = [];
      setMood('pout', 2200);
      burst('puff', 1);
    } else {
      setMood('happy', 1300);
      hop.classList.remove('is-jumping');
      void hop.offsetWidth;
      hop.classList.add('is-jumping');
      burst(Math.random() < .6 ? 'heart' : 'star', 3);
    }
  });
  hop.addEventListener('animationend', () => hop.classList.remove('is-jumping'));

  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const s = size();
    const idleFor = now - lastMove;

    // Target: beside the pointer, on the side it came from, so it never covers what you point at.
    const side = (px > x ? -1 : 1);
    tx = px + side * s * .9;
    ty = py + s * .55;
    tx = Math.min(innerWidth - s * .55, Math.max(s * .55, tx));
    ty = Math.min(innerHeight - s * .6, Math.max(s * .6, ty));

    const dx = tx - x, dy = ty - y;
    const dist = Math.hypot(dx, dy);
    const sleeping = mood === 'sleepy' || mood === 'asleep';
    const speed = sleeping ? 0 : (calm.matches ? 3 : 5.5);
    vx += (dx * speed - vx) * Math.min(1, dt * 6);
    vy += (dy * speed - vy) * Math.min(1, dt * 6);
    x += vx * dt; y += vy * dt;
    const moving = Math.hypot(vx, vy) > 40 && dist > 6;

    // Fast circles or zig-zags make it dizzy.
    pointerSpeed *= Math.pow(.02, dt);
    whirl = pointerSpeed > 2600 ? whirl + dt : Math.max(0, whirl - dt * 2);
    const pointerNear = Math.hypot(px - x, py - y) < s * .5;

    if (!locked(now)) {
      if (whirl > .7) { setMood('dizzy', 1800); whirl = 0; }
      else if (idleFor > 22000) setMood('asleep');
      else if (idleFor > 9000) setMood('sleepy');
      else if (pointerNear) setMood('shy');
      else if (overTarget) setMood('excited');
      else setMood(moving ? 'walk' : 'idle');
    }

    // Blink every few seconds while awake.
    if (now > blinkAt) {
      pet.classList.add('is-blinking');
      setTimeout(() => pet.classList.remove('is-blinking'), 140);
      blinkAt = now + 2200 + Math.random() * 3200;
    }

    // Eyes look toward the pointer.
    const lx = Math.max(-1, Math.min(1, (px - x) / 160));
    const ly = Math.max(-1, Math.min(1, (py - y) / 160));
    pupils.forEach((g) => g.setAttribute('transform', `translate(${(lx * 3.4).toFixed(2)} ${(ly * 2.6).toFixed(2)})`));
    face.setAttribute('transform', `translate(${(lx * 2).toFixed(2)} ${(ly * 1.4).toFixed(2)})`);

    const tilt = Math.max(-14, Math.min(14, vx / 28));
    const squash = Math.min(.08, Math.hypot(vx, vy) / 9000);
    lean.style.transform = `rotate(${tilt.toFixed(2)}deg) scale(${(1 + squash).toFixed(3)}, ${(1 - squash).toFixed(3)})`;
    pet.style.transform = `translate3d(${(x - s / 2).toFixed(1)}px, ${(y - s / 2).toFixed(1)}px, 0)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
