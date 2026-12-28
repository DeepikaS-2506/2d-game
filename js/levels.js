// Handcrafted, kid-friendly habitat definitions for Wildlife Rescue.
// Rich colourful forest scenery with guaranteed-clear navigable paths and bridges.

(function () {
  const WORLD_W = 1360;
  const WORLD_H = 820;

  const ANIMAL_INFO = {
    bunny: { label: 'Rabbit', name: 'Pip', color: '#f3ede4' },
    fox: { label: 'Fox', name: 'Rusty', color: '#e67d39' },
    bluebird: { label: 'Bird', name: 'Sky', color: '#58b7e8' },
    deer: { label: 'Deer', name: 'Clover', color: '#c88d55' },
    owl: { label: 'Owl', name: 'Hoot', color: '#9c7353' },
    turtle: { label: 'Turtle', name: 'Shelly', color: '#5b9e56' },
    duckling: { label: 'Duckling', name: 'Sunny', color: '#ffd84d' },
    bear: { label: 'Bear Cub', name: 'Honey', color: '#8f5e3b' },
  };

  const THEMES = {
    meadow: {
      grassBase: '#6ec765',
      grassAlt: '#5fb759',
      grassBright: '#8ed96e',
      grassEdge: '#48934b',
      grassDeep: '#3a7a42',
      pathMain: '#f1deb0',
      pathMid: '#e6cd93',
      pathEdge: '#c8ac72',
      waterBank: '#cbb27c',
      waterMoss: '#71ad56',
      waterShallow: '#6ed5e3',
      waterMain: '#47b8d8',
      waterDeep: '#2e93be',
      waterLight: '#c7f7ff',
      foliage1: '#3fa24b',
      foliage2: '#63c75a',
      foliage3: '#2f7f43',
      pine1: '#2e7d5d',
      pine2: '#42a173',
      pine3: '#1f5e48',
      blossom1: '#f58fb0',
      blossom2: '#ffb8cf',
      blossom3: '#fff0f5',
      golden1: '#e6a532',
      golden2: '#ffd059',
      golden3: '#ffeda0',
      sunRay: 'rgba(255, 250, 200, 0.14)',
      petalColor: '#ffc6d8',
      tintOverlay: null,
      fireflies: false,
      dotColor: '#62b850',
      flowerSpecs: [
        { kind: 'daisy', color: '#ffffff', center: '#ffc93c' },
        { kind: 'tulip', color: '#ff7fa3', center: '#ffd166' },
        { kind: 'bluebell', color: '#78bfff', center: '#e6f6ff' },
        { kind: 'poppy', color: '#ff8a5c', center: '#4a3525' },
        { kind: 'daisy', color: '#ffe570', center: '#e88b2e' },
        { kind: 'lavender', color: '#b78ef5', center: '#ede2ff' },
      ],
    },
    woods: {
      grassBase: '#58b062',
      grassAlt: '#4b9e56',
      grassBright: '#78cb6d',
      grassEdge: '#397d49',
      grassDeep: '#2c633b',
      pathMain: '#e5cf9f',
      pathMid: '#d6ba84',
      pathEdge: '#b39562',
      waterBank: '#ab9972',
      waterMoss: '#5b9e58',
      waterShallow: '#68ced8',
      waterMain: '#3da6c4',
      waterDeep: '#257da3',
      waterLight: '#bdf6ff',
      foliage1: '#31894d',
      foliage2: '#55b560',
      foliage3: '#23663d',
      pine1: '#236b59',
      pine2: '#379276',
      pine3: '#184e42',
      blossom1: '#ea86c2',
      blossom2: '#f8b4de',
      blossom3: '#fff0fb',
      golden1: '#d99832',
      golden2: '#f7c54e',
      golden3: '#ffe899',
      sunRay: 'rgba(244, 255, 200, 0.12)',
      petalColor: '#f7c2e2',
      tintOverlay: 'rgba(255, 248, 214, 0.05)',
      fireflies: true,
      dotColor: '#3e9453',
      flowerSpecs: [
        { kind: 'bluebell', color: '#78c9ff', center: '#dff5ff' },
        { kind: 'lavender', color: '#c496ff', center: '#f3e7ff' },
        { kind: 'tulip', color: '#ff96ad', center: '#ffe694' },
        { kind: 'daisy', color: '#fff7d1', center: '#f2a93b' },
        { kind: 'poppy', color: '#ff9966', center: '#4a3525' },
        { kind: 'daisy', color: '#a8ffd9', center: '#ffe169' },
      ],
    },
    sunset: {
      grassBase: '#7bb556',
      grassAlt: '#6aa149',
      grassBright: '#a2cf62',
      grassEdge: '#54823b',
      grassDeep: '#416630',
      pathMain: '#f2d39c',
      pathMid: '#e3be80',
      pathEdge: '#bf985c',
      waterBank: '#c9a46d',
      waterMoss: '#739f49',
      waterShallow: '#7ec9d4',
      waterMain: '#4ca6c4',
      waterDeep: '#33759e',
      waterLight: '#ffe3ad',
      foliage1: '#4d9242',
      foliage2: '#75b84f',
      foliage3: '#376d34',
      pine1: '#356b4d',
      pine2: '#4d8d62',
      pine3: '#254f39',
      blossom1: '#f0837d',
      blossom2: '#ffb0a3',
      blossom3: '#ffe8d8',
      golden1: '#e0832f',
      golden2: '#ffba42',
      golden3: '#ffe88a',
      sunRay: 'rgba(255, 208, 128, 0.16)',
      petalColor: '#ffd1a8',
      tintOverlay: 'rgba(255, 168, 76, 0.11)',
      fireflies: true,
      dotColor: '#ee9b42',
      flowerSpecs: [
        { kind: 'poppy', color: '#ff7d5c', center: '#4a3525' },
        { kind: 'daisy', color: '#ffe882', center: '#db7a24' },
        { kind: 'tulip', color: '#ff96b0', center: '#fff0a8' },
        { kind: 'daisy', color: '#fff4d6', center: '#f2a134' },
        { kind: 'lavender', color: '#d09cff', center: '#fae8ff' },
      ],
    },
  };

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
    const ferns = [];
    const lilies = [];
    const reeds = [];
    const riverStones = [];
    const pebbles = [];
    const cloverPatches = [];
    const hills = [];
    const sunPools = [];
    const fairyRings = [];
    const fish = [];
    const grassSpecks = [];

    const nearBridge = (x, y, pad = 28) =>
      level.bridges.some(
        (b) => Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(y - b.y) < b.h / 2 + pad
      );

    const waterSignedDist = (x, y) => {
      let best = Infinity;
      level.water.forEach((w) => {
        if (w.kind === 'ellipse') {
          const nx = (x - w.x) / w.rx;
          const ny = (y - w.y) / w.ry;
          const d = (Math.hypot(nx, ny) - 1) * Math.min(w.rx, w.ry);
          if (d < best) best = d;
        } else if (w.kind === 'stream') {
          const d = distToPolyline(x, y, w.points) - w.halfWidth;
          if (d < best) best = d;
        }
      });
      return best;
    };

    const isInWater = (x, y, pad = 20) => waterSignedDist(x, y) < pad;

    const isOnPath = (x, y, pad = 16) =>
      level.paths.some((p) => distToPolyline(x, y, p.points) < p.width / 2 + pad);

    const isBlocked = (x, y, pad = 16) => {
      if (Math.hypot(x - level.sanctuary.x, y - level.sanctuary.y) < 110) return true;
      if (level.animals.some((a) => Math.hypot(x - a.x, y - a.y) < 42)) return true;
      return level.obstacles.some((o) => Math.hypot(x - o.x, y - o.y) < o.r + pad);
    };

    // Soft contoured meadow hills & sunlit terraces
    for (let i = 0; i < 12; i++) {
      hills.push({
        x: 90 + rand() * (WORLD_W - 180),
        y: 80 + rand() * (WORLD_H - 160),
        rx: 120 + rand() * 140,
        ry: 65 + rand() * 90,
        rot: (rand() - 0.5) * 0.7,
        bright: i % 2 === 0,
      });
    }

    // Soft golden sunlight clearings dappled across the ground
    for (let i = 0; i < 7; i++) {
      sunPools.push({
        x: 160 + rand() * (WORLD_W - 320),
        y: 130 + rand() * (WORLD_H - 260),
        rx: 95 + rand() * 85,
        ry: 55 + rand() * 50,
        rot: -0.25 + rand() * 0.3,
      });
    }

    // Subtle painterly grass brush flecks baked onto the terrain canvas
    for (let i = 0; i < 480; i++) {
      const x = 18 + rand() * (WORLD_W - 36);
      const y = 18 + rand() * (WORLD_H - 36);
      if (isInWater(x, y, 8) || isOnPath(x, y, 4)) continue;
      grassSpecks.push({
        x,
        y,
        h: 5 + rand() * 7,
        lean: (rand() - 0.5) * 5,
        light: rand() > 0.45,
      });
    }

    // Clover patches near lush meadow corners
    for (let i = 0; i < 24; i++) {
      const x = 70 + rand() * (WORLD_W - 140);
      const y = 70 + rand() * (WORLD_H - 140);
      if (isInWater(x, y, 22) || isOnPath(x, y, 14) || isBlocked(x, y, 6)) continue;
      cloverPatches.push({ x, y, r: 16 + rand() * 14, count: 4 + Math.floor(rand() * 4), seed: rand() * 10 });
    }

    // Pebbles & stepping accents bordering dirt paths
    level.paths.forEach((p) => {
      for (let i = 0; i < p.points.length - 1; i++) {
        const ax = p.points[i][0];
        const ay = p.points[i][1];
        const bx = p.points[i + 1][0];
        const by = p.points[i + 1][1];
        const segLen = Math.hypot(bx - ax, by - ay);
        const steps = Math.max(3, Math.floor(segLen / 46));
        const nx = -(by - ay) / (segLen || 1);
        const ny = (bx - ax) / (segLen || 1);

        for (let s = 0; s < steps; s++) {
          const t = (s + rand() * 0.7) / steps;
          const side = rand() > 0.5 ? 1 : -1;
          const off = (p.width / 2 - 6) + (rand() - 0.35) * 14;
          const px = ax + (bx - ax) * t + nx * side * off;
          const py = ay + (by - ay) * t + ny * side * off;
          if (isInWater(px, py, 10) || nearBridge(px, py, 16)) continue;
          pebbles.push({
            x: px,
            y: py,
            rx: 4 + rand() * 5.5,
            ry: 3 + rand() * 3.5,
            rot: rand() * Math.PI,
            shade: rand(),
          });
        }
      }
    });

    // Colourful flower clusters (multi-species, strictly clear of walking paths!)
    for (let i = 0; i < 52; i++) {
      const cx = 60 + rand() * (WORLD_W - 120);
      const cy = 60 + rand() * (WORLD_H - 120);
      if (isInWater(cx, cy, 26) || isOnPath(cx, cy, 24) || isBlocked(cx, cy, 18)) continue;
      const spec = theme.flowerSpecs[Math.floor(rand() * theme.flowerSpecs.length)];
      const clusterSize = 2 + Math.floor(rand() * 3);
      for (let k = 0; k < clusterSize; k++) {
        const fx = cx + (rand() - 0.5) * 32;
        const fy = cy + (rand() - 0.5) * 24;
        if (isInWater(fx, fy, 18) || isOnPath(fx, fy, 16) || isBlocked(fx, fy, 8)) continue;
        flowers.push({
          x: fx,
          y: fy,
          r: 5.2 + rand() * 3.4,
          kind: spec.kind,
          color: spec.color,
          center: spec.center,
          phase: rand() * Math.PI * 2,
          scale: 0.85 + rand() * 0.35,
        });
      }
    }

    // Lush swaying grass tufts
    for (let i = 0; i < 72; i++) {
      const x = 48 + rand() * (WORLD_W - 96);
      const y = 48 + rand() * (WORLD_H - 96);
      if (isInWater(x, y, 16) || isOnPath(x, y, 8) || isBlocked(x, y, 8)) continue;
      tufts.push({
        x,
        y,
        size: 8 + rand() * 6,
        phase: rand() * Math.PI * 2,
      });
    }

    // Woodland fern fans near trees and damp river edges
    level.obstacles.forEach((o) => {
      if (o.kind !== 'tree') return;
      const count = 2 + (rand() > 0.45 ? 1 : 0);
      for (let k = 0; k < count; k++) {
        const ang = rand() * Math.PI * 2;
        const dist = o.r * 0.9 + 12 + rand() * 14;
        const fx = o.x + Math.cos(ang) * dist;
        const fy = o.y + Math.sin(ang) * dist * 0.72 + 12;
        if (fx < 30 || fx > WORLD_W - 30 || fy < 30 || fy > WORLD_H - 30) continue;
        if (isInWater(fx, fy, 14) || isOnPath(fx, fy, 8)) continue;
        ferns.push({
          x: fx,
          y: fy,
          size: 13 + rand() * 8,
          phase: rand() * Math.PI * 2,
          flip: rand() > 0.5 ? 1 : -1,
        });
      }
    });

    // Little fairy mushroom rings tucked in quiet grass clearings
    for (let i = 0; i < 2; i++) {
      for (let attempt = 0; attempt < 25; attempt++) {
        const rx = 140 + rand() * (WORLD_W - 280);
        const ry = 130 + rand() * (WORLD_H - 260);
        if (isInWater(rx, ry, 45) || isOnPath(rx, ry, 34) || isBlocked(rx, ry, 34)) continue;
        fairyRings.push({ x: rx, y: ry, r: 22 + rand() * 8, count: 5 + Math.floor(rand() * 2) });
        break;
      }
    }

    // Water shoreline cattail reeds, smooth river stones, lilies, and swimming koi fish!
    const fishPalette = ['#ff8547', '#ffd159', '#ff6e78', '#fff4e0'];
    level.water.forEach((w) => {
      if (w.kind === 'ellipse') {
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2 + 0.45;
          const lx = w.x + Math.cos(ang) * w.rx * 0.58;
          const ly = w.y + Math.sin(ang) * w.ry * 0.58;
          if (!nearBridge(lx, ly, 16)) {
            lilies.push({
              x: lx,
              y: ly,
              r: 10 + rand() * 4.5,
              rot: rand() * Math.PI * 2,
              blossom: i % 2 === 0,
              blossomColor: i % 4 === 0 ? '#ffc4da' : '#fff2b2',
            });
          }
        }
        // Reeds around top & bottom curves
        [0.95, 1.35, 1.85, 2.2, 4.1, 4.5, 5.0, 5.35].forEach((ang) => {
          const rx = w.x + Math.cos(ang) * (w.rx + 4);
          const ry = w.y + Math.sin(ang) * (w.ry + 4);
          if (!nearBridge(rx, ry, 18)) {
            reeds.push({ x: rx, y: ry, stalks: 3 + Math.floor(rand() * 2), phase: rand() * Math.PI * 2, cattail: rand() > 0.35 });
          }
        });
        // Smooth edge stones
        [0.75, 2.45, 3.85, 5.55].forEach((ang) => {
          const sx = w.x + Math.cos(ang) * (w.rx - 4);
          const sy = w.y + Math.sin(ang) * (w.ry - 4);
          if (!nearBridge(sx, sy, 20)) {
            riverStones.push({ x: sx, y: sy, r: 9 + rand() * 5, phase: rand() * Math.PI * 2 });
          }
        });
        // Swimming koi fish circling gently in the pond
        for (let i = 0; i < 3; i++) {
          fish.push({
            kind: 'ellipse',
            cx: w.x,
            cy: w.y,
            rx: w.rx * (0.36 + i * 0.14),
            ry: w.ry * (0.36 + i * 0.14),
            angle: i * 2.1,
            speed: (0.32 + rand() * 0.2) * (i % 2 === 0 ? 1 : -1),
            color: fishPalette[i % fishPalette.length],
            size: 7.5 + rand() * 2.5,
          });
        }
      } else if (w.kind === 'stream') {
        for (let i = 0; i < w.points.length - 1; i++) {
          const ax = w.points[i][0];
          const ay = w.points[i][1];
          const bx = w.points[i + 1][0];
          const by = w.points[i + 1][1];
          const segLen = Math.hypot(bx - ax, by - ay);
          const nx = -(by - ay) / (segLen || 1);
          const ny = (bx - ax) / (segLen || 1);

          // Lily pads along stream segments
          const lCount = Math.max(1, Math.floor(segLen / 160));
          for (let k = 0; k < lCount; k++) {
            const t = (k + 0.35 + rand() * 0.3) / lCount;
            const side = (rand() - 0.5) * w.halfWidth * 0.72;
            const lx = ax + (bx - ax) * t + nx * side;
            const ly = ay + (by - ay) * t + ny * side;
            if (lx > 40 && lx < WORLD_W - 40 && ly > 40 && ly < WORLD_H - 40 && !nearBridge(lx, ly, 26)) {
              lilies.push({
                x: lx,
                y: ly,
                r: 10 + rand() * 4,
                rot: rand() * Math.PI * 2,
                blossom: rand() > 0.4,
                blossomColor: rand() > 0.5 ? '#ffc4da' : '#fff0b3',
              });
            }
          }

          // Reeds and smooth shoreline pebbles on both river banks
          const rCount = Math.max(2, Math.floor(segLen / 105));
          for (let k = 0; k < rCount; k++) {
            const t = (k + 0.2 + rand() * 0.6) / rCount;
            const side = k % 2 === 0 ? 1 : -1;
            const rx = ax + (bx - ax) * t + nx * side * (w.halfWidth + 5);
            const ry = ay + (by - ay) * t + ny * side * (w.halfWidth + 5);
            if (rx < 28 || rx > WORLD_W - 28 || ry < 28 || ry > WORLD_H - 28) continue;
            if (nearBridge(rx, ry, 28) || isOnPath(rx, ry, 14)) continue;
            if (rand() > 0.38) {
              reeds.push({ x: rx, y: ry, stalks: 3 + Math.floor(rand() * 2), phase: rand() * Math.PI * 2, cattail: rand() > 0.3 });
            } else {
              riverStones.push({ x: rx - nx * side * 8, y: ry - ny * side * 8, r: 9 + rand() * 5, phase: rand() * Math.PI * 2 });
            }
          }

          // Swimming koi fish gliding along each stream stretch
          const fCount = segLen > 240 ? 2 : 1;
          for (let k = 0; k < fCount; k++) {
            fish.push({
              kind: 'segment',
              ax,
              ay,
              bx,
              by,
              lane: (rand() - 0.5) * w.halfWidth * 0.78,
              nx,
              ny,
              t: rand(),
              speed: (0.09 + rand() * 0.06) * (k % 2 === 0 ? 1 : -1),
              color: fishPalette[Math.floor(rand() * fishPalette.length)],
              size: 7 + rand() * 2.5,
            });
          }
        }
      }
    });

    return {
      hills,
      sunPools,
      grassSpecks,
      cloverPatches,
      pebbles,
      flowers,
      tufts,
      ferns,
      fairyRings,
      lilies,
      reeds,
      riverStones,
      fish,
    };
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
        {
          kind: 'stream',
          halfWidth: 48,
          points: [[760, -20], [740, 210], [740, 410], [795, 625], [830, 840]],
        },
      ],
      bridges: [
        { x: 740, y: 410, w: 162, h: 82, horizontal: true },
        { x: 795, y: 625, w: 166, h: 80, horizontal: true },
      ],
      mud: [
        { x: 470, y: 560, rx: 46, ry: 30 },
        { x: 960, y: 215, rx: 42, ry: 28 },
      ],
      animals: [
        { type: 'bunny', x: 515, y: 195 },
        { type: 'deer', x: 1125, y: 260 },
        { type: 'bluebird', x: 985, y: 630 },
      ],
      berries: [
        { x: 455, y: 315 },
        { x: 635, y: 195 },
        { x: 915, y: 355 },
        { x: 645, y: 610 },
        { x: 1135, y: 505 },
      ],
      props: [
        { kind: 'signpost', x: 452, y: 478 },
        { kind: 'birdhouse', x: 280, y: 295 },
        { kind: 'lantern', x: 128, y: 482 },
        { kind: 'signpost', x: 915, y: 425 },
      ],
      obstacles: [
        // Colourful mixed forest framing (oak, blossom, golden birch & pine — all well clear of paths & river!)
        { kind: 'tree', x: 95, y: 120, r: 34, variant: 0, treeStyle: 'oak' },
        { kind: 'tree', x: 240, y: 95, r: 32, variant: 1, treeStyle: 'blossom' },
        { kind: 'tree', x: 380, y: 100, r: 30, variant: 0, treeStyle: 'golden' },
        { kind: 'tree', x: 625, y: 88, r: 30, variant: 1, treeStyle: 'pine' },
        { kind: 'tree', x: 895, y: 92, r: 32, variant: 0, treeStyle: 'blossom' },
        { kind: 'tree', x: 1110, y: 100, r: 34, variant: 1, treeStyle: 'oak' },
        { kind: 'tree', x: 1275, y: 165, r: 34, variant: 0, treeStyle: 'golden' },
        { kind: 'tree', x: 1280, y: 385, r: 34, variant: 1, treeStyle: 'blossom' },
        { kind: 'tree', x: 1245, y: 665, r: 34, variant: 0, treeStyle: 'pine' },
        { kind: 'tree', x: 1110, y: 748, r: 32, variant: 1, treeStyle: 'golden' },
        { kind: 'tree', x: 960, y: 748, r: 30, variant: 0, treeStyle: 'oak' },
        { kind: 'tree', x: 540, y: 745, r: 32, variant: 1, treeStyle: 'golden' },
        { kind: 'tree', x: 365, y: 725, r: 34, variant: 0, treeStyle: 'blossom' },
        { kind: 'tree', x: 150, y: 695, r: 34, variant: 1, treeStyle: 'pine' },
        { kind: 'tree', x: 88, y: 560, r: 30, variant: 0, treeStyle: 'golden' },
        { kind: 'tree', x: 105, y: 265, r: 30, variant: 1, treeStyle: 'blossom' },
        { kind: 'tree', x: 1265, y: 530, r: 32, variant: 0, treeStyle: 'oak' },
        // Colourful berry bushes, mossy rocks & cozy logs tucked safely away from paths & river
        { kind: 'bush', x: 230, y: 225, r: 22, berryColor: '#69baff' },
        { kind: 'bush', x: 350, y: 245, r: 22, berryColor: '#ff6f8a' },
        { kind: 'bush', x: 635, y: 285, r: 20, berryColor: '#ffb838' },
        { kind: 'bush', x: 1065, y: 455, r: 24, berryColor: '#c48aff' },
        { kind: 'bush', x: 1175, y: 395, r: 22, berryColor: '#ff7b54' },
        { kind: 'bush', x: 255, y: 630, r: 22, berryColor: '#ff7096' },
        { kind: 'bush', x: 675, y: 735, r: 20, berryColor: '#ffb838' },
        { kind: 'rock', x: 195, y: 550, r: 20 },
        { kind: 'rock', x: 330, y: 565, r: 21 },
        { kind: 'rock', x: 878, y: 500, r: 20 },
        { kind: 'rock', x: 1035, y: 155, r: 21 },
        { kind: 'rock', x: 1165, y: 605, r: 21 },
        { kind: 'log', x: 460, y: 660, r: 22 },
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
        { x: 485, y: 405, rx: 44, ry: 28 },
        { x: 1055, y: 460, rx: 46, ry: 30 },
      ],
      animals: [
        { type: 'fox', x: 360, y: 205 },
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
      props: [
        { kind: 'lantern', x: 268, y: 530 },
        { kind: 'signpost', x: 455, y: 482 },
        { kind: 'birdhouse', x: 825, y: 308 },
        { kind: 'lantern', x: 978, y: 520 },
      ],
      obstacles: [
        { kind: 'tree', x: 110, y: 120, r: 34, variant: 1, treeStyle: 'pine' },
        { kind: 'tree', x: 240, y: 95, r: 32, variant: 0, treeStyle: 'blossom' },
        { kind: 'tree', x: 495, y: 95, r: 30, variant: 1, treeStyle: 'golden' },
        { kind: 'tree', x: 790, y: 100, r: 32, variant: 0, treeStyle: 'pine' },
        { kind: 'tree', x: 1015, y: 90, r: 32, variant: 1, treeStyle: 'oak' },
        { kind: 'tree', x: 1260, y: 120, r: 34, variant: 0, treeStyle: 'blossom' },
        { kind: 'tree', x: 1280, y: 340, r: 34, variant: 1, treeStyle: 'pine' },
        { kind: 'tree', x: 1270, y: 550, r: 32, variant: 0, treeStyle: 'golden' },
        { kind: 'tree', x: 1220, y: 745, r: 34, variant: 1, treeStyle: 'oak' },
        { kind: 'tree', x: 965, y: 752, r: 32, variant: 0, treeStyle: 'blossom' },
        { kind: 'tree', x: 420, y: 750, r: 34, variant: 1, treeStyle: 'pine' },
        { kind: 'tree', x: 95, y: 340, r: 34, variant: 0, treeStyle: 'golden' },
        { kind: 'tree', x: 95, y: 495, r: 32, variant: 1, treeStyle: 'oak' },
        // Inner forest groves (placed well clear of paths & stream!)
        { kind: 'bush', x: 215, y: 295, r: 23, berryColor: '#c48aff' },
        { kind: 'rock', x: 225, y: 440, r: 22 },
        { kind: 'tree', x: 495, y: 332, r: 24, variant: 0, treeStyle: 'oak' },
        { kind: 'mushroom', x: 472, y: 475, r: 17 },
        { kind: 'tree', x: 785, y: 365, r: 26, variant: 1, treeStyle: 'blossom' },
        { kind: 'bush', x: 1065, y: 315, r: 24, berryColor: '#ff7096' },
        { kind: 'bush', x: 1185, y: 270, r: 21, berryColor: '#ffd15c' },
        { kind: 'bush', x: 230, y: 740, r: 21, berryColor: '#69baff' },
        { kind: 'rock', x: 810, y: 695, r: 22 },
        { kind: 'rock', x: 1180, y: 480, r: 21 },
        { kind: 'log', x: 1055, y: 525, r: 21 },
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
        { x: 545, y: 560, rx: 44, ry: 26 },
        { x: 820, y: 315, rx: 42, ry: 25 },
      ],
      animals: [
        { type: 'duckling', x: 235, y: 220 },
        { type: 'deer', x: 1135, y: 230 },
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
      props: [
        { kind: 'lantern', x: 598, y: 165 },
        { kind: 'lantern', x: 762, y: 165 },
        { kind: 'signpost', x: 465, y: 325 },
        { kind: 'birdhouse', x: 888, y: 516 },
      ],
      obstacles: [
        { kind: 'tree', x: 100, y: 120, r: 34, variant: 1, treeStyle: 'golden' },
        { kind: 'tree', x: 340, y: 98, r: 32, variant: 0, treeStyle: 'blossom' },
        { kind: 'tree', x: 1030, y: 98, r: 32, variant: 1, treeStyle: 'golden' },
        { kind: 'tree', x: 1260, y: 125, r: 34, variant: 0, treeStyle: 'oak' },
        { kind: 'tree', x: 110, y: 725, r: 34, variant: 0, treeStyle: 'pine' },
        { kind: 'tree', x: 430, y: 745, r: 32, variant: 1, treeStyle: 'golden' },
        { kind: 'tree', x: 925, y: 745, r: 32, variant: 0, treeStyle: 'blossom' },
        { kind: 'tree', x: 1255, y: 725, r: 34, variant: 1, treeStyle: 'pine' },
        // Scenic rocks, bushes & logs well clear of walking paths & river
        { kind: 'bush', x: 585, y: 525, r: 20, berryColor: '#ff7b54' },
        { kind: 'rock', x: 815, y: 730, r: 20 },
        { kind: 'bush', x: 825, y: 120, r: 21, berryColor: '#ffd15c' },
        { kind: 'bush', x: 535, y: 120, r: 21, berryColor: '#ff6f8a' },
        { kind: 'bush', x: 135, y: 245, r: 20, berryColor: '#c48aff' },
        { kind: 'bush', x: 1245, y: 245, r: 20, berryColor: '#ff7b54' },
        { kind: 'rock', x: 245, y: 535, r: 21 },
        { kind: 'rock', x: 1120, y: 530, r: 21 },
        { kind: 'bush', x: 825, y: 535, r: 20, berryColor: '#ffd15c' },
        { kind: 'bush', x: 680, y: 758, r: 20, berryColor: '#ff6f8a' },
        { kind: 'mushroom', x: 535, y: 715, r: 16 },
        { kind: 'log', x: 220, y: 735, r: 20 },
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
