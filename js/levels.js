// Handcrafted, kid-friendly habitat definitions for Wildlife Rescue.
// Every obstacle is placed with wide, comfortable clearance so paths never snag.

(function () {
  const WORLD_W = 1360;
  const WORLD_H = 820;

  const ANIMAL_INFO = {
    bunny: { label: 'Bunny', name: 'Pip', color: '#f3ede4' },
    fox: { label: 'Fox', name: 'Rusty', color: '#e67d39' },
    bluebird: { label: 'Bluebird', name: 'Sky', color: '#58b7e8' },
    deer: { label: 'Fawn', name: 'Clover', color: '#c88d55' },
    owl: { label: 'Owl', name: 'Hoot', color: '#9c7353' },
    turtle: { label: 'Turtle', name: 'Shelly', color: '#5b9e56' },
    duckling: { label: 'Duckling', name: 'Sunny', color: '#ffd84d' },
    bear: { label: 'Bear Cub', name: 'Honey', color: '#8f5e3b' },
  };

  const THEMES = {
    meadow: {
      grassBase: '#78c968',
      grassAlt: '#6db95e',
      grassEdge: '#5da64f',
      pathMain: '#ecd8aa',
      pathEdge: '#d4bb85',
      waterMain: '#5ec1e3',
      waterLight: '#8cdcf5',
      waterBank: '#cbb17b',
      foliage1: '#4aa34b',
      foliage2: '#5fba57',
      foliage3: '#3c8740',
      tintOverlay: null,
      fireflies: false,
      dotColor: '#62b850',
      flowerColors: ['#fff4a3', '#ff9eb5', '#ffffff', '#9fd9ff'],
    },
    woods: {
      grassBase: '#63b360',
      grassAlt: '#57a356',
      grassEdge: '#478b47',
      pathMain: '#e0c79b',
      pathEdge: '#c1a575',
      waterMain: '#4eaec9',
      waterLight: '#82d1e6',
      waterBank: '#a79570',
      foliage1: '#358047',
      foliage2: '#469b54',
      foliage3: '#2a6638',
      tintOverlay: 'rgba(255, 244, 210, 0.06)',
      fireflies: false,
      dotColor: '#3e9453',
      flowerColors: ['#fff1a8', '#d3a5ff', '#ffc2c2', '#e8ffe4'],
    },
    sunset: {
      grassBase: '#87be58',
      grassAlt: '#79ae4d',
      grassEdge: '#679440',
      pathMain: '#efd29d',
      pathEdge: '#d2ae74',
      waterMain: '#5cb2d4',
      waterLight: '#f6c88a',
      waterBank: '#c8a56f',
      foliage1: '#5f9a3e',
      foliage2: '#d9983c',
      foliage3: '#c46c37',
      tintOverlay: 'rgba(255, 176, 82, 0.14)',
      fireflies: true,
      dotColor: '#ee9b42',
      flowerColors: ['#ffe48a', '#ffb084', '#fff6dc', '#ff9fb8'],
    },
  };

  // Helper to generate subtle deterministic flowers and grass tufts without overlapping obstacles.
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);
    let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function distToPolyline(px, py, points) {
    let best = Infinity;
    for (let i = 0; i < points.length - 1; i++) {
      const d = pointToSegmentDist(px, py, points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
      if (d < best) best = d;
    }
    return best;
  }

  function buildDecorations(level, seed) {
    const rand = seededRandom(seed);
    const theme = THEMES[level.theme];
    const flowers = [];
    const tufts = [];
    const lilies = [];

    const isInWater = (x, y, pad = 20) =>
      level.water.some((w) => {
        if (w.kind === 'ellipse') {
          const rx = w.rx + pad;
          const ry = w.ry + pad;
          const dx = x - w.x;
          const dy = y - w.y;
          return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) < 1;
        }
        if (w.kind === 'stream') {
          return distToPolyline(x, y, w.points) < w.halfWidth + pad;
        }
        return false;
      });

    const isOnPath = (x, y, pad = 16) =>
      level.paths.some((p) => distToPolyline(x, y, p.points) < p.width / 2 + pad);

    const isBlocked = (x, y, pad = 16) => {
      if (Math.hypot(x - level.sanctuary.x, y - level.sanctuary.y) < 115) return true;
      return level.obstacles.some((o) => Math.hypot(x - o.x, y - o.y) < o.r + pad);
    };

    for (let i = 0; i < 65; i++) {
      const x = 60 + rand() * (WORLD_W - 120);
      const y = 60 + rand() * (WORLD_H - 120);
      if (isInWater(x, y, 24) || isOnPath(x, y, 18) || isBlocked(x, y, 14)) continue;
      flowers.push({
        x,
        y,
        r: 4.5 + rand() * 3.5,
        color: theme.flowerColors[Math.floor(rand() * theme.flowerColors.length)],
        phase: rand() * Math.PI * 2,
        petals: rand() > 0.45 ? 5 : 4,
      });
    }

    for (let i = 0; i < 55; i++) {
      const x = 50 + rand() * (WORLD_W - 100);
      const y = 50 + rand() * (WORLD_H - 100);
      if (isInWater(x, y, 18) || isOnPath(x, y, 10) || isBlocked(x, y, 12)) continue;
      tufts.push({
        x,
        y,
        size: 7 + rand() * 5,
        phase: rand() * Math.PI * 2,
      });
    }

    // Add a few cozy lily pads on water bodies away from bridges
    level.water.forEach((w) => {
      if (w.kind === 'ellipse') {
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2 + 0.4;
          const lx = w.x + Math.cos(ang) * w.rx * 0.55;
          const ly = w.y + Math.sin(ang) * w.ry * 0.55;
          lilies.push({ x: lx, y: ly, r: 10 + rand() * 4, rot: rand() * Math.PI * 2, blossom: i % 2 === 0 });
        }
      } else if (w.kind === 'stream') {
        for (let i = 0; i < w.points.length - 1; i++) {
          const mx = (w.points[i][0] + w.points[i + 1][0]) / 2 + (rand() - 0.5) * 35;
          const my = (w.points[i][1] + w.points[i + 1][1]) / 2 + (rand() - 0.5) * 35;
          const nearBridge = level.bridges.some(
            (b) => Math.abs(mx - b.x) < b.w / 2 + 30 && Math.abs(my - b.y) < b.h / 2 + 30
          );
          if (!nearBridge) {
            lilies.push({ x: mx, y: my, r: 10 + rand() * 4, rot: rand() * Math.PI * 2, blossom: i % 2 === 0 });
          }
        }
      }
    });

    return { flowers, tufts, lilies };
  }

  const RAW_LEVELS = [
    {
      id: 'meadow',
      name: 'Sunny Meadow',
      theme: 'meadow',
      sanctuary: { x: 200, y: 410 },
      spawn: { x: 315, y: 410 },
      paths: [
        { width: 86, points: [[195, 410], [390, 410], [510, 260], [510, 200]] },
        { width: 82, points: [[390, 410], [540, 410], [740, 410], [960, 340], [1110, 260]] },
        { width: 80, points: [[540, 410], [600, 595], [840, 625], [980, 625]] },
      ],
      water: [
        { kind: 'ellipse', x: 740, y: 410, rx: 104, ry: 82 },
      ],
      bridges: [
        { x: 740, y: 410, w: 238, h: 78, horizontal: true },
      ],
      mud: [
        { x: 470, y: 560, rx: 52, ry: 34 },
        { x: 960, y: 215, rx: 46, ry: 30 },
      ],
      animals: [
        { type: 'bunny', x: 515, y: 195 },
        { type: 'fox', x: 1125, y: 260 },
        { type: 'bluebird', x: 985, y: 630 },
      ],
      berries: [
        { x: 455, y: 315 },
        { x: 645, y: 190 },
        { x: 895, y: 365 },
        { x: 720, y: 625 },
        { x: 1135, y: 505 },
      ],
      obstacles: [
        // Cozy meadow border & framing trees
        { kind: 'tree', x: 95, y: 120, r: 34, variant: 0 },
        { kind: 'tree', x: 240, y: 95, r: 32, variant: 1 },
        { kind: 'tree', x: 370, y: 115, r: 28, variant: 0 },
        { kind: 'tree', x: 750, y: 105, r: 34, variant: 1 },
        { kind: 'tree', x: 910, y: 90, r: 32, variant: 0 },
        { kind: 'tree', x: 1120, y: 105, r: 36, variant: 1 },
        { kind: 'tree', x: 1275, y: 170, r: 36, variant: 0 },
        { kind: 'tree', x: 1280, y: 405, r: 34, variant: 1 },
        { kind: 'tree', x: 1245, y: 675, r: 36, variant: 0 },
        { kind: 'tree', x: 1125, y: 745, r: 32, variant: 1 },
        { kind: 'tree', x: 830, y: 745, r: 32, variant: 0 },
        { kind: 'tree', x: 390, y: 720, r: 36, variant: 1 },
        { kind: 'tree', x: 155, y: 700, r: 34, variant: 0 },
        { kind: 'tree', x: 90, y: 570, r: 30, variant: 1 },
        // Mid-ground friendly landmarks
        { kind: 'bush', x: 365, y: 270, r: 24 },
        { kind: 'bush', x: 640, y: 270, r: 22 },
        { kind: 'rock', x: 880, y: 505, r: 24 },
        { kind: 'bush', x: 1055, y: 430, r: 25 },
        { kind: 'rock', x: 290, y: 555, r: 22 },
        { kind: 'log', x: 625, y: 515, r: 24 },
      ],
    },
    {
      id: 'woods',
      name: 'Whispering Woods',
      theme: 'woods',
      sanctuary: { x: 195, y: 635 },
      spawn: { x: 305, y: 615 },
      paths: [
        { width: 82, points: [[195, 635], [370, 560], [380, 390], [360, 215]] },
        { width: 80, points: [[370, 560], [690, 560], [920, 595], [1115, 635]] },
        { width: 78, points: [[360, 215], [640, 240], [900, 230], [1135, 195]] },
        { width: 72, points: [[900, 230], [910, 440], [920, 595]] },
      ],
      water: [
        {
          kind: 'stream',
          halfWidth: 52,
          points: [[625, -20], [640, 240], [610, 410], [690, 560], [720, 840]],
        },
      ],
      bridges: [
        { x: 640, y: 240, w: 158, h: 82, horizontal: true },
        { x: 690, y: 560, w: 162, h: 82, horizontal: true },
      ],
      mud: [
        { x: 485, y: 405, rx: 46, ry: 30 },
        { x: 1055, y: 460, rx: 50, ry: 32 },
      ],
      animals: [
        { type: 'deer', x: 360, y: 205 },
        { type: 'owl', x: 1135, y: 195 },
        { type: 'turtle', x: 910, y: 435 },
        { type: 'bunny', x: 1120, y: 635 },
      ],
      berries: [
        { x: 365, y: 395 },
        { x: 520, y: 170 },
        { x: 895, y: 155 },
        { x: 1190, y: 385 },
        { x: 905, y: 675 },
        { x: 495, y: 695 },
      ],
      obstacles: [
        { kind: 'tree', x: 110, y: 120, r: 36, variant: 1 },
        { kind: 'tree', x: 240, y: 95, r: 34, variant: 0 },
        { kind: 'tree', x: 495, y: 95, r: 30, variant: 1 },
        { kind: 'tree', x: 790, y: 105, r: 34, variant: 0 },
        { kind: 'tree', x: 1015, y: 90, r: 34, variant: 1 },
        { kind: 'tree', x: 1260, y: 120, r: 36, variant: 0 },
        { kind: 'tree', x: 1280, y: 340, r: 35, variant: 1 },
        { kind: 'tree', x: 1270, y: 550, r: 34, variant: 0 },
        { kind: 'tree', x: 1220, y: 745, r: 34, variant: 1 },
        { kind: 'tree', x: 960, y: 750, r: 32, variant: 0 },
        { kind: 'tree', x: 420, y: 750, r: 34, variant: 1 },
        { kind: 'tree', x: 95, y: 340, r: 34, variant: 0 },
        { kind: 'tree', x: 95, y: 495, r: 32, variant: 1 },
        // Inner forest groves
        { kind: 'bush', x: 215, y: 295, r: 25 },
        { kind: 'rock', x: 225, y: 440, r: 24 },
        { kind: 'tree', x: 500, y: 320, r: 26, variant: 0 },
        { kind: 'mushroom', x: 450, y: 485, r: 18 },
        { kind: 'tree', x: 785, y: 360, r: 28, variant: 1 },
        { kind: 'bush', x: 1060, y: 315, r: 25 },
        { kind: 'rock', x: 790, y: 650, r: 24 },
        { kind: 'log', x: 1025, y: 545, r: 23 },
      ],
    },
    {
      id: 'sunset',
      name: 'Sunset Riverbank',
      theme: 'sunset',
      sanctuary: { x: 680, y: 145 },
      spawn: { x: 680, y: 248 },
      paths: [
        { width: 82, points: [[680, 155], [680, 260], [390, 260], [240, 225]] },
        { width: 82, points: [[680, 260], [970, 260], [1135, 235]] },
        { width: 82, points: [[390, 260], [390, 430], [390, 585], [260, 645]] },
        { width: 82, points: [[970, 260], [970, 430], [970, 585], [1110, 635]] },
        { width: 78, points: [[390, 585], [680, 665], [970, 585]] },
      ],
      water: [
        {
          kind: 'stream',
          halfWidth: 58,
          points: [[-20, 430], [390, 430], [680, 412], [970, 430], [1380, 430]],
        },
      ],
      bridges: [
        { x: 390, y: 430, w: 92, h: 170, horizontal: false },
        { x: 970, y: 430, w: 92, h: 170, horizontal: false },
      ],
      mud: [
        { x: 545, y: 560, rx: 46, ry: 28 },
        { x: 820, y: 315, rx: 44, ry: 26 },
      ],
      animals: [
        { type: 'duckling', x: 235, y: 220 },
        { type: 'fox', x: 1135, y: 230 },
        { type: 'bear', x: 255, y: 650 },
        { type: 'turtle', x: 680, y: 675 },
        { type: 'bluebird', x: 1115, y: 640 },
      ],
      berries: [
        { x: 495, y: 185 },
        { x: 865, y: 185 },
        { x: 185, y: 325 },
        { x: 1190, y: 320 },
        { x: 155, y: 555 },
        { x: 680, y: 545 },
        { x: 1200, y: 555 },
      ],
      obstacles: [
        { kind: 'tree', x: 100, y: 125, r: 36, variant: 1 },
        { kind: 'tree', x: 340, y: 105, r: 32, variant: 0 },
        { kind: 'tree', x: 1030, y: 105, r: 32, variant: 1 },
        { kind: 'tree', x: 1260, y: 130, r: 36, variant: 0 },
        { kind: 'tree', x: 110, y: 720, r: 36, variant: 0 },
        { kind: 'tree', x: 430, y: 745, r: 32, variant: 1 },
        { kind: 'tree', x: 925, y: 745, r: 32, variant: 0 },
        { kind: 'tree', x: 1255, y: 725, r: 36, variant: 1 },
        // Scenic rocks, bushes & logs
        { kind: 'bush', x: 525, y: 310, r: 23 },
        { kind: 'rock', x: 680, y: 325, r: 21 },
        { kind: 'bush', x: 815, y: 135, r: 22 },
        { kind: 'bush', x: 545, y: 135, r: 22 },
        { kind: 'rock', x: 245, y: 535, r: 22 },
        { kind: 'log', x: 1100, y: 530, r: 23 },
        { kind: 'bush', x: 825, y: 550, r: 22 },
        { kind: 'mushroom', x: 545, y: 695, r: 17 },
      ],
    },
  ];

  const LEVELS = RAW_LEVELS.map((lvl, idx) => ({
    ...lvl,
    decorations: buildDecorations(lvl, (idx + 1) * 9173),
  }));

  window.GameLevels = {
    WORLD_W,
    WORLD_H,
    ANIMAL_INFO,
    THEMES,
    LEVELS,
    distToPolyline,
  };
})();
