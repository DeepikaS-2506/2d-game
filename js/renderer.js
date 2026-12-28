// Storybook Canvas 2D Renderer for Wildlife Rescue.
// Painterly offscreen terrain cache, colourful mixed forest trees, living water,
// wildflowers, drifting petals, sunbeams, and expressive wildlife characters.

(function () {
  const INK = '#4a3525';
  const terrainCache = new Map();

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function strokePolyline(ctx, points, width, color, lineCap = 'round', lineJoin = 'round') {
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length - 1; i++) {
      const mx = (points[i][0] + points[i + 1][0]) / 2;
      const my = (points[i][1] + points[i + 1][1]) / 2;
      ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.lineCap = lineCap;
    ctx.lineJoin = lineJoin;
    ctx.stroke();
  }

  // ==================== OFF-SCREEN PAINTERLY TERRAIN CACHE ====================

  function buildTerrainCanvas(level) {
    const W = window.GameLevels.WORLD_W;
    const H = window.GameLevels.WORLD_H;
    const theme = window.GameLevels.THEMES[level.theme];
    const dec = level.decorations;

    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const g = off.getContext('2d');

    // 1. Soft sunlit vertical gradient base meadow
    const bgGrad = g.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, theme.grassBright);
    bgGrad.addColorStop(0.5, theme.grassBase);
    bgGrad.addColorStop(1, theme.grassAlt);
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, W, H);

    // 2. Organic rolling hills / meadow contour terraces
    dec.hills.forEach((h) => {
      g.save();
      g.translate(h.x, h.y);
      g.rotate(h.rot);
      g.fillStyle = h.bright ? 'rgba(202, 245, 130, 0.22)' : 'rgba(48, 118, 56, 0.14)';
      g.beginPath();
      g.ellipse(0, 0, h.rx, h.ry, 0, 0, Math.PI * 2);
      g.fill();
      // Subtle contoured rim
      if (h.bright) {
        g.strokeStyle = 'rgba(232, 255, 178, 0.22)';
        g.lineWidth = 4;
        g.beginPath();
        g.ellipse(0, -3, h.rx * 0.88, h.ry * 0.84, 0, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
      }
      g.restore();
    });

    // 3. Soft dappled golden sunlight clearings
    dec.sunPools.forEach((sp) => {
      g.save();
      g.translate(sp.x, sp.y);
      g.rotate(sp.rot);
      const radGrad = g.createRadialGradient(0, 0, sp.rx * 0.1, 0, 0, sp.rx);
      radGrad.addColorStop(0, 'rgba(255, 249, 186, 0.26)');
      radGrad.addColorStop(1, 'rgba(255, 249, 186, 0)');
      g.fillStyle = radGrad;
      g.beginPath();
      g.ellipse(0, 0, sp.rx, sp.ry, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    });

    // 4. Painterly grass brush flecks for rich handcrafted texture
    g.lineCap = 'round';
    dec.grassSpecks.forEach((s) => {
      g.strokeStyle = s.light ? 'rgba(206, 248, 134, 0.42)' : 'rgba(42, 102, 48, 0.24)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(s.x, s.y);
      g.lineTo(s.x + s.lean, s.y - s.h);
      g.stroke();
    });

    // 5. Lush clover patches
    dec.cloverPatches.forEach((c) => {
      for (let i = 0; i < c.count; i++) {
        const ang = c.seed + (i / c.count) * Math.PI * 2;
        const dist = (i % 2 === 0 ? 0.45 : 0.8) * c.r;
        const lx = c.x + Math.cos(ang) * dist;
        const ly = c.y + Math.sin(ang) * dist * 0.72;
        g.fillStyle = i % 2 === 0 ? theme.grassEdge : theme.grassBright;
        g.globalAlpha = 0.52;
        g.beginPath();
        g.arc(lx - 2.6, ly, 3, 0, Math.PI * 2);
        g.arc(lx + 2.6, ly, 3, 0, Math.PI * 2);
        g.arc(lx, ly - 3, 3, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    });

    // 6. Soft deep-forest vignette rim around world boundary
    g.strokeStyle = theme.grassEdge;
    g.lineWidth = 44;
    g.strokeRect(0, 0, W, H);
    g.strokeStyle = theme.grassDeep;
    g.lineWidth = 18;
    g.strokeRect(0, 0, W, H);

    // 7. Layered winding dirt trails (shadow edge -> warm sand -> bright sunlit center)
    level.paths.forEach((p) => strokePolyline(g, p.points, p.width + 18, theme.pathEdge));
    level.paths.forEach((p) => strokePolyline(g, p.points, p.width + 4, theme.pathMid));
    level.paths.forEach((p) => strokePolyline(g, p.points, p.width - 14, theme.pathMain));

    // Tiny decorative trail pebbles along path edges
    dec.pebbles.forEach((pb) => {
      g.save();
      g.translate(pb.x, pb.y);
      g.rotate(pb.rot);
      g.fillStyle = pb.shade > 0.55 ? '#d8c59e' : pb.shade > 0.25 ? '#b9a684' : '#9ca89d';
      g.strokeStyle = 'rgba(74, 53, 37, 0.35)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(0, 0, pb.rx, pb.ry, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
    });

    // 8. Soft mud puddles
    level.mud.forEach((m) => {
      g.save();
      g.translate(m.x, m.y);
      g.fillStyle = '#9c724b';
      g.strokeStyle = '#755336';
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(0, 0, m.rx, m.ry, 0.08, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      g.fillStyle = 'rgba(118, 82, 48, 0.58)';
      g.beginPath();
      g.ellipse(-m.rx * 0.22, -m.ry * 0.14, m.rx * 0.5, m.ry * 0.38, -0.2, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = 'rgba(255, 246, 220, 0.22)';
      g.beginPath();
      g.ellipse(m.rx * 0.24, m.ry * 0.16, m.rx * 0.22, m.ry * 0.13, 0.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    });

    // 9. Multi-layer crystalline river & pond base (moss -> sandy shore -> turquoise shallow -> cerulean -> deep center!)
    level.water.forEach((w) => {
      if (w.kind === 'ellipse') {
        g.fillStyle = theme.waterMoss;
        g.beginPath();
        g.ellipse(w.x, w.y, w.rx + 22, w.ry + 22, 0, 0, Math.PI * 2);
        g.fill();

        g.fillStyle = theme.waterBank;
        g.beginPath();
        g.ellipse(w.x, w.y, w.rx + 12, w.ry + 12, 0, 0, Math.PI * 2);
        g.fill();

        g.fillStyle = theme.waterShallow;
        g.beginPath();
        g.ellipse(w.x, w.y, w.rx, w.ry, 0, 0, Math.PI * 2);
        g.fill();

        g.fillStyle = theme.waterMain;
        g.beginPath();
        g.ellipse(w.x, w.y, w.rx * 0.84, w.ry * 0.82, 0, 0, Math.PI * 2);
        g.fill();

        g.fillStyle = theme.waterDeep;
        g.beginPath();
        g.ellipse(w.x, w.y + 4, w.rx * 0.56, w.ry * 0.52, 0, 0, Math.PI * 2);
        g.fill();
      } else if (w.kind === 'stream') {
        strokePolyline(g, w.points, w.halfWidth * 2 + 40, theme.waterMoss, 'round', 'round');
        strokePolyline(g, w.points, w.halfWidth * 2 + 22, theme.waterBank, 'round', 'round');
        strokePolyline(g, w.points, w.halfWidth * 2, theme.waterShallow, 'round', 'round');
        strokePolyline(g, w.points, w.halfWidth * 1.56, theme.waterMain, 'round', 'round');
        strokePolyline(g, w.points, w.halfWidth * 0.88, theme.waterDeep, 'round', 'round');
      }
    });

    // 10. Fairy mushroom rings (painted flat ground accent)
    dec.fairyRings.forEach((fr) => {
      g.save();
      g.fillStyle = 'rgba(72, 146, 62, 0.35)';
      g.beginPath();
      g.ellipse(fr.x, fr.y, fr.r + 12, (fr.r + 12) * 0.72, 0, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < fr.count; i++) {
        const ang = (i / fr.count) * Math.PI * 2;
        const mx = fr.x + Math.cos(ang) * fr.r;
        const my = fr.y + Math.sin(ang) * fr.r * 0.7;
        g.fillStyle = '#f8ecd4';
        g.fillRect(mx - 2, my - 3, 4, 6);
        g.fillStyle = i % 2 === 0 ? '#ff7266' : '#ffaa5c';
        g.strokeStyle = INK;
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(mx, my - 3, 5.5, Math.PI, 0);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = '#fff9eb';
        g.beginPath();
        g.arc(mx - 1.8, my - 5.5, 1.2, 0, Math.PI * 2);
        g.arc(mx + 2, my - 4.5, 1, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    });

    return off;
  }

  function getTerrainCanvas(level) {
    let cached = terrainCache.get(level.id);
    if (!cached) {
      cached = buildTerrainCanvas(level);
      terrainCache.set(level.id, cached);
    }
    return cached;
  }

  // ==================== CHARACTERS & HEARTS ====================

  function drawBandage(ctx, x, y, angle = -0.35, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#fff5e0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    roundRect(ctx, -7, -3.5, 14, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2c3a4';
    ctx.fillRect(-2.5, -2.7, 5, 5.4);
    ctx.restore();
  }

  function drawHeart(ctx, x, y, size, fill = '#f0685b', stroke = INK, lw = 1.6) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.42);
    ctx.bezierCurveTo(-size * 0.95, -size * 0.12, -size * 0.78, -size * 0.92, 0, -size * 0.36);
    ctx.bezierCurveTo(size * 0.78, -size * 0.92, size * 0.95, -size * 0.12, 0, size * 0.42);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke && lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEyes(ctx, x, y, spread, happy, injured, eyeSize = 2.4) {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.9;

    if (happy) {
      [-1, 1].forEach((s) => {
        ctx.beginPath();
        ctx.arc(x + s * spread, y + 1, eyeSize * 1.15, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      });
    } else if (injured) {
      [-1, 1].forEach((s) => {
        const ex = x + s * spread;
        ctx.beginPath();
        ctx.arc(ex, y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.6, y - 0.7, eyeSize * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(ex - s * 2.5, y - 4.8);
        ctx.lineTo(ex + s * 2.5, y - 3.3);
        ctx.stroke();
      });
    } else {
      [-1, 1].forEach((s) => {
        const ex = x + s * spread;
        ctx.beginPath();
        ctx.arc(ex, y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.6, y - 0.7, eyeSize * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
      });
    }
    ctx.restore();
  }

  function drawCheeks(ctx, x, y, spread, r = 3) {
    ctx.save();
    ctx.fillStyle = 'rgba(244, 134, 128, 0.55)';
    ctx.beginPath();
    ctx.ellipse(x - spread, y, r, r * 0.68, 0, 0, Math.PI * 2);
    ctx.ellipse(x + spread, y, r, r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAnimalArt(ctx, type, opts = {}) {
    const happy = !!opts.happy;
    const injured = !!opts.injured;
    const time = opts.time || 0;
    const sway = Math.sin(time * 4) * (injured ? 0.08 : 0.04);

    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (type === 'bunny') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-13, 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f5efe6';
      ctx.beginPath();
      ctx.ellipse(0, 6, 13, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ebe1d3';
      ctx.beginPath();
      ctx.ellipse(-6, 14, 5, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(6, 14, 5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.rotate(injured ? -0.18 : sway);
      ctx.fillStyle = '#f5efe6';
      ctx.beginPath();
      ctx.ellipse(-6.5, -20, 4.6, 11.5, -0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f6bcc3';
      ctx.beginPath();
      ctx.ellipse(-6.5, -19.5, 2.3, 7, -0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.rotate(injured ? 0.35 : -sway);
      ctx.fillStyle = '#f5efe6';
      ctx.beginPath();
      ctx.ellipse(6.5, -19, 4.6, 11.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f6bcc3';
      ctx.beginPath();
      ctx.ellipse(6.5, -18.5, 2.3, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#faf5ee';
      ctx.beginPath();
      ctx.ellipse(0, -6, 12.8, 11.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute cream belly patch
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 8.5, 6.8, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCheeks(ctx, 0, -2.5, 7.8, 3.3);
      drawEyes(ctx, 0, -6.5, 5, happy, injured, 2.4);

      // Sweet bunny whiskers
      ctx.strokeStyle = 'rgba(74, 53, 37, 0.55)';
      ctx.lineWidth = 1.4;
      [-1, 1].forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(s * 6.5, -2.8);
        ctx.lineTo(s * 11.8, -4.0);
        ctx.moveTo(s * 6.5, -1.2);
        ctx.lineTo(s * 11.4, -0.4);
        ctx.stroke();
      });
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;

      // Pink heart nose & gentle smile
      ctx.fillStyle = '#ef9da6';
      ctx.beginPath();
      ctx.ellipse(0, -2.8, 2.8, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!injured) {
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(-1.8, -0.6, 1.8, 0.1, Math.PI * 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(1.8, -0.6, 1.8, 0.1, Math.PI * 0.9);
        ctx.stroke();
        ctx.lineWidth = 2.4;
      }
      if (injured) {
        drawBandage(ctx, 7, 7, 0.4, 1.0);
        // Tiny worried teardrop glint
        ctx.fillStyle = '#92dcff';
        ctx.beginPath();
        ctx.arc(-6.2, -3.2, 1.7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Cute little healed leaf bow on ear
        ctx.fillStyle = '#6ad15d';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(8.5, -13, 3.6, 2.1, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (type === 'fox') {
      ctx.save();
      ctx.translate(-12, 8);
      ctx.rotate(-0.3 + Math.sin(time * 3.5) * 0.14);
      ctx.fillStyle = '#e87d39';
      ctx.beginPath();
      ctx.ellipse(-6, 0, 12, 6.2, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5e6';
      ctx.beginPath();
      ctx.ellipse(-13.5, -2.2, 5.2, 4, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#e87d39';
      ctx.beginPath();
      ctx.ellipse(0, 7, 12.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff3de';
      ctx.beginPath();
      ctx.ellipse(0, 9.5, 6.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4a3525';
      ctx.beginPath();
      ctx.ellipse(-5.5, 15, 3.8, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(5.5, 15, 3.8, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      [-1, 1].forEach((s) => {
        ctx.fillStyle = '#e87d39';
        ctx.beginPath();
        ctx.moveTo(s * 5, -13);
        ctx.lineTo(s * 13, -23);
        ctx.lineTo(s * 12, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#4a3525';
        ctx.beginPath();
        ctx.moveTo(s * 8, -16);
        ctx.lineTo(s * 12, -21);
        ctx.lineTo(s * 11, -13);
        ctx.closePath();
        ctx.fill();
      });

      ctx.fillStyle = '#eb8642';
      ctx.beginPath();
      ctx.ellipse(0, -6, 13.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff5e6';
      ctx.beginPath();
      ctx.ellipse(-6.5, -1.8, 6.8, 4.8, 0.15, 0, Math.PI * 2);
      ctx.ellipse(6.5, -1.8, 6.8, 4.8, -0.15, 0, Math.PI * 2);
      ctx.fill();

      drawEyes(ctx, 0, -7, 5.2, happy, injured, 2.3);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(0, -2.2, 2.4, 0, Math.PI * 2);
      ctx.fill();
      if (injured) drawBandage(ctx, -6, 6, -0.4, 0.9);
    } else if (type === 'bluebird') {
      const wingFlap = happy ? Math.sin(time * 14) * 0.45 : Math.sin(time * 4) * 0.08;
      ctx.fillStyle = '#3b8ec4';
      ctx.beginPath();
      ctx.ellipse(-11, 6, 7, 3.8, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-3, 11);
      ctx.lineTo(-4, 17);
      ctx.moveTo(4, 11);
      ctx.lineTo(5, 17);
      ctx.stroke();

      ctx.fillStyle = '#5bb7e8';
      ctx.beginPath();
      ctx.ellipse(0, 1, 13.5, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e7f6ff';
      ctx.beginPath();
      ctx.ellipse(2, 5.5, 8.5, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#479ed4';
      ctx.beginPath();
      ctx.ellipse(-2.5, -12.5, 4.4, 3, -0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6ec8f5';
      ctx.beginPath();
      ctx.ellipse(2, -13, 3.4, 2.4, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(-4, 1);
      ctx.rotate(injured ? 0.58 : wingFlap);
      ctx.fillStyle = '#3c96cc';
      ctx.beginPath();
      ctx.ellipse(-2, 2, 7.8, 5.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#73ccf7';
      ctx.beginPath();
      ctx.ellipse(-3, 0.8, 4.2, 2.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffc544';
      ctx.beginPath();
      ctx.moveTo(9.5, -2.5);
      ctx.lineTo(18, 0.5);
      ctx.lineTo(9.5, 3.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawCheeks(ctx, 2, 1.8, 4.8, 2.8);
      drawEyes(ctx, 2.5, -3.5, 4.6, happy, injured, 2.3);
      if (injured) {
        drawBandage(ctx, -6, 3.2, -0.2, 0.96);
        ctx.fillStyle = '#92dcff';
        ctx.beginPath();
        ctx.arc(-2.6, 0.2, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'deer') {
      ctx.fillStyle = '#f5e8d2';
      ctx.beginPath();
      ctx.arc(-13, 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a8703f';
      [-7, 6].forEach((lx) => {
        roundRect(ctx, lx - 2.6, 10, 5.2, 9.5, 2.5);
        ctx.fill();
        ctx.stroke();
        // Cute tiny hooves
        ctx.fillStyle = '#5c3c24';
        roundRect(ctx, lx - 2.6, 16.5, 5.2, 3.2, 1.2);
        ctx.fill();
        ctx.fillStyle = '#a8703f';
      });

      ctx.fillStyle = '#c88d55';
      ctx.beginPath();
      ctx.ellipse(0, 7, 13.8, 9.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Soft iconic fawn spots
      ctx.fillStyle = '#fff5df';
      [[-5.5, 4.8, 2.7], [1.8, 3.2, 2.3], [6.2, 7.2, 2.4], [-1.2, 8.6, 2.0]].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });

      [-1, 1].forEach((s) => {
        ctx.fillStyle = '#c88d55';
        ctx.beginPath();
        ctx.ellipse(s * 11.4, -12, 6.4, 3.6, s * -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f6cfc0';
        ctx.beginPath();
        ctx.ellipse(s * 11.4, -12, 3.4, 1.9, s * -0.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Cute branching fawn antlers
      ctx.strokeStyle = '#7c5333';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-4, -15);
      ctx.lineTo(-6, -22);
      ctx.moveTo(-5.2, -18.5);
      ctx.lineTo(-8.4, -20.5);
      ctx.moveTo(4, -15);
      ctx.lineTo(6, -22);
      ctx.moveTo(5.2, -18.5);
      ctx.lineTo(8.4, -20.5);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;

      ctx.fillStyle = '#d69c63';
      ctx.beginPath();
      ctx.ellipse(0, -6.5, 11.8, 10.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#faf0da';
      ctx.beginPath();
      ctx.ellipse(0, -1, 6.4, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCheeks(ctx, 0, -2.5, 7.2, 2.9);
      drawEyes(ctx, 0, -7.5, 5, happy, injured, 2.4);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(0, -2.4, 2.6, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (injured) {
        drawBandage(ctx, 6, 12.2, 0.15, 0.96);
        ctx.fillStyle = '#92dcff';
        ctx.beginPath();
        ctx.arc(-6, -4.2, 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Gentle healed daisy tuck beside ear
        ctx.fillStyle = '#fff9df';
        ctx.beginPath();
        ctx.arc(7.5, -13.5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffc845';
        ctx.beginPath();
        ctx.arc(7.5, -13.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'owl') {
      ctx.fillStyle = '#efb349';
      [-5, 5].forEach((fx) => {
        ctx.beginPath();
        ctx.ellipse(fx, 15, 4, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      [-1, 1].forEach((s) => {
        ctx.fillStyle = '#8b6345';
        ctx.beginPath();
        ctx.moveTo(s * 6, -12);
        ctx.lineTo(s * 12, -20);
        ctx.lineTo(s * 11, -7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      ctx.fillStyle = '#9c7353';
      ctx.beginPath();
      ctx.ellipse(0, 1, 13.5, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f5e6cc';
      ctx.beginPath();
      ctx.ellipse(0, 5.5, 9.2, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#c5a582';
      ctx.lineWidth = 1.6;
      [[-3.5, 4], [3.5, 4], [0, 8.5]].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 2.2, 0.2, Math.PI - 0.2);
        ctx.stroke();
      });
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;

      [-1, 1].forEach((s) => {
        ctx.fillStyle = '#7e593e';
        ctx.beginPath();
        ctx.ellipse(s * 12.5, 2.5, 4.5, 8.5, s * -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.fillStyle = '#f8ebd4';
      ctx.beginPath();
      ctx.arc(-5.2, -5.5, 5.5, 0, Math.PI * 2);
      ctx.arc(5.2, -5.5, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawEyes(ctx, 0, -5.5, 5.2, happy, injured, 2.4);

      ctx.fillStyle = '#f5b742';
      ctx.beginPath();
      ctx.moveTo(-3.2, -1.5);
      ctx.lineTo(3.2, -1.5);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (injured) drawBandage(ctx, 9, 4, 0.4, 0.85);
    } else if (type === 'turtle') {
      ctx.fillStyle = '#77bd68';
      [[-10, 9], [10, 9], [-8, -2], [8, -2]].forEach(([fx, fy]) => {
        ctx.beginPath();
        ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.fillStyle = '#77bd68';
      ctx.beginPath();
      ctx.moveTo(-14, 5);
      ctx.lineTo(-19, 8);
      ctx.lineTo(-13, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#538e4c';
      ctx.beginPath();
      ctx.ellipse(0, 4, 14.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6eb060';
      ctx.beginPath();
      ctx.ellipse(0, 2, 10, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3a6835';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, -3);
      ctx.lineTo(6, -3);
      ctx.moveTo(-5, 6);
      ctx.lineTo(5, 6);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;

      ctx.fillStyle = '#84c973';
      ctx.beginPath();
      ctx.ellipse(0, -10.5, 9, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCheeks(ctx, 0, -8, 5.6, 2.5);
      drawEyes(ctx, 0, -11.5, 3.8, happy, injured, 2.1);
      if (injured) drawBandage(ctx, 5, 2, 0.35, 0.9);
    } else if (type === 'duckling') {
      ctx.fillStyle = '#f79c34';
      ctx.beginPath();
      ctx.ellipse(-5, 14.5, 5, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 14.5, 5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffd84d';
      ctx.beginPath();
      ctx.ellipse(-12, 5, 6, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe05d';
      ctx.beginPath();
      ctx.ellipse(0, 5, 13, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe46c';
      ctx.beginPath();
      ctx.arc(0, -7, 10.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffd13a';
      ctx.beginPath();
      ctx.ellipse(0, -18.5, 3.2, 4.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(-7, 5);
      ctx.rotate(injured ? 0.45 : Math.sin(time * 8) * 0.1);
      ctx.fillStyle = '#f5ca3d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 4.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f79c34';
      ctx.beginPath();
      ctx.ellipse(0, -3.5, 5.2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCheeks(ctx, 0, -4, 6.6, 2.5);
      drawEyes(ctx, 0, -8.5, 4.6, happy, injured, 2.1);
      if (injured) drawBandage(ctx, 6, 6, 0.35, 0.85);
    } else if (type === 'bear') {
      [-1, 1].forEach((s) => {
        ctx.fillStyle = '#8e5c3a';
        ctx.beginPath();
        ctx.arc(s * 9.5, -15, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dfb088';
        ctx.beginPath();
        ctx.arc(s * 9.5, -15, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#8e5c3a';
      ctx.beginPath();
      ctx.ellipse(0, 7, 14, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#dfb48d';
      ctx.beginPath();
      ctx.ellipse(0, 8.5, 7.6, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#73482c';
      ctx.beginPath();
      ctx.ellipse(-6.5, 15.5, 4.6, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(6.5, 15.5, 4.6, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#996441';
      ctx.beginPath();
      ctx.ellipse(0, -6.5, 13, 11.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f2d7b8';
      ctx.beginPath();
      ctx.ellipse(0, -2.5, 6.2, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCheeks(ctx, 0, -3.5, 7.8, 2.9);
      drawEyes(ctx, 0, -7.8, 5, happy, injured, 2.2);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(0, -3.4, 2.7, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      if (injured) drawBandage(ctx, -6, 6.5, -0.35, 0.9);
    }

    ctx.restore();
  }

  function drawAnimalPortrait(canvas, type, opts = {}) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2 + size * 0.08);
    const scale = size / 46;
    ctx.scale(scale, scale);
    drawAnimalArt(ctx, type, opts);
    ctx.restore();
  }

  // ==================== FRIENDLY WILDLIFE RANGER 2D SPRITE SHEET ====================

  const RANGER_SPRITE_W = 140;
  const RANGER_SPRITE_H = 168;
  const RANGER_PIVOT_X = 70;
  const RANGER_PIVOT_Y = 134; // exact boot ground line in sprite coordinates
  const rangerSprites = {};

  function drawRangerArt(ctx, pose = 'idle') {
    const isWalkA = pose === 'walkA';
    const isWalkB = pose === 'walkB';
    const isWave = pose === 'wave';
    const isRescue = pose === 'rescue';
    const isBlink = pose === 'blink';

    const leftLegX = isWalkA ? -9.5 : isWalkB ? -2.5 : -6.2;
    const rightLegX = isWalkA ? 3 : isWalkB ? 10 : 6.2;
    const leftLegY = isWalkA ? 8.5 : isWalkB ? 12 : 11;
    const rightLegY = isWalkA ? 12 : isWalkB ? 8.5 : 11;
    const scarfTilt = isWalkA ? -0.25 : isWalkB ? 0.25 : 0.05;
    const bodyTilt = isRescue ? 0.1 : isWalkA ? 0.03 : isWalkB ? -0.03 : 0;

    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Subtle lean during rescue/walk
    ctx.rotate(bodyTilt);

    // 1. Back arm (visible behind backpack/vest when swinging forward)
    if (!isWave) {
      const backArmY = isWalkA ? -9 : isWalkB ? -3 : -6;
      const backArmX = isWalkA ? 14 : isWalkB ? 11 : 12.5;
      ctx.fillStyle = '#f2deb8';
      ctx.beginPath();
      ctx.ellipse(backArmX, backArmY, 5.2, 4.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 2. Coral-red First-Aid Rescue Backpack (bold contrast against green grass)
    ctx.fillStyle = '#df5846';
    roundRect(ctx, -23, -22, 14, 24, 5.5);
    ctx.fill();
    ctx.stroke();
    // Backpack flap highlight
    ctx.fillStyle = '#f17766';
    roundRect(ctx, -22, -21, 12, 8, 4);
    ctx.fill();
    // Crisp white rescue cross
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(-17.8, -14.2, 3.6, 10);
    ctx.fillRect(-21, -11, 10, 3.6);

    // 3. Trousers / shorts cuffs & sturdy chocolate hiking boots
    ctx.fillStyle = '#70583c';
    roundRect(ctx, leftLegX - 4.2, 2, 8.4, 9, 3);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, rightLegX - 4.2, 2, 8.4, 9, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5e3c24';
    ctx.beginPath();
    ctx.ellipse(leftLegX + 1.2, leftLegY, 6.2, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(rightLegX + 1.2, rightLegY, 6.2, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Boot soles / warm highlights
    ctx.fillStyle = '#8b5e3c';
    ctx.beginPath();
    ctx.ellipse(leftLegX + 0.5, leftLegY - 1.2, 3.2, 1.5, 0, 0, Math.PI * 2);
    ctx.ellipse(rightLegX + 0.5, rightLegY - 1.2, 3.2, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Ranger Uniform Torso (distinctive emerald-teal vest over warm cream shirt!)
    ctx.fillStyle = '#2d936c';
    roundRect(ctx, -13, -18, 26, 26, 9);
    ctx.fill();
    ctx.stroke();

    // Cream shirt front V & tiny brass buttons
    ctx.fillStyle = '#faf0d6';
    ctx.beginPath();
    ctx.moveTo(-5.5, -17);
    ctx.lineTo(5.5, -17);
    ctx.lineTo(2, -1);
    ctx.lineTo(-2, -1);
    ctx.closePath();
    ctx.fill();

    // Vest highlight panel
    ctx.fillStyle = '#40b384';
    roundRect(ctx, -11.5, -15, 7, 13, 3);
    ctx.fill();

    // Cute front vest pocket with brass button
    ctx.fillStyle = '#237a59';
    roundRect(ctx, 4.5, -10.5, 6.5, 6, 1.8);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#ffd15c';
    ctx.beginPath();
    ctx.arc(7.8, -8, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Cross-body leather strap (holds field pouch/compass)
    ctx.strokeStyle = '#6f482c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-9, -17);
    ctx.lineTo(10, 0);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;

    // Waist belt & shiny golden buckle
    ctx.fillStyle = '#6d472b';
    roundRect(ctx, -13, -1, 26, 5.2, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf4d';
    roundRect(ctx, -3.5, -1.6, 7, 6.4, 1.8);
    ctx.fill();
    ctx.stroke();

    // 5. Sunny Marigold Neckerchief / Scarf with fluttering tail
    ctx.save();
    ctx.translate(-9, -17);
    ctx.rotate(scarfTilt - 0.35);
    ctx.fillStyle = '#f5b027';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, 7);
    ctx.lineTo(-5, 11);
    ctx.lineTo(2, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#ffc845';
    roundRect(ctx, -12, -21.5, 24, 6.5, 3.2);
    ctx.fill();
    ctx.stroke();

    // 6. Front waving / rescuing / swinging arm
    if (isWave) {
      // Friendly raised waving arm!
      ctx.save();
      ctx.translate(12, -13);
      ctx.rotate(-0.95);
      ctx.fillStyle = '#2d936c';
      roundRect(ctx, -3, -18, 8.5, 18, 4.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f9d5b2';
      ctx.beginPath();
      ctx.arc(1.2, -20.5, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (isRescue) {
      // Gentle outstretched comforting hand
      ctx.save();
      ctx.translate(12, -10);
      ctx.rotate(0.25);
      ctx.fillStyle = '#2d936c';
      roundRect(ctx, 0, -4, 14, 8, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f9d5b2';
      ctx.beginPath();
      ctx.arc(16, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      const handY = isWalkA ? -2.5 : isWalkB ? -9 : -5;
      const handX = isWalkA ? 11.5 : isWalkB ? 13 : 12.5;
      ctx.fillStyle = '#2d936c';
      roundRect(ctx, 8, -14, 7.5, 11, 3.8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f9d5b2';
      ctx.beginPath();
      ctx.arc(handX, handY, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 7. Expressive Head, Soft Hair & Friendly Face
    ctx.fillStyle = '#f9d5b2';
    ctx.beginPath();
    ctx.arc(0, -32.5, 14.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute ear peeking out on the left
    ctx.fillStyle = '#f2c398';
    ctx.beginPath();
    ctx.arc(-14.2, -31.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft chestnut hair tufts peeking beneath the hat brim
    ctx.fillStyle = '#6f482c';
    ctx.beginPath();
    ctx.arc(-10.5, -36.5, 5.2, 0, Math.PI * 2);
    ctx.arc(-6, -39.5, 5, 0, Math.PI * 2);
    ctx.arc(8.5, -39, 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    drawCheeks(ctx, 2.5, -28.5, 7, 3.2);

    // Eyes (blink / happy wave / cheerful sparkle)
    if (isBlink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      [-2, 7.5].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(ex - 2.4, -32.5);
        ctx.lineTo(ex + 2.4, -32.5);
        ctx.stroke();
      });
    } else if (isWave || isRescue) {
      drawEyes(ctx, 2.8, -32.8, 4.7, true, false, 2.4);
    } else {
      drawEyes(ctx, 2.8, -32.8, 4.7, false, false, 2.4);
    }

    // Friendly smile (big cheerful open smile when waving or rescuing!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    if (isWave || isRescue) {
      ctx.fillStyle = '#e8685c';
      ctx.beginPath();
      ctx.arc(2.8, -28, 4.4, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(2.8, -28, 3.9, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
    }

    // 8. Iconic Wide-Brimmed Wildlife Ranger Hat
    ctx.fillStyle = '#dfb26c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -42.5, 22.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crown of hat
    ctx.fillStyle = '#c8944f';
    ctx.beginPath();
    ctx.moveTo(-12.5, -42.5);
    ctx.quadraticCurveTo(-11.5, -59, 0, -57.5);
    ctx.quadraticCurveTo(11.5, -59, 12.5, -42.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit crown highlight
    ctx.fillStyle = 'rgba(255, 245, 210, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-4, -52.5, 5, 3, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Hatband
    ctx.fillStyle = '#2d936c';
    roundRect(ctx, -12, -47, 24, 5.5, 2.2);
    ctx.fill();
    ctx.stroke();

    // Golden wildlife leaf-star badge centered on front of hatband
    ctx.fillStyle = '#ffcf4d';
    ctx.beginPath();
    ctx.arc(2.5, -44.2, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff9df';
    ctx.beginPath();
    ctx.arc(1.5, -45.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function getRangerSprite(pose) {
    if (!rangerSprites[pose]) {
      const off = document.createElement('canvas');
      off.width = RANGER_SPRITE_W;
      off.height = RANGER_SPRITE_H;
      const g = off.getContext('2d');
      g.save();
      g.translate(RANGER_PIVOT_X, RANGER_PIVOT_Y);
      g.scale(1.8, 1.8);
      drawRangerArt(g, pose);
      g.restore();
      rangerSprites[pose] = off;
    }
    return rangerSprites[pose];
  }

  function drawRangerPortrait(canvas, pose = 'wave') {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size * 0.78);
    const scale = size / 82;
    ctx.scale(scale, scale);
    drawRangerArt(ctx, pose);
    ctx.restore();
  }

  function drawRanger(ctx, ranger, state, time) {
    const walking = ranger.speed > 8;
    const isRescuing =
      state.mode === 'playing' &&
      state.animals.some(
        (a) =>
          a.status === 'injured' &&
          a.rescueProgress > 0.04 &&
          Math.hypot(a.x - ranger.x, a.y - ranger.y) < 86
      );
    const isWaving =
      state.mode === 'title' ||
      state.mode === 'won' ||
      (ranger.waveTimer && ranger.waveTimer > 0);

    let pose = 'idle';
    if (walking) {
      pose = Math.sin(ranger.walkPhase * 2) >= 0 ? 'walkA' : 'walkB';
    } else if (isRescuing) {
      pose = 'rescue';
    } else if (isWaving) {
      pose = 'wave';
    } else if (Math.sin(time * 0.9) > 0.965) {
      pose = 'blink';
    }

    const bob = walking
      ? Math.abs(Math.sin(ranger.walkPhase * 2)) * 4.5
      : Math.sin(time * 2.8) * 1.4;
    const facing = ranger.facingX < -0.1 ? -1 : 1;
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);

    ctx.save();
    ctx.translate(ranger.x, ranger.y);

    // Clear soft sunlit locator ring under the ranger's feet so the sprite always pops!
    ctx.fillStyle = `rgba(255, 240, 150, ${0.24 + pulse * 0.14})`;
    ctx.beginPath();
    ctx.ellipse(0, 13, 25 + pulse * 3, 12 + pulse * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 250, 210, ${0.65 + pulse * 0.25})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 13, 22, 10, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Grounded contact shadow beneath boots
    ctx.fillStyle = 'rgba(38, 30, 18, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 17, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp cached 2D sprite frame
    const sprite = getRangerSprite(pose);
    const drawScale = 1 / 1.72; // slightly crisp hero presence (~1.05x)
    const drawW = RANGER_SPRITE_W * drawScale;
    const drawH = RANGER_SPRITE_H * drawScale;
    const drawPivotX = RANGER_PIVOT_X * drawScale;
    const drawPivotY = RANGER_PIVOT_Y * drawScale;

    ctx.save();
    ctx.translate(0, -bob);
    ctx.scale(facing, 1);
    ctx.drawImage(sprite, -drawPivotX, -drawPivotY, drawW, drawH);
    ctx.restore();

    // Gentle sparkle note above head when waving / whistling
    if (ranger.waveTimer && ranger.waveTimer > 0) {
      const floatY = -62 - (0.65 - ranger.waveTimer) * 18;
      ctx.fillStyle = '#ffcf4d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(18, floatY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(22, floatY);
      ctx.lineTo(22, floatY - 11);
      ctx.lineTo(29, floatY - 8);
      ctx.stroke();
    }

    ctx.restore();
  }

  // ==================== SANCTUARY & SCENERY ====================

  function drawSanctuary(ctx, sx, sy, time, highlight, safeCount, totalCount) {
    ctx.save();
    ctx.translate(sx, sy);

    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    const matRadius = highlight ? 68 + pulse * 8 : 62;
    ctx.fillStyle = highlight
      ? `rgba(255, 226, 118, ${0.38 + pulse * 0.22})`
      : 'rgba(244, 225, 184, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 12, matRadius, matRadius * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlight) {
      ctx.strokeStyle = `rgba(255, 200, 68, ${0.7 + pulse * 0.28})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.ellipse(0, 12, matRadius + 4, (matRadius + 4) * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = 'rgba(46, 36, 22, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 56, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e8775e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    roundRect(ctx, -30, 12, 60, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(-20, 14, 12, 18);
    ctx.fillRect(8, 14, 12, 18);

    // Tent canvas body
    ctx.fillStyle = '#fff6e0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-48, 12);
    ctx.lineTo(0, -52);
    ctx.lineTo(48, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2876b';
    ctx.beginPath();
    ctx.moveTo(-48, 12);
    ctx.lineTo(-22, 12);
    ctx.lineTo(0, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(48, 12);
    ctx.lineTo(22, 12);
    ctx.lineTo(0, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute bunting garland along tent roof edges
    const buntingColors = ['#ffe066', '#7ad8ff', '#ff9db8', '#8ee675'];
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 3; i++) {
        const bx = s * (12 + i * 11);
        const by = -32 + i * 14;
        ctx.fillStyle = buntingColors[(i + (s > 0 ? 1 : 0)) % buntingColors.length];
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(bx - 4, by);
        ctx.lineTo(bx + 4, by);
        ctx.lineTo(bx, by + 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    });

    ctx.fillStyle = '#5c4130';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, 12);
    ctx.quadraticCurveTo(0, -24, 16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(0, -25, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawHeart(ctx, 0, -23.5, 8.5, '#ef6656', INK, 1.5);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(0, -76);
    ctx.stroke();

    const wave = Math.sin(time * 5.2) * 3;
    ctx.fillStyle = '#62b850';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -74);
    ctx.quadraticCurveTo(13, -76 + wave, 24, -67 + wave * 0.6);
    ctx.quadraticCurveTo(13, -62 + wave, 0, -60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 247, 230, 0.94)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    roundRect(ctx, -38, 37, 76, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`SAFE ${safeCount}/${totalCount}`, 0, 47.5);

    ctx.restore();
  }

  function drawColorfulTree(ctx, o, theme, time) {
    const style = o.treeStyle || 'oak';
    const sway = Math.sin(time * 1.7 + o.x * 0.018) * 2.4;

    // Ground contact shadow + soft dappled foliage shadow
    ctx.fillStyle = 'rgba(32, 48, 24, 0.22)';
    ctx.beginPath();
    ctx.ellipse(8, 16, o.r * 1.38, o.r * 0.62, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Trunk (slightly warmer for blossom/golden, silver-tan for birch feel)
    const trunkColor = style === 'golden' ? '#e5d4b7' : style === 'blossom' ? '#7d5446' : '#946037';
    ctx.fillStyle = trunkColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundRect(ctx, -o.r * 0.26, -o.r * 0.34, o.r * 0.52, o.r * 0.88, 6);
    ctx.fill();
    ctx.stroke();

    // Little bark markings on golden birch trunks
    if (style === 'golden') {
      ctx.strokeStyle = '#9e8869';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.lineTo(3, -2);
      ctx.moveTo(-3, 7);
      ctx.lineTo(5, 7);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(sway, 0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;

    if (style === 'pine') {
      // Three lush scalloped evergreen tiers
      const tiers = [
        { y: -o.r * 0.25, w: o.r * 1.18, h: o.r * 0.92, col: theme.pine3 },
        { y: -o.r * 0.78, w: o.r * 0.98, h: o.r * 0.88, col: theme.pine1 },
        { y: -o.r * 1.28, w: o.r * 0.74, h: o.r * 0.82, col: theme.pine2 },
      ];
      tiers.forEach((tr) => {
        ctx.fillStyle = tr.col;
        ctx.beginPath();
        ctx.moveTo(0, tr.y - tr.h);
        ctx.quadraticCurveTo(tr.w * 0.55, tr.y - tr.h * 0.28, tr.w, tr.y);
        ctx.quadraticCurveTo(tr.w * 0.45, tr.y + 10, 0, tr.y + 6);
        ctx.quadraticCurveTo(-tr.w * 0.45, tr.y + 10, -tr.w, tr.y);
        ctx.quadraticCurveTo(-tr.w * 0.55, tr.y - tr.h * 0.28, 0, tr.y - tr.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Tiny sunlit snow/needle highlight arcs
      ctx.fillStyle = 'rgba(204, 255, 224, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-o.r * 0.22, -o.r * 1.48, o.r * 0.22, o.r * 0.14, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Cute tiny pine cones peeking out
      ctx.fillStyle = '#8b5732';
      [[-o.r * 0.42, -o.r * 0.34], [o.r * 0.36, -o.r * 0.84]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.ellipse(px, py, 3.2, 4.4, 0.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Palette for oak, blossom, or golden maple
      let cDeep = theme.foliage3;
      let cMid = theme.foliage1;
      let cBright = theme.foliage2;
      let accent = '#fff6c2';

      if (style === 'blossom') {
        cDeep = theme.blossom1;
        cMid = theme.blossom2;
        cBright = theme.blossom3;
        accent = '#ff6d9c';
      } else if (style === 'golden') {
        cDeep = theme.golden1;
        cMid = theme.golden2;
        cBright = theme.golden3;
        accent = '#e86832';
      }

      // Shaded lower canopy puffs
      ctx.fillStyle = cDeep;
      ctx.beginPath();
      ctx.arc(-o.r * 0.56, -o.r * 0.52, o.r * 0.66, 0, Math.PI * 2);
      ctx.arc(o.r * 0.56, -o.r * 0.5, o.r * 0.64, 0, Math.PI * 2);
      ctx.arc(0, -o.r * 0.44, o.r * 0.68, 0, Math.PI * 2);
      ctx.arc(-o.r * 0.28, -o.r * 1.05, o.r * 0.64, 0, Math.PI * 2);
      ctx.arc(o.r * 0.28, -o.r * 1.0, o.r * 0.62, 0, Math.PI * 2);
      ctx.arc(0, -o.r * 1.18, o.r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Main mid-tone canopy cluster
      ctx.fillStyle = cMid;
      ctx.beginPath();
      ctx.arc(-o.r * 0.46, -o.r * 0.68, o.r * 0.5, 0, Math.PI * 2);
      ctx.arc(o.r * 0.44, -o.r * 0.68, o.r * 0.48, 0, Math.PI * 2);
      ctx.arc(0, -o.r * 1.02, o.r * 0.62, 0, Math.PI * 2);
      ctx.fill();

      // Bright sunlit top-left puffs
      ctx.fillStyle = cBright;
      ctx.beginPath();
      ctx.arc(-o.r * 0.25, -o.r * 1.18, o.r * 0.36, 0, Math.PI * 2);
      ctx.arc(-o.r * 0.42, -o.r * 0.8, o.r * 0.24, 0, Math.PI * 2);
      ctx.arc(o.r * 0.14, -o.r * 1.16, o.r * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Charming botanical details (blossom florets / autumn sparkles / oak apples)
      ctx.fillStyle = accent;
      [
        [-o.r * 0.5, -o.r * 0.56],
        [o.r * 0.45, -o.r * 0.65],
        [-o.r * 0.1, -o.r * 0.88],
        [o.r * 0.18, -o.r * 0.52],
        [-o.r * 0.24, -o.r * 1.24],
      ].forEach(([dx, dy], i) => {
        ctx.beginPath();
        ctx.arc(dx, dy, style === 'oak' ? 2.6 : 3.2 - (i % 2) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }

  function drawObstacle(ctx, o, theme, time) {
    ctx.save();
    ctx.translate(o.x, o.y);

    if (o.kind === 'tree') {
      drawColorfulTree(ctx, o, theme, time);
    } else if (o.kind === 'bush') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.2)';
      ctx.beginPath();
      ctx.ellipse(2, 10, o.r * 1.08, o.r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.foliage3;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-o.r * 0.48, 2, o.r * 0.62, 0, Math.PI * 2);
      ctx.arc(o.r * 0.48, 3, o.r * 0.58, 0, Math.PI * 2);
      ctx.arc(0, -o.r * 0.28, o.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.foliage1;
      ctx.beginPath();
      ctx.arc(-o.r * 0.22, -o.r * 0.26, o.r * 0.52, 0, Math.PI * 2);
      ctx.arc(o.r * 0.24, -o.r * 0.14, o.r * 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.foliage2;
      ctx.beginPath();
      ctx.arc(-o.r * 0.24, -o.r * 0.4, o.r * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Vibrant berry accents
      ctx.fillStyle = o.berryColor || '#ff6f8a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      [[-8, -1], [8, 1], [1, -10], [-2, 4]].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (o.kind === 'rock') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.2)';
      ctx.beginPath();
      ctx.ellipse(2, 9, o.r * 1.1, o.r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#9aa3a8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-o.r, 6);
      ctx.quadraticCurveTo(-o.r * 0.9, -o.r * 0.85, -o.r * 0.15, -o.r * 0.78);
      ctx.quadraticCurveTo(o.r * 0.92, -o.r * 0.75, o.r, 5);
      ctx.quadraticCurveTo(0, o.r * 0.62, -o.r, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#c4ced4';
      ctx.beginPath();
      ctx.ellipse(-o.r * 0.25, -o.r * 0.34, o.r * 0.42, o.r * 0.24, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Cozy moss patch
      ctx.fillStyle = '#6db856';
      ctx.beginPath();
      ctx.ellipse(o.r * 0.32, -o.r * 0.22, o.r * 0.28, o.r * 0.16, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === 'log') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 8, o.r * 1.35, o.r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#9c6639';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      roundRect(ctx, -o.r * 1.25, -o.r * 0.48, o.r * 2.5, o.r * 0.92, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#dcb98a';
      ctx.beginPath();
      ctx.ellipse(o.r * 1.05, 0, o.r * 0.28, o.r * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Sprout leaves & shelf fungi
      ctx.fillStyle = '#6db85c';
      ctx.beginPath();
      ctx.ellipse(-o.r * 0.3, -o.r * 0.48, 8.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath();
      ctx.arc(-o.r * 0.72, 2, 4.5, 0, Math.PI);
      ctx.fill();
    } else if (o.kind === 'mushroom') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.16)';
      ctx.beginPath();
      ctx.ellipse(0, 8, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8ecd4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      roundRect(ctx, -7, -6, 14, 15, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f05f54';
      ctx.beginPath();
      ctx.arc(0, -4, 16, Math.PI, 0, false);
      ctx.quadraticCurveTo(0, 1, -16, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff9ea';
      ctx.beginPath();
      ctx.arc(-6, -11, 3.2, 0, Math.PI * 2);
      ctx.arc(5, -13, 2.5, 0, Math.PI * 2);
      ctx.arc(8, -7, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawProp(ctx, p, time) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (p.kind === 'signpost') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#9c6b3d';
      roundRect(ctx, -3, -26, 6, 30, 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f2cf94';
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.lineTo(10, -22);
      ctx.lineTo(17, -17);
      ctx.lineTo(10, -12);
      ctx.lineTo(-14, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6db856';
      ctx.beginPath();
      ctx.arc(-2, -17, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'birdhouse') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#9c6b3d';
      roundRect(ctx, -3, -34, 6, 38, 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#82d4f0';
      roundRect(ctx, -11, -50, 22, 18, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f07d65';
      ctx.beginPath();
      ctx.moveTo(-15, -49);
      ctx.lineTo(0, -61);
      ctx.lineTo(15, -49);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#4a3525';
      ctx.beginPath();
      ctx.arc(0, -41, 3.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'lantern') {
      const glow = 0.25 + 0.12 * Math.sin(time * 4 + p.x);
      ctx.fillStyle = `rgba(255, 226, 128, ${glow})`;
      ctx.beginPath();
      ctx.arc(0, -18, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(42, 34, 20, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#aeb6ba';
      roundRect(ctx, -7, -6, 14, 10, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe582';
      roundRect(ctx, -5.5, -20, 11, 14, 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#9aa3a8';
      ctx.beginPath();
      ctx.moveTo(-12, -20);
      ctx.lineTo(0, -29);
      ctx.lineTo(12, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFlower(ctx, f, time) {
    const sway = Math.sin(time * 2.3 + f.phase) * 1.8;
    ctx.save();
    ctx.translate(f.x + sway, f.y);
    ctx.scale(f.scale, f.scale);

    // Subtle stem shadow dot
    ctx.fillStyle = 'rgba(42, 74, 34, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 2, f.r * 0.72, f.r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.kind === 'daisy') {
      ctx.fillStyle = f.color;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + f.phase * 0.2;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * f.r * 0.62, Math.sin(ang) * f.r * 0.62, f.r * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = f.center;
      ctx.beginPath();
      ctx.arc(0, 0, f.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.kind === 'tulip') {
      ctx.strokeStyle = '#3f8c46';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -4);
      ctx.stroke();

      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.moveTo(-f.r * 0.7, -3);
      ctx.quadraticCurveTo(-f.r * 0.85, -f.r * 1.4, -f.r * 0.25, -f.r * 1.15);
      ctx.lineTo(0, -f.r * 1.55);
      ctx.lineTo(f.r * 0.25, -f.r * 1.15);
      ctx.quadraticCurveTo(f.r * 0.85, -f.r * 1.4, f.r * 0.7, -3);
      ctx.quadraticCurveTo(0, 2, -f.r * 0.7, -3);
      ctx.closePath();
      ctx.fill();
    } else if (f.kind === 'bluebell') {
      ctx.strokeStyle = '#3c8c4a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.quadraticCurveTo(0, -6, 4, -8);
      ctx.stroke();
      ctx.fillStyle = f.color;
      [[-2.5, -3], [2.5, -6], [4.5, -2]].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, f.r * 0.46, Math.PI, 0);
        ctx.lineTo(bx + f.r * 0.52, by + f.r * 0.35);
        ctx.lineTo(bx - f.r * 0.52, by + f.r * 0.35);
        ctx.closePath();
        ctx.fill();
      });
    } else if (f.kind === 'lavender') {
      ctx.strokeStyle = '#4f9c54';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -10);
      ctx.stroke();
      ctx.fillStyle = f.color;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse((i % 2 === 0 ? -2 : 2), -2 - i * 2.5, 2.8, 1.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Poppy
      ctx.fillStyle = f.color;
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.4;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * f.r * 0.52, Math.sin(ang) * f.r * 0.52, f.r * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = f.center;
      ctx.beginPath();
      ctx.arc(0, 0, f.r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawFern(ctx, fern, time) {
    const sway = Math.sin(time * 2.1 + fern.phase) * 0.08;
    ctx.save();
    ctx.translate(fern.x, fern.y);
    ctx.rotate(sway);
    ctx.scale(fern.flip, 1);

    [-0.55, 0, 0.55].forEach((ang, idx) => {
      ctx.save();
      ctx.rotate(ang);
      const len = fern.size * (idx === 1 ? 1.05 : 0.84);
      ctx.fillStyle = idx === 1 ? '#4eb054' : '#3d9448';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-len * 0.32, -len * 0.55, 0, -len);
      ctx.quadraticCurveTo(len * 0.32, -len * 0.55, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(35, 82, 38, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -len * 0.85);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawReedCluster(ctx, r, time) {
    ctx.save();
    ctx.translate(r.x, r.y);
    for (let i = 0; i < r.stalks; i++) {
      const ox = (i - (r.stalks - 1) / 2) * 5.2;
      const sway = Math.sin(time * 2.2 + r.phase + i * 0.7) * 3;
      const h = 16 + (i % 2) * 7;

      ctx.strokeStyle = '#3d7d3f';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ox, 2);
      ctx.quadraticCurveTo(ox + sway * 0.5, -h * 0.5, ox + sway, -h);
      ctx.stroke();

      if (r.cattail && i === 1) {
        ctx.fillStyle = '#754728';
        roundRect(ctx, ox + sway - 3, -h + 2, 6, 9, 3);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawFish(ctx, f, time) {
    let x, y, ang;
    if (f.kind === 'ellipse') {
      const a = f.angle + time * f.speed;
      x = f.cx + Math.cos(a) * f.rx;
      y = f.cy + Math.sin(a) * f.ry;
      ang = a + (f.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
    } else {
      const rawT = (f.t + time * f.speed) % 1;
      const t = rawT < 0 ? rawT + 1 : rawT;
      x = f.ax + (f.bx - f.ax) * t + f.nx * f.lane;
      y = f.ay + (f.by - f.ay) * t + f.ny * f.lane;
      ang = Math.atan2(f.by - f.ay, f.bx - f.ax) + (f.speed < 0 ? Math.PI : 0);
    }

    const tailWag = Math.sin(time * 9 + f.size) * 0.35;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.globalAlpha = 0.62;

    // Tail fin
    ctx.save();
    ctx.translate(-f.size * 0.85, 0);
    ctx.rotate(tailWag);
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-f.size * 0.65, -f.size * 0.42);
    ctx.lineTo(-f.size * 0.65, f.size * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Koi body
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(f.size * 0.25, -f.size * 0.08, f.size * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBridge(ctx, b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    const hw = b.w / 2;
    const hh = b.h / 2;

    ctx.fillStyle = 'rgba(24, 58, 72, 0.35)';
    roundRect(ctx, -hw + 5, -hh + 7, b.w, b.h, 8);
    ctx.fill();

    ctx.fillStyle = '#cf9254';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundRect(ctx, -hw, -hh, b.w, b.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#996434';
    ctx.lineWidth = 2;
    if (b.horizontal) {
      const step = 18;
      for (let x = -hw + step; x < hw; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, -hh + 3);
        ctx.lineTo(x, hh - 3);
        ctx.stroke();
      }
      ctx.fillStyle = '#a86f3c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      roundRect(ctx, -hw, -hh - 4, b.w, 10, 4);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, -hw, hh - 6, b.w, 10, 4);
      ctx.fill();
      ctx.stroke();

      [-hw + 8, 0, hw - 8].forEach((px) => {
        ctx.fillStyle = '#8b582d';
        ctx.beginPath();
        ctx.arc(px, -hh + 1, 5.5, 0, Math.PI * 2);
        ctx.arc(px, hh - 1, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else {
      const step = 18;
      for (let y = -hh + step; y < hh; y += step) {
        ctx.beginPath();
        ctx.moveTo(-hw + 3, y);
        ctx.lineTo(hw - 3, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#a86f3c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      roundRect(ctx, -hw - 4, -hh, 10, b.h, 4);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, hw - 6, -hh, 10, b.h, 4);
      ctx.fill();
      ctx.stroke();

      [-hh + 10, 0, hh - 10].forEach((py) => {
        ctx.fillStyle = '#8b582d';
        ctx.beginPath();
        ctx.arc(-hw + 1, py, 5.5, 0, Math.PI * 2);
        ctx.arc(hw - 1, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    ctx.restore();
  }

  function drawBerry(ctx, berry, time) {
    if (berry.collected) return;
    const bob = Math.sin(time * 3.8 + berry.x * 0.05) * 3.5;

    ctx.save();
    ctx.translate(berry.x, berry.y);

    const glow = 0.28 + 0.14 * Math.sin(time * 5 + berry.y * 0.04);
    ctx.fillStyle = `rgba(255, 224, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, bob, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(42, 34, 20, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bob);

    ctx.fillStyle = '#56b54b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-4, -9, 6, 3.2, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(4.5, -9, 6, 3.2, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffbb38';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff1a6';
    ctx.beginPath();
    ctx.arc(-3.2, -3, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawHelpBubble(ctx, x, y, time, emphasis = 0) {
    const bob = Math.sin(time * 4.5) * 3.5;
    const scale = 1 + emphasis * 0.35 + Math.sin(time * 6) * 0.05;

    ctx.save();
    ctx.translate(x, y - 48 + bob);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(46, 36, 22, 0.18)';
    ctx.beginPath();
    ctx.arc(0, 3, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.moveTo(-4, 13);
    ctx.lineTo(4, 13);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 13.5);
    ctx.lineTo(0, 20);
    ctx.lineTo(4, 13.5);
    ctx.stroke();

    drawHeart(ctx, 0, 1, 10, '#f06454', INK, 1.5);
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(-1.4, -3.2, 2.8, 7.2);
    ctx.fillRect(-3.6, -1.0, 7.2, 2.8);

    ctx.restore();
  }

  function drawCompass(ctx, ranger, target, isSanctuary, time) {
    if (!target) return;
    const dx = target.x - ranger.x;
    const dy = target.y - ranger.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 110) return;

    const ang = Math.atan2(dy, dx);
    const orbit = 52 + Math.sin(time * 5) * 3.5;
    const ax = ranger.x + Math.cos(ang) * orbit;
    const ay = ranger.y - 12 + Math.sin(ang) * orbit;

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(ang);

    ctx.fillStyle = isSanctuary ? '#64cc55' : '#ffb838';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-7, -8);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawCornerCanopy(ctx, viewW, viewH, theme, time) {
    const sway = Math.sin(time * 1.4) * 3;
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = theme.foliage3;

    // Delicate top-left leaf accent tucked tightly in the corner
    [
      [8 + sway, 4, 42],
      [56 + sway * 0.6, -16, 36],
      [-14, 46 + sway * 0.4, 34],
    ].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Delicate top-right blossom accent tucked tightly in the corner
    ctx.fillStyle = theme.blossom1;
    [
      [viewW - 10 - sway, 4, 42],
      [viewW - 60 - sway * 0.5, -16, 34],
      [viewW + 14, 44 + sway * 0.4, 34],
    ].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  // ==================== MAIN WORLD RENDER ====================

  function drawWorld(ctx, state, viewW, viewH) {
    const level = state.level;
    const theme = window.GameLevels.THEMES[level.theme];
    const dec = level.decorations;
    const time = state.time;

    ctx.fillStyle = theme.grassDeep;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(state.camOffsetX, state.camOffsetY);
    ctx.scale(state.viewScale, state.viewScale);
    ctx.translate(-state.camX, -state.camY);

    // 1. Baked painterly terrain canvas (meadow contours, stippled grass, paths, pebbles, multi-layer river!)
    ctx.drawImage(getTerrainCanvas(level), 0, 0);

    // 2. Animated water details (swimming koi, drifting current ribbons, shimmering caustics, stones)
    dec.fish.forEach((f) => drawFish(ctx, f, time));

    level.water.forEach((w) => {
      if (w.kind === 'ellipse') {
        const rOff = (Math.sin(time * 2.2) + 1) * 5;
        ctx.strokeStyle = theme.waterLight;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(w.x - 20, w.y - 24, 24 + rOff, 13 + rOff * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(w.x + 30, w.y + 22, 18 + rOff * 0.65, 9 + rOff * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (w.kind === 'stream') {
        ctx.save();
        ctx.globalAlpha = 0.52;
        ctx.setLineDash([34, 44]);
        ctx.lineDashOffset = -time * 28;
        strokePolyline(ctx, w.points, 5, theme.waterLight, 'round', 'round');
        ctx.lineDashOffset = -time * 22 + 28;
        strokePolyline(ctx, w.points, 3, '#ffffff', 'round', 'round');
        ctx.restore();
      }
    });

    // Smooth shoreline stones with pulsing white foam rings
    dec.riverStones.forEach((st) => {
      const foam = 0.5 + 0.5 * Math.sin(time * 3 + st.phase);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.42 + foam * 0.25})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(st.x, st.y, st.r + 3 + foam * 3, (st.r + 3 + foam * 3) * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#a4b0b4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(st.x, st.y, st.r, st.r * 0.68, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#d4dee2';
      ctx.beginPath();
      ctx.ellipse(st.x - 2.5, st.y - 2, st.r * 0.42, st.r * 0.24, -0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Lily pads & lotus blossoms
    dec.lilies.forEach((l) => {
      ctx.save();
      ctx.translate(l.x, l.y + Math.sin(time * 2 + l.x) * 1.4);
      ctx.rotate(l.rot);
      ctx.fillStyle = '#57b85a';
      ctx.strokeStyle = '#337035';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, l.r, 0.25, Math.PI * 2 - 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (l.blossom) {
        ctx.fillStyle = l.blossomColor || '#ffcade';
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(2 + Math.cos(pa) * 3.5, -1 + Math.sin(pa) * 3.5, 3.6, 2.2, pa, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffe57a';
        ctx.beginPath();
        ctx.arc(2, -1, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 3. Wooden bridges
    level.bridges.forEach((b) => drawBridge(ctx, b));

    // 4. Swaying reeds, woodland ferns, grass tufts & multi-species wildflowers
    dec.reeds.forEach((r) => drawReedCluster(ctx, r, time));
    dec.ferns.forEach((fn) => drawFern(ctx, fn, time));

    dec.tufts.forEach((t) => {
      const sway = Math.sin(time * 2.4 + t.phase) * 2.2;
      ctx.strokeStyle = theme.grassEdge;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(t.x, t.y);
      ctx.lineTo(t.x - t.size * 0.45 + sway, t.y - t.size);
      ctx.moveTo(t.x, t.y);
      ctx.lineTo(t.x + sway * 0.6, t.y - t.size * 1.18);
      ctx.moveTo(t.x, t.y);
      ctx.lineTo(t.x + t.size * 0.48 + sway, t.y - t.size * 0.92);
      ctx.stroke();
    });

    dec.flowers.forEach((f) => drawFlower(ctx, f, time));

    // 5. Whistle waves
    state.waves.forEach((w) => {
      ctx.save();
      ctx.strokeStyle = w.color;
      ctx.globalAlpha = Math.max(0, w.life);
      ctx.lineWidth = 5 * w.life + 2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 7. Depth-sorted entities (sanctuary, trees, props, berries, animals, ranger)
    const drawList = [];
    const hasFollowing = state.animals.some((a) => a.status === 'following');
    const safeCount = state.animals.filter((a) => a.status === 'safe').length;

    drawList.push({
      y: level.sanctuary.y + 8,
      draw: () =>
        drawSanctuary(
          ctx,
          level.sanctuary.x,
          level.sanctuary.y,
          time,
          hasFollowing,
          safeCount,
          state.animals.length
        ),
    });

    level.obstacles.forEach((o) => {
      drawList.push({
        y: o.y + 8,
        draw: () => drawObstacle(ctx, o, theme, time),
      });
    });

    (level.props || []).forEach((p) => {
      drawList.push({
        y: p.y + 4,
        draw: () => drawProp(ctx, p, time),
      });
    });

    state.berries.forEach((b) => {
      if (!b.collected) {
        drawList.push({
          y: b.y + 6,
          draw: () => drawBerry(ctx, b, time),
        });
      }
    });

    state.animals.forEach((a) => {
      drawList.push({
        y: a.y + 6,
        draw: () => {
          const isMoving = a.speed > 10;
          const hop =
            a.status === 'following' || a.status === 'safe'
              ? Math.abs(Math.sin(time * (isMoving ? 10 : 4.2) + a.phase)) * (isMoving ? 6 : 3.2)
              : Math.sin(time * 2.5 + a.phase) * 1.2;

          ctx.save();
          ctx.translate(a.x, a.y);

          ctx.fillStyle = 'rgba(42, 34, 20, 0.22)';
          ctx.beginPath();
          ctx.ellipse(0, 14, 14, 6.2, 0, 0, Math.PI * 2);
          ctx.fill();

          if (a.status === 'injured') {
            const p = 0.5 + 0.5 * Math.sin(time * 4 + a.phase);
            ctx.fillStyle = `rgba(255, 224, 130, ${0.24 + p * 0.16})`;
            ctx.beginPath();
            ctx.ellipse(0, 6, 30 + p * 5, 19 + p * 3, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.translate(0, -hop);
          ctx.scale(1.12, 1.12);
          if (a.facingX < -0.1) ctx.scale(-1, 1);
          drawAnimalArt(ctx, a.type, {
            happy: a.status !== 'injured',
            injured: a.status === 'injured',
            time: time + a.phase,
          });
          ctx.restore();

          if (a.status === 'injured') {
            drawHelpBubble(ctx, a.x, a.y - 4, time + a.phase, a.pingTimer);

            // Clear species badge so young kids easily recognize each injured animal
            ctx.save();
            ctx.translate(a.x, a.y + 30);
            ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
            const tagW = Math.max(52, ctx.measureText(a.label).width + 18);
            ctx.fillStyle = 'rgba(255, 253, 247, 0.94)';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 2;
            roundRect(ctx, -tagW / 2, -10, tagW, 20, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = INK;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(a.label, 0, 0.5);
            ctx.restore();

            if (a.rescueProgress > 0.01) {
              ctx.save();
              ctx.translate(a.x, a.y - 4);
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
              ctx.lineWidth = 7;
              ctx.beginPath();
              ctx.arc(0, 0, 35, 0, Math.PI * 2);
              ctx.stroke();

              ctx.strokeStyle = '#62c856';
              ctx.lineWidth = 5;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(0, 0, 35, -Math.PI / 2, -Math.PI / 2 + a.rescueProgress * Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }

          if (a.status === 'safe' && Math.sin(time * 2.2 + a.phase) > 0.45) {
            drawHeart(ctx, a.x + 12, a.y - 30 - hop, 5.5, '#f47b72', INK, 1.2);
          }
        },
      });
    });

    drawList.push({
      y: state.ranger.y + 8,
      draw: () => drawRanger(ctx, state.ranger, state, time),
    });

    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((item) => item.draw());

    // 8. Compass arrow
    if (state.mode === 'playing') {
      drawCompass(ctx, state.ranger, state.compassTarget, state.compassIsSanctuary, time);
    }

    // 9. Ambient drifting blossom petals floating lazily on the breeze
    for (let i = 0; i < 14; i++) {
      const px = ((i * 173 + time * (16 + (i % 4) * 5)) % (window.GameLevels.WORLD_W + 60)) - 30;
      const py = ((i * 119 + time * (10 + (i % 3) * 4) + Math.sin(time * 1.4 + i) * 26) % (window.GameLevels.WORLD_H + 40)) - 20;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * 1.3 + i);
      ctx.fillStyle = i % 3 === 0 ? '#fffbe6' : theme.petalColor;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 10. Butterflies & shimmering dragonflies
    state.butterflies.forEach((b) => {
      const flap = Math.abs(Math.sin(time * 12 + b.phase));
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = b.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(-4 * flap, -3, 5.5 * Math.max(0.25, flap), 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(4 * flap, -3, 5.5 * Math.max(0.25, flap), 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Cute turquoise dragonflies darting lightly over each pond & river
    level.water.forEach((w, wi) => {
      let cx = w.x;
      let cy = w.y;
      if (w.kind === 'stream') {
        const midPt = w.points[Math.floor(w.points.length / 2)];
        cx = midPt[0];
        cy = midPt[1];
      }
      const dx = cx + Math.sin(time * 1.2 + wi) * 85;
      const dy = cy + Math.cos(time * 1.7 + wi * 2) * 38;
      const wingBuzz = 0.5 + 0.5 * Math.sin(time * 36);
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(Math.cos(time * 1.2 + wi) * 0.45);
      ctx.fillStyle = 'rgba(215, 252, 255, 0.78)';
      ctx.beginPath();
      ctx.ellipse(-4, -3, 6, 1.8 + wingBuzz, -0.3, 0, Math.PI * 2);
      ctx.ellipse(4, -3, 6, 1.8 + wingBuzz, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3ad6e8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      roundRect(ctx, -6, -1.8, 12, 3.6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 11. Fireflies (woods & sunset)
    if (theme.fireflies) {
      state.fireflies.forEach((ff) => {
        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 3 + ff.phase));
        ctx.save();
        ctx.fillStyle = `rgba(255, 240, 140, ${glow * 0.45})`;
        ctx.beginPath();
        ctx.arc(ff.x, ff.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 252, 210, ${glow})`;
        ctx.beginPath();
        ctx.arc(ff.x, ff.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // 12. Cheerful gameplay particles
    state.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      if (p.kind === 'heart') {
        drawHeart(ctx, 0, 0, p.size, p.color, INK, 1.1);
      } else if (p.kind === 'star') {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.rotate(p.rot);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
          const px = Math.cos(a) * p.size;
          const py = Math.sin(a) * p.size;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'confetti') {
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    if (theme.tintOverlay) {
      ctx.fillStyle = theme.tintOverlay;
      ctx.fillRect(0, 0, window.GameLevels.WORLD_W, window.GameLevels.WORLD_H);
    }

    ctx.restore();

    // 13. Soft diagonal drifting sunbeams filtering across the forest
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const bx = viewW * (0.14 + i * 0.3) + Math.sin(time * 0.35 + i * 1.8) * 30;
      const bw = 95 + i * 24;
      const beamGrad = ctx.createLinearGradient(bx, 0, bx + 160, viewH * 0.9);
      beamGrad.addColorStop(0, theme.sunRay);
      beamGrad.addColorStop(1, 'rgba(255, 250, 210, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + bw, 0);
      ctx.lineTo(bx + bw + 210, viewH);
      ctx.lineTo(bx + 170, viewH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 14. Delicate storybook canopy corner framing
    drawCornerCanopy(ctx, viewW, viewH, theme, time);
  }

  window.GameRenderer = {
    drawWorld,
    drawAnimalPortrait,
    drawRangerPortrait,
  };
})();
