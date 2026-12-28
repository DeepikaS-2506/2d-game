// Core game loop, controls, collisions, rescue parade AI, and UI wiring for Wildlife Rescue.

(function () {
  const { WORLD_W, WORLD_H, ANIMAL_INFO, LEVELS, distToPolyline } = window.GameLevels;
  const { drawWorld, drawAnimalPortrait, drawRangerPortrait } = window.GameRenderer;
  const audio = window.RescueAudio;

  // DOM references
  const playAreaEl = document.getElementById('play-area');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const hud = document.getElementById('hud');
  const animalSlotsEl = document.getElementById('animal-slots');
  const stageNameEl = document.getElementById('stage-name');
  const stageLabelEl = document.getElementById('stage-label');
  const stageDotEl = document.querySelector('.stage-dot');
  const berryCountEl = document.getElementById('berry-count');
  const toastEl = document.getElementById('toast');
  const touchDpadEl = document.getElementById('touch-dpad');
  const gameOnlyBtns = document.querySelectorAll('.game-only');

  const titleOverlay = document.getElementById('title-overlay');
  const rangerEmblemCanvas = document.getElementById('ranger-emblem');
  const stagePickerEl = document.getElementById('stage-picker');
  const btnPlay = document.getElementById('btn-play');

  const helpOverlay = document.getElementById('help-overlay');
  const btnHelp = document.getElementById('btn-help');
  const btnHelpClose = document.getElementById('btn-help-close');

  const winOverlay = document.getElementById('win-overlay');
  const winStarsEl = document.getElementById('win-stars');
  const winTitleEl = document.getElementById('win-title');
  const winSubtitleEl = document.getElementById('win-subtitle');
  const winAnimalsEl = document.getElementById('win-animals');
  const statRescuedEl = document.getElementById('stat-rescued');
  const statBerriesEl = document.getElementById('stat-berries');
  const btnReplay = document.getElementById('btn-replay');
  const btnNext = document.getElementById('btn-next');

  const btnMute = document.getElementById('btn-mute');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');
  const btnRestart = document.getElementById('btn-restart');
  const btnHome = document.getElementById('btn-home');
  const btnWhistle = document.getElementById('btn-whistle');

  // Game state
  let currentLevelIdx = 0;
  let viewW = 960;
  let viewH = 580;
  let lastFrameAt = 0;
  let toastTimeout = null;
  let rescueTickAccum = 0;
  let helpOpen = false;

  const keys = new Set();
  const touchDirs = new Set();
  let isPointerDragging = false;

  const state = {
    mode: 'title', // 'title' | 'playing' | 'won'
    time: 0,
    level: LEVELS[0],
    ranger: {
      x: 315,
      y: 410,
      r: 18,
      speed: 0,
      facingX: 1,
      walkPhase: 0,
      waveTimer: 0,
    },
    moveTarget: null,
    animals: [],
    berries: [],
    particles: [],
    waves: [],
    butterflies: [],
    fireflies: [],
    compassTarget: null,
    compassIsSanctuary: false,
    camX: 0,
    camY: 0,
    camOffsetX: 0,
    camOffsetY: 0,
    viewScale: 1,
    hasMoved: false,
  };

  // ==================== HELPERS ====================

  function createAmbientLife(level) {
    const butterflyColors = ['#ffe066', '#ffb3c6', '#a8e6ff', '#fff8e8'];
    state.butterflies = Array.from({ length: 6 }, (_, i) => ({
      x: 160 + ((i * 217) % (WORLD_W - 320)),
      y: 120 + ((i * 151) % (WORLD_H - 240)),
      vx: Math.cos(i * 1.4) * 28,
      vy: Math.sin(i * 1.4) * 22,
      angle: 0,
      color: butterflyColors[i % butterflyColors.length],
      phase: i * 1.1,
      turnTimer: 1 + (i % 3),
    }));

    state.fireflies = level.theme === 'sunset'
      ? Array.from({ length: 18 }, (_, i) => ({
          x: 80 + ((i * 193) % (WORLD_W - 160)),
          y: 90 + ((i * 137) % (WORLD_H - 180)),
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 16,
          phase: Math.random() * Math.PI * 2,
        }))
      : [];
  }

  function setPlayingChrome(active) {
    hud.classList.toggle('hidden', !active);
    btnWhistle.classList.toggle('hidden', !active);
    touchDpadEl.classList.toggle('hidden', !active);
    gameOnlyBtns.forEach((el) => el.classList.toggle('hidden', !active));
  }

  function loadLevel(idx, keepTitle = false) {
    currentLevelIdx = ((idx % LEVELS.length) + LEVELS.length) % LEVELS.length;
    const level = LEVELS[currentLevelIdx];
    state.level = level;
    state.time = 0;
    state.moveTarget = null;
    state.particles = [];
    state.waves = [];
    state.hasMoved = false;
    rescueTickAccum = 0;

    state.ranger = {
      x: level.spawn.x,
      y: level.spawn.y,
      r: 18,
      speed: 0,
      facingX: 1,
      walkPhase: 0,
      waveTimer: 0,
    };

    state.animals = level.animals.map((a, i) => {
      const info = ANIMAL_INFO[a.type] || { label: 'Friend', name: 'Buddy' };
      return {
        id: i,
        type: a.type,
        label: info.label,
        name: info.name,
        x: a.x,
        y: a.y,
        homeX: a.x,
        homeY: a.y,
        safeX: level.sanctuary.x,
        safeY: level.sanctuary.y,
        status: 'injured', // 'injured' | 'following' | 'safe'
        rescueProgress: 0,
        pingTimer: 0,
        facingX: a.x < WORLD_W / 2 ? 1 : -1,
        speed: 0,
        phase: i * 1.45,
      };
    });

    state.berries = level.berries.map((b) => ({
      x: b.x,
      y: b.y,
      collected: false,
    }));

    createAmbientLife(level);
    computeCamera(true);
    updateHud();
    renderStagePicker();

    if (!keepTitle) {
      state.mode = 'playing';
      helpOpen = false;
      helpOverlay.classList.add('hidden');
      titleOverlay.classList.add('hidden');
      winOverlay.classList.add('hidden');
      setPlayingChrome(true);
      resize();
      showToast(`Rescue all ${state.animals.length} friends!`);
    } else {
      setPlayingChrome(false);
    }
  }

  function showToast(msg, duration = 2200) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    // Restart animation cleanly
    toastEl.style.animation = 'none';
    void toastEl.offsetWidth;
    toastEl.style.animation = '';
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, duration);
  }

  function updateMuteIcon() {
    if (audio.muted) {
      iconSoundOn.classList.add('hidden');
      iconSoundOff.classList.remove('hidden');
    } else {
      iconSoundOn.classList.remove('hidden');
      iconSoundOff.classList.add('hidden');
    }
  }

  function renderStagePicker() {
    stagePickerEl.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stage-pill' + (idx === currentLevelIdx ? ' selected' : '');
      btn.textContent = lvl.name;
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.playUiClick();
        loadLevel(idx, true);
      });
      stagePickerEl.appendChild(btn);
    });
  }

  function updateHud() {
    const level = state.level;
    const theme = window.GameLevels.THEMES[level.theme];
    stageNameEl.textContent = level.name;
    if (stageLabelEl) stageLabelEl.textContent = level.name;
    stageDotEl.style.background = theme.dotColor;

    // Berry counter
    const found = state.berries.filter((b) => b.collected).length;
    berryCountEl.textContent = `${found}/${state.berries.length}`;

    // Animal badge slots
    animalSlotsEl.innerHTML = '';
    state.animals.forEach((a) => {
      const slot = document.createElement('div');
      slot.className = `animal-slot ${a.status}`;
      slot.title = `${a.name} the ${a.label}`;

      const portrait = document.createElement('canvas');
      portrait.width = 64;
      portrait.height = 64;
      drawAnimalPortrait(portrait, a.type, {
        happy: a.status !== 'injured',
        injured: a.status === 'injured',
      });
      slot.appendChild(portrait);

      const badge = document.createElement('span');
      badge.className = 'animal-slot-badge';
      if (a.status === 'injured') badge.textContent = '!';
      else if (a.status === 'following') badge.textContent = '♥';
      else badge.textContent = '✓';
      slot.appendChild(badge);

      animalSlotsEl.appendChild(slot);
    });
  }

  // ==================== RESIZE & CAMERA ====================

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = playAreaEl.getBoundingClientRect();
    viewW = Math.max(240, Math.round(rect.width));
    viewH = Math.max(200, Math.round(rect.height));
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeCamera(true);
  }

  function computeCamera(instant = false) {
    // Keep characters chunky and readable on every screen size while filling the viewport.
    const coverScale = Math.max(viewW / WORLD_W, viewH / WORLD_H);
    const minReadableScale = viewW < 640 ? 0.88 : 0.78;
    const scale = Math.min(1.22, Math.max(coverScale, minReadableScale));
    state.viewScale = scale;

    const visibleW = viewW / scale;
    const visibleH = viewH / scale;

    let targetX = state.mode === 'title' ? WORLD_W / 2 - visibleW / 2 : state.ranger.x - visibleW / 2;
    let targetY = state.mode === 'title' ? WORLD_H / 2 - visibleH / 2 : state.ranger.y - visibleH / 2;

    if (visibleW >= WORLD_W) {
      targetX = (WORLD_W - visibleW) / 2;
    } else {
      targetX = Math.max(0, Math.min(WORLD_W - visibleW, targetX));
    }

    if (visibleH >= WORLD_H) {
      targetY = (WORLD_H - visibleH) / 2;
    } else {
      targetY = Math.max(0, Math.min(WORLD_H - visibleH, targetY));
    }

    state.camOffsetX = 0;
    state.camOffsetY = 0;

    if (instant) {
      state.camX = targetX;
      state.camY = targetY;
    } else {
      const k = 0.1;
      state.camX += (targetX - state.camX) * k;
      state.camY += (targetY - state.camY) * k;
    }
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx - state.camOffsetX) / state.viewScale + state.camX,
      y: (sy - state.camOffsetY) / state.viewScale + state.camY,
    };
  }

  // ==================== COLLISION & TERRAIN ====================

  function isOnBridge(x, y, pad = 6) {
    return state.level.bridges.some(
      (b) =>
        x >= b.x - b.w / 2 - pad &&
        x <= b.x + b.w / 2 + pad &&
        y >= b.y - b.h / 2 - pad &&
        y <= b.y + b.h / 2 + pad
    );
  }

  function isInWater(x, y, r = 0) {
    if (isOnBridge(x, y, 4)) return false;
    return state.level.water.some((w) => {
      if (w.kind === 'ellipse') {
        const rx = w.rx + r * 0.55;
        const ry = w.ry + r * 0.55;
        const dx = x - w.x;
        const dy = y - w.y;
        return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) < 1;
      }
      if (w.kind === 'stream') {
        return distToPolyline(x, y, w.points) < w.halfWidth + r * 0.55;
      }
      return false;
    });
  }

  function isInMud(x, y) {
    return state.level.mud.some((m) => {
      const dx = x - m.x;
      const dy = y - m.y;
      return (dx * dx) / (m.rx * m.rx) + (dy * dy) / (m.ry * m.ry) < 1;
    });
  }

  function getSurface(x, y) {
    if (isOnBridge(x, y, 0)) return 'bridge';
    if (isInMud(x, y)) return 'mud';
    const onPath = state.level.paths.some(
      (p) => distToPolyline(x, y, p.points) < p.width / 2
    );
    return onPath ? 'path' : 'grass';
  }

  function resolveObstacles(entity) {
    const pad = 38;
    entity.x = Math.max(pad, Math.min(WORLD_W - pad, entity.x));
    entity.y = Math.max(pad, Math.min(WORLD_H - pad, entity.y));

    for (const o of state.level.obstacles) {
      const minDist = entity.r + o.r * 0.85;
      const dx = entity.x - o.x;
      const dy = entity.y - o.y;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const ny = dist > 0.001 ? dy / dist : 0;
        entity.x = o.x + nx * minDist;
        entity.y = o.y + ny * minDist;
      }
    }

    // Sanctuary tent roof footprint (keep front rug fully walkable!)
    const sx = state.level.sanctuary.x;
    const sy = state.level.sanctuary.y - 8;
    const tentR = 38;
    const tdx = entity.x - sx;
    const tdy = entity.y - sy;
    const tDist = Math.hypot(tdx, tdy);
    if (tDist < tentR + entity.r * 0.4 && entity.y < sy + 16) {
      const nx = tDist > 0.001 ? tdx / tDist : 0;
      const ny = tDist > 0.001 ? tdy / tDist : 1;
      entity.x = sx + nx * (tentR + entity.r * 0.4);
      entity.y = sy + ny * (tentR + entity.r * 0.4);
    }
  }

  // ==================== PARTICLES & FX ====================

  function spawnBurst(x, y, count, kind, colors) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 45 + Math.random() * 90;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        gravity: kind === 'heart' ? -15 : 140,
        size: kind === 'heart' ? 7 + Math.random() * 4 : 5 + Math.random() * 4,
        color: colors[i % colors.length],
        kind,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
        life: 1,
        decay: 0.9 + Math.random() * 0.45,
      });
    }
  }

  function spawnConfetti(count = 42) {
    const colors = ['#ffe066', '#ff8c78', '#7be06c', '#7acfff', '#ffb3d9', '#fff8e8'];
    for (let i = 0; i < count; i++) {
      const spreadX = (Math.random() - 0.5) * 420;
      state.particles.push({
        x: state.level.sanctuary.x + spreadX,
        y: state.level.sanctuary.y - 60 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 140,
        vy: -60 - Math.random() * 140,
        gravity: 210,
        size: 8 + Math.random() * 5,
        color: colors[i % colors.length],
        kind: 'confetti',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        life: 1.5,
        decay: 0.45 + Math.random() * 0.25,
      });
    }
  }

  function triggerWhistle() {
    if (state.mode !== 'playing' || helpOpen) return;
    audio.unlock();
    audio.playWhistle();

    btnWhistle.classList.add('active');
    setTimeout(() => btnWhistle.classList.remove('active'), 180);
    state.ranger.waveTimer = 0.65;

    // Expanding golden ring from ranger
    state.waves.push({
      x: state.ranger.x,
      y: state.ranger.y - 10,
      radius: 18,
      maxRadius: 210,
      speed: 290,
      color: '#ffd859',
      life: 1,
    });

    // Nearest injured animal waves back with a cheerful reply & ping ring!
    let nearest = null;
    let bestDist = Infinity;
    state.animals.forEach((a) => {
      if (a.status === 'injured') {
        const d = Math.hypot(a.x - state.ranger.x, a.y - state.ranger.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = a;
        }
        // Gentle boost if standing right next to an injured friend
        if (d < 85) {
          a.rescueProgress = Math.min(1, a.rescueProgress + 0.35);
          spawnBurst(a.x, a.y - 18, 4, 'heart', ['#f47466', '#ffb3a7']);
        }
      }
    });

    if (nearest) {
      nearest.pingTimer = 1.4;
      audio.playAnimalReply();
      setTimeout(() => {
        if (state.mode !== 'playing' || nearest.status !== 'injured') return;
        state.waves.push({
          x: nearest.x,
          y: nearest.y - 8,
          radius: 14,
          maxRadius: 155,
          speed: 220,
          color: '#ff967a',
          life: 1,
        });
      }, 280);
    } else {
      // Cheerful parade reply from following animal friends!
      state.animals.forEach((a) => {
        if (a.status === 'following' || a.status === 'safe') {
          spawnBurst(a.x, a.y - 20, 2, 'heart', ['#f47466', '#ffe066']);
        }
      });
    }
  }

  // ==================== UPDATE LOOP ====================

  function update(dt) {
    state.time += dt;

    // Ambient butterflies
    state.butterflies.forEach((b) => {
      b.turnTimer -= dt;
      if (b.turnTimer <= 0) {
        b.turnTimer = 1.4 + Math.random() * 2.2;
        const ang = Math.atan2(b.vy, b.vx) + (Math.random() - 0.5) * 2.2;
        const spd = 24 + Math.random() * 20;
        b.vx = Math.cos(ang) * spd;
        b.vy = Math.sin(ang) * spd;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < 60 || b.x > WORLD_W - 60) b.vx *= -1;
      if (b.y < 60 || b.y > WORLD_H - 60) b.vy *= -1;
      b.angle = Math.atan2(b.vy, b.vx) * 0.25;
    });

    // Ambient fireflies
    state.fireflies.forEach((ff) => {
      ff.x += ff.vx * dt;
      ff.y += ff.vy * dt;
      if (ff.x < 50 || ff.x > WORLD_W - 50) ff.vx *= -1;
      if (ff.y < 50 || ff.y > WORLD_H - 50) ff.vy *= -1;
    });

    // Expanding whistle waves
    for (let i = state.waves.length - 1; i >= 0; i--) {
      const w = state.waves[i];
      w.radius += w.speed * dt;
      w.life = Math.max(0, 1 - w.radius / w.maxRadius);
      if (w.radius >= w.maxRadius) state.waves.splice(i, 1);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.rot += p.vrot * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    if (state.mode !== 'playing' || helpOpen) {
      computeCamera(false);
      return;
    }

    // 1. Ranger movement input (keyboard / touch D-pad / tap-to-walk)
    let ix = 0;
    let iy = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA') || touchDirs.has('left')) ix -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD') || touchDirs.has('right')) ix += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW') || touchDirs.has('up')) iy -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS') || touchDirs.has('down')) iy += 1;

    if (ix !== 0 || iy !== 0) {
      state.moveTarget = null;
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
    } else if (state.moveTarget) {
      const dx = state.moveTarget.x - state.ranger.x;
      const dy = state.moveTarget.y - state.ranger.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        ix = dx / dist;
        iy = dy / dist;
      } else {
        state.moveTarget = null;
      }
    }

    const inMud = isInMud(state.ranger.x, state.ranger.y);
    const moveSpeed = inMud ? 168 : 235;
    const prevX = state.ranger.x;
    const prevY = state.ranger.y;

    // Axis-separated movement so water edges & bridges slide effortlessly
    const nextX = state.ranger.x + ix * moveSpeed * dt;
    if (!isInWater(nextX, state.ranger.y, state.ranger.r)) {
      state.ranger.x = nextX;
    }
    const nextY = state.ranger.y + iy * moveSpeed * dt;
    if (!isInWater(state.ranger.x, nextY, state.ranger.r)) {
      state.ranger.y = nextY;
    }

    resolveObstacles(state.ranger);

    const movedDist = Math.hypot(state.ranger.x - prevX, state.ranger.y - prevY);
    state.ranger.speed = dt > 0 ? movedDist / dt : 0;

    if (Math.abs(ix) > 0.08) {
      state.ranger.facingX = ix;
    }

    if (state.ranger.waveTimer > 0) {
      state.ranger.waveTimer = Math.max(0, state.ranger.waveTimer - dt);
    }

    if (state.ranger.speed > 12) {
      state.ranger.walkPhase += dt * (inMud ? 4.2 : 6.2);
      const stepSurface = getSurface(state.ranger.x, state.ranger.y);
      audio.playStep(stepSurface);

      // Gentle soft footstep puffs behind the ranger's boots
      if (!inMud && Math.random() < 0.16) {
        state.particles.push({
          x: state.ranger.x + (Math.random() - 0.5) * 12,
          y: state.ranger.y + 13,
          vx: -ix * (18 + Math.random() * 14),
          vy: -12 - Math.random() * 10,
          gravity: 10,
          size: 3 + Math.random() * 2.5,
          color: stepSurface === 'path' ? 'rgba(235, 218, 178, 0.72)' : 'rgba(222, 244, 194, 0.65)',
          kind: 'dot',
          rot: 0,
          vrot: 0,
          life: 0.45,
          decay: 1.5,
        });
      }

      if (!state.hasMoved) {
        state.hasMoved = true;
      }

      if (inMud && Math.random() < 0.25) {
        state.particles.push({
          x: state.ranger.x + (Math.random() - 0.5) * 14,
          y: state.ranger.y + 12,
          vx: (Math.random() - 0.5) * 35,
          vy: -30 - Math.random() * 25,
          gravity: 160,
          size: 3.5,
          color: '#8e6540',
          kind: 'dot',
          rot: 0,
          vrot: 0,
          life: 0.5,
          decay: 1.4,
        });
      }
    }

    // 2. Collect Golden Berries
    let hudDirty = false;
    state.berries.forEach((b) => {
      if (b.collected) return;
      if (Math.hypot(state.ranger.x - b.x, state.ranger.y - b.y) < 38) {
        b.collected = true;
        hudDirty = true;
        audio.playBerry();
        spawnBurst(b.x, b.y, 8, 'star', ['#ffe066', '#ffb838', '#fff8d4']);
      }
    });

    // 3. Animal rescuing & joyful follow-the-leader parade
    let leader = state.ranger;
    let rescuedJustNow = false;

    state.animals.forEach((a) => {
      if (a.pingTimer > 0) a.pingTimer = Math.max(0, a.pingTimer - dt * 1.4);

      if (a.status === 'injured') {
        const d = Math.hypot(state.ranger.x - a.x, state.ranger.y - a.y);
        if (d < 78) {
          if (state.ranger.speed < 12 && Math.abs(a.x - state.ranger.x) > 4) {
            state.ranger.facingX = a.x - state.ranger.x;
          }
          a.rescueProgress = Math.min(1, a.rescueProgress + dt / 0.92);
          rescueTickAccum += dt;
          if (rescueTickAccum > 0.2) {
            rescueTickAccum = 0;
            audio.playRescueTick(a.rescueProgress);
            state.particles.push({
              x: a.x + (Math.random() - 0.5) * 28,
              y: a.y - 16,
              vx: (Math.random() - 0.5) * 22,
              vy: -55,
              gravity: -15,
              size: 6,
              color: '#f57668',
              kind: 'heart',
              rot: 0,
              vrot: 0,
              life: 0.9,
              decay: 1.2,
            });
          }

          if (a.rescueProgress >= 1) {
            a.status = 'following';
            hudDirty = true;
            rescuedJustNow = true;
            audio.playAnimalRescued();
            spawnBurst(a.x, a.y - 12, 10, 'heart', ['#f46f61', '#ffa399', '#ffe066']);
            showToast(`${a.name} the ${a.label} is safe with you!`);
          }
        } else {
          a.rescueProgress = Math.max(0, a.rescueProgress - dt * 0.45);
        }
        a.speed = 0;
      } else if (a.status === 'following') {
        const dx = leader.x - a.x;
        const dy = leader.y - a.y;
        const dist = Math.hypot(dx, dy);
        const followDist = 48;

        if (dist > followDist) {
          const spd = Math.min(265, Math.max(120, (dist - followDist) * 4.5));
          const step = spd * dt;
          a.x += (dx / dist) * step;
          a.y += (dy / dist) * step;
          a.speed = spd;
          a.facingX = dx;
        } else {
          a.speed = 0;
        }

        // Check if this animal has arrived back at the Sanctuary!
        const sDist = Math.hypot(a.x - state.level.sanctuary.x, a.y - (state.level.sanctuary.y + 18));
        const rangerAtTent =
          Math.hypot(state.ranger.x - state.level.sanctuary.x, state.ranger.y - (state.level.sanctuary.y + 18)) < 105;

        if (sDist < 96 || (rangerAtTent && dist < 130)) {
          a.status = 'safe';
          const safeIdx = state.animals.filter((other) => other.status === 'safe').length - 1;
          const angle = -0.3 + safeIdx * 0.65;
          const ringX = Math.cos(angle) * 76;
          const ringY = Math.sin(angle) * 40 + 48;
          a.safeX = Math.max(60, Math.min(WORLD_W - 60, state.level.sanctuary.x + ringX));
          a.safeY = Math.max(90, Math.min(WORLD_H - 60, state.level.sanctuary.y + ringY));
          hudDirty = true;
          audio.playSanctuaryDeliver();
          spawnBurst(a.x, a.y - 10, 9, 'star', ['#ffe066', '#8be072', '#fff8dc']);
          showToast(`${a.name} reached the Sanctuary!`);
        } else {
          leader = a;
        }
      } else if (a.status === 'safe') {
        // Gently hop to a cozy spot around the tent
        const dx = a.safeX - a.x;
        const dy = a.safeY - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          const step = Math.min(dist, 170 * dt);
          a.x += (dx / dist) * step;
          a.y += (dy / dist) * step;
          a.speed = 150;
          a.facingX = dx;
        } else {
          a.speed = 0;
          a.facingX = state.level.sanctuary.x >= a.x ? 1 : -1;
        }
      }
    });

    if (hudDirty) {
      updateHud();
    }

    // 4. Compass guidance (nearest injured friend, or Sanctuary once all remaining are following!)
    const injuredAnimals = state.animals.filter((a) => a.status === 'injured');
    const followingAnimals = state.animals.filter((a) => a.status === 'following');

    if (injuredAnimals.length > 0) {
      let best = injuredAnimals[0];
      let bestD = Infinity;
      injuredAnimals.forEach((a) => {
        const d = Math.hypot(a.x - state.ranger.x, a.y - state.ranger.y);
        if (d < bestD) {
          bestD = d;
          best = a;
        }
      });
      state.compassTarget = best;
      state.compassIsSanctuary = false;
    } else if (followingAnimals.length > 0) {
      state.compassTarget = {
        x: state.level.sanctuary.x,
        y: state.level.sanctuary.y + 18,
      };
      state.compassIsSanctuary = true;
      if (rescuedJustNow) {
        showToast('Lead everyone back to the Sanctuary tent!');
      }
    } else {
      state.compassTarget = null;
      state.compassIsSanctuary = false;
    }

    // 5. Check Win Condition
    if (state.animals.every((a) => a.status === 'safe')) {
      triggerWin();
    }

    computeCamera(false);
  }

  function triggerWin() {
    state.mode = 'won';
    state.moveTarget = null;
    audio.playWin();
    spawnConfetti(58);

    const totalBerries = state.berries.length;
    const foundBerries = state.berries.filter((b) => b.collected).length;
    const starsEarned = foundBerries === totalBerries ? 3 : foundBerries >= Math.ceil(totalBerries / 2) ? 2 : 1;

    // Render star SVGs
    winStarsEl.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const filled = i < starsEarned;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'win-star');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute(
        'd',
        'M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z'
      );
      path.setAttribute('fill', filled ? '#ffc93c' : '#e6d8bd');
      path.setAttribute('stroke', '#4a3525');
      path.setAttribute('stroke-width', '1.8');
      path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
      winStarsEl.appendChild(svg);
    }

    const isLast = currentLevelIdx === LEVELS.length - 1;
    winTitleEl.textContent = isLast ? 'Super Ranger!' : 'All Friends Safe!';
    winSubtitleEl.textContent = isLast
      ? 'You rescued every wildlife friend across all habitats!'
      : `Every animal in ${state.level.name} is resting happily.`;

    winAnimalsEl.innerHTML = '';
    state.animals.forEach((a) => {
      const chip = document.createElement('div');
      chip.className = 'win-animal-chip';
      const portrait = document.createElement('canvas');
      portrait.width = 68;
      portrait.height = 68;
      drawAnimalPortrait(portrait, a.type, { happy: true, injured: false });
      const label = document.createElement('span');
      label.textContent = a.name;
      chip.appendChild(portrait);
      chip.appendChild(label);
      winAnimalsEl.appendChild(chip);
    });

    statRescuedEl.textContent = `${state.animals.length}/${state.animals.length}`;
    statBerriesEl.textContent = `${foundBerries}/${totalBerries}`;
    btnNext.textContent = isLast ? 'Play Again' : 'Next Habitat';

    setTimeout(() => {
      if (state.mode === 'won') {
        winOverlay.classList.remove('hidden');
      }
    }, 650);
  }

  // ==================== MAIN LOOP ====================

  function frame(now) {
    if (!lastFrameAt) lastFrameAt = now;
    const dt = Math.min(0.05, (now - lastFrameAt) / 1000);
    lastFrameAt = now;

    update(dt);
    drawWorld(ctx, state, viewW, viewH);
    requestAnimationFrame(frame);
  }

  // ==================== INPUT EVENTS ====================

  window.addEventListener('resize', resize);

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    audio.unlock();
    keys.add(e.code);

    if (e.code === 'KeyH') {
      if (e.repeat) return;
      toggleHelp(!helpOpen);
      return;
    }

    if (e.code === 'Escape' && helpOpen) {
      toggleHelp(false);
      return;
    }

    if (e.code === 'Space' || e.code === 'Enter') {
      if (e.repeat) return;
      if (helpOpen) {
        toggleHelp(false);
      } else if (state.mode === 'title') {
        loadLevel(currentLevelIdx, false);
      } else if (state.mode === 'won' && e.code === 'Enter') {
        loadLevel((currentLevelIdx + 1) % LEVELS.length, false);
      } else if (state.mode === 'playing' && e.code === 'Space') {
        triggerWhistle();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  function setMoveTargetFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const worldPt = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    state.moveTarget = {
      x: Math.max(40, Math.min(WORLD_W - 40, worldPt.x)),
      y: Math.max(40, Math.min(WORLD_H - 40, worldPt.y)),
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'playing') return;
    audio.unlock();
    isPointerDragging = true;
    setMoveTargetFromEvent(e);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isPointerDragging || state.mode !== 'playing') return;
    setMoveTargetFromEvent(e);
  });

  window.addEventListener('pointerup', () => {
    isPointerDragging = false;
  });

  window.addEventListener('pointercancel', () => {
    isPointerDragging = false;
  });

  // Touch D-pad bindings
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    const start = (e) => {
      e.preventDefault();
      audio.unlock();
      touchDirs.add(dir);
      btn.classList.add('pressed');
    };
    const end = (e) => {
      e.preventDefault();
      touchDirs.delete(dir);
      btn.classList.remove('pressed');
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('pointerleave', end);
  });

  // Buttons
  btnPlay.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    loadLevel(currentLevelIdx, false);
  });

  btnMute.addEventListener('click', () => {
    audio.toggleMute();
    updateMuteIcon();
  });

  btnRestart.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    loadLevel(currentLevelIdx, false);
  });

  function toggleHelp(open) {
    helpOpen = open;
    helpOverlay.classList.toggle('hidden', !open);
    if (open) {
      keys.clear();
      touchDirs.clear();
      state.moveTarget = null;
      isPointerDragging = false;
    }
  }

  btnHelp.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    toggleHelp(!helpOpen);
  });

  btnHelpClose.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    toggleHelp(false);
  });

  btnHome.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    state.mode = 'title';
    helpOpen = false;
    helpOverlay.classList.add('hidden');
    setPlayingChrome(false);
    winOverlay.classList.add('hidden');
    titleOverlay.classList.remove('hidden');
    renderStagePicker();
    resize();
    computeCamera(true);
  });

  btnWhistle.addEventListener('click', triggerWhistle);

  btnReplay.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    loadLevel(currentLevelIdx, false);
  });

  btnNext.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    const nextIdx = (currentLevelIdx + 1) % LEVELS.length;
    loadLevel(nextIdx, false);
  });

  // ==================== BOOT ====================
  updateMuteIcon();
  drawRangerPortrait(rangerEmblemCanvas, 'wave');
  resize();
  loadLevel(0, true);
  requestAnimationFrame(frame);
})();
