// Storybook Canvas 2D Renderer for Wildlife Rescue.
// Pure procedural vector illustrations — no external image files required.

(function () {
  const INK = '#4a3525';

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
        // Little worried brow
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

  // Draws any of the 8 adorable animals centered at (0, 0), standing around y = 14.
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
      // Cotton tail
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-13, 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Body
      ctx.fillStyle = '#f5efe6';
      ctx.beginPath();
      ctx.ellipse(0, 6, 13, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Feet
      ctx.fillStyle = '#ebe1d3';
      ctx.beginPath();
      ctx.ellipse(-6, 14, 5, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(6, 14, 5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ears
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

      // Head
      ctx.fillStyle = '#faf5ee';
      ctx.beginPath();
      ctx.ellipse(0, -6, 12.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCheeks(ctx, 0, -2.5, 7.5, 3.2);
      drawEyes(ctx, 0, -6.5, 5, happy, injured, 2.3);
      // Nose
      ctx.fillStyle = '#ef9da6';
      ctx.beginPath();
      ctx.ellipse(0, -2.5, 2.6, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (injured) drawBandage(ctx, 7, 7, 0.4, 0.9);
    } else if (type === 'fox') {
      // Fluffy tail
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

      // Body
      ctx.fillStyle = '#e87d39';
      ctx.beginPath();
      ctx.ellipse(0, 7, 12.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cream belly
      ctx.fillStyle = '#fff3de';
      ctx.beginPath();
      ctx.ellipse(0, 9.5, 6.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Paws
      ctx.fillStyle = '#4a3525';
      ctx.beginPath();
      ctx.ellipse(-5.5, 15, 3.8, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(5.5, 15, 3.8, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ears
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

      // Head
      ctx.fillStyle = '#eb8642';
      ctx.beginPath();
      ctx.ellipse(0, -6, 13.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // White cheeks mask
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
      // Tail feathers
      ctx.fillStyle = '#3b8ec4';
      ctx.beginPath();
      ctx.ellipse(-11, 6, 7, 3.8, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Legs
      ctx.beginPath();
      ctx.moveTo(-3, 11);
      ctx.lineTo(-4, 17);
      ctx.moveTo(4, 11);
      ctx.lineTo(5, 17);
      ctx.stroke();

      // Plump body
      ctx.fillStyle = '#5bb7e8';
      ctx.beginPath();
      ctx.ellipse(0, 1, 13.5, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cozy belly
      ctx.fillStyle = '#e7f6ff';
      ctx.beginPath();
      ctx.ellipse(2, 5.5, 8.5, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Little tuft on top
      ctx.fillStyle = '#479ed4';
      ctx.beginPath();
      ctx.ellipse(-2, -12, 4, 2.8, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wing
      ctx.save();
      ctx.translate(-4, 1);
      ctx.rotate(injured ? 0.55 : wingFlap);
      ctx.fillStyle = '#3c96cc';
      ctx.beginPath();
      ctx.ellipse(-2, 2, 7.5, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Beak
      ctx.fillStyle = '#ffc544';
      ctx.beginPath();
      ctx.moveTo(9.5, -2.5);
      ctx.lineTo(17.5, 0.5);
      ctx.lineTo(9.5, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawCheeks(ctx, 2, 1.5, 4.5, 2.6);
      drawEyes(ctx, 2.5, -3.5, 4.6, happy, injured, 2.2);
      if (injured) drawBandage(ctx, -6, 3, -0.2, 0.85);
    } else if (type === 'deer') {
      // Tiny tail
      ctx.fillStyle = '#f5e8d2';
      ctx.beginPath();
      ctx.arc(-13, 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Legs
      ctx.fillStyle = '#a8703f';
      [-7, 6].forEach((lx) => {
        roundRect(ctx, lx - 2.6, 10, 5.2, 9, 2.5);
        ctx.fill();
        ctx.stroke();
      });

      // Body
      ctx.fillStyle = '#c88d55';
      ctx.beginPath();
      ctx.ellipse(0, 7, 13.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cream spots
      ctx.fillStyle = '#fff2d8';
      [[-5, 5, 2.4], [2, 3.5, 2], [6, 7.5, 2.2], [-1, 8.5, 1.8]].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });

      // Neck & ears
      [-1, 1].forEach((s) => {
        ctx.fillStyle = '#c88d55';
        ctx.beginPath();
        ctx.ellipse(s * 11, -12, 6, 3.4, s * -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f5d2be';
        ctx.beginPath();
        ctx.ellipse(s * 11, -12, 3.2, 1.8, s * -0.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Little antlers/buds
      ctx.strokeStyle = '#7c5333';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-4, -15);
      ctx.lineTo(-5.5, -21);
      ctx.moveTo(4, -15);
      ctx.lineTo(5.5, -21);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;

      // Head
      ctx.fillStyle = '#d39860';
      ctx.beginPath();
      ctx.ellipse(0, -6.5, 11.5, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Muzzle
      ctx.fillStyle = '#f8e6cc';
      ctx.beginPath();
      ctx.ellipse(0, -1, 6.2, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCheeks(ctx, 0, -2.5, 7, 2.8);
      drawEyes(ctx, 0, -7.5, 5, happy, injured, 2.3);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(0, -2.4, 2.4, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      if (injured) drawBandage(ctx, 6, 12, 0.15, 0.85);
    } else if (type === 'owl') {
      // Feet
      ctx.fillStyle = '#efb349';
      [-5, 5].forEach((fx) => {
        ctx.beginPath();
        ctx.ellipse(fx, 15, 4, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Ear tufts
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

      // Plump body
      ctx.fillStyle = '#9c7353';
      ctx.beginPath();
      ctx.ellipse(0, 1, 13.5, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Speckled belly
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

      // Wings
      [-1, 1].forEach((s) => {
        ctx.fillStyle = '#7e593e';
        ctx.beginPath();
        ctx.ellipse(s * 12.5, 2.5, 4.5, 8.5, s * -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Face discs
      ctx.fillStyle = '#f8ebd4';
      ctx.beginPath();
      ctx.arc(-5.2, -5.5, 5.5, 0, Math.PI * 2);
      ctx.arc(5.2, -5.5, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawEyes(ctx, 0, -5.5, 5.2, happy, injured, 2.4);

      // Beak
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
      // Feet
      ctx.fillStyle = '#77bd68';
      [[-10, 9], [10, 9], [-8, -2], [8, -2]].forEach(([fx, fy]) => {
        ctx.beginPath();
        ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Tail
      ctx.fillStyle = '#77bd68';
      ctx.beginPath();
      ctx.moveTo(-14, 5);
      ctx.lineTo(-19, 8);
      ctx.lineTo(-13, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shell
      ctx.fillStyle = '#538e4c';
      ctx.beginPath();
      ctx.ellipse(0, 4, 14.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Shell rim & pattern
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

      // Head peeking forward
      ctx.fillStyle = '#84c973';
      ctx.beginPath();
      ctx.ellipse(0, -10.5, 9, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCheeks(ctx, 0, -8, 5.6, 2.5);
      drawEyes(ctx, 0, -11.5, 3.8, happy, injured, 2.1);
      if (injured) drawBandage(ctx, 5, 2, 0.35, 0.9);
    } else if (type === 'duckling') {
      // Cute webbed feet
      ctx.fillStyle = '#f79c34';
      ctx.beginPath();
      ctx.ellipse(-5, 14.5, 5, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 14.5, 5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tail
      ctx.fillStyle = '#ffd84d';
      ctx.beginPath();
      ctx.ellipse(-12, 5, 6, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Body
      ctx.fillStyle = '#ffe05d';
      ctx.beginPath();
      ctx.ellipse(0, 5, 13, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.fillStyle = '#ffe46c';
      ctx.beginPath();
      ctx.arc(0, -7, 10.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Feather tuft
      ctx.fillStyle = '#ffd13a';
      ctx.beginPath();
      ctx.ellipse(0, -18.5, 3.2, 4.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wing
      ctx.save();
      ctx.translate(-7, 5);
      ctx.rotate(injured ? 0.45 : Math.sin(time * 8) * 0.1);
      ctx.fillStyle = '#f5ca3d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 4.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Bill
      ctx.fillStyle = '#f79c34';
      ctx.beginPath();
      ctx.ellipse(0, -3.5, 5.2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCheeks(ctx, 0, -4, 6.6, 2.5);
      drawEyes(ctx, 0, -8.5, 4.6, happy, injured, 2.1);
      if (injured) drawBandage(ctx, 6, 6, 0.35, 0.85);
    } else if (type === 'bear') {
      // Round ears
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

      // Body
      ctx.fillStyle = '#8e5c3a';
      ctx.beginPath();
      ctx.ellipse(0, 7, 14, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Belly patch
      ctx.fillStyle = '#dfb48d';
      ctx.beginPath();
      ctx.ellipse(0, 8.5, 7.6, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Paws
      ctx.fillStyle = '#73482c';
      ctx.beginPath();
      ctx.ellipse(-6.5, 15.5, 4.6, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(6.5, 15.5, 4.6, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.fillStyle = '#996441';
      ctx.beginPath();
      ctx.ellipse(0, -6.5, 13, 11.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Snout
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

  function drawRanger(ctx, ranger, time) {
    const walking = ranger.speed > 8;
    const stride = walking ? Math.sin(ranger.walkPhase * 2) : 0;
    const bob = walking ? Math.abs(Math.sin(ranger.walkPhase * 2)) * 4.5 : Math.sin(time * 2.8) * 1.4;
    const facing = ranger.facingX < -0.1 ? -1 : 1;

    ctx.save();
    ctx.translate(ranger.x, ranger.y);

    // Shadow
    ctx.fillStyle = 'rgba(46, 36, 22, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);
    ctx.scale(facing, 1);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Backpack with rescue cross
    ctx.fillStyle = '#cc5b47';
    roundRect(ctx, -20, -18, 12, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff7e6';
    ctx.fillRect(-15.5, -12, 3, 8);
    ctx.fillRect(-18, -9.5, 8, 3);

    // Boots (swing while walking)
    ctx.fillStyle = '#6f482c';
    ctx.beginPath();
    ctx.ellipse(-6 + stride * 4.5, 11, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(6 - stride * 4.5, 11, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ranger vest & body
    ctx.fillStyle = '#5ca149';
    roundRect(ctx, -12, -16, 24, 24, 9);
    ctx.fill();
    ctx.stroke();

    // Khaki inner shirt V + belt
    ctx.fillStyle = '#f2dfb8';
    ctx.beginPath();
    ctx.moveTo(-4, -15);
    ctx.lineTo(4, -15);
    ctx.lineTo(1, -2);
    ctx.lineTo(-1, -2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#734b2e';
    ctx.fillRect(-12, 0, 24, 4.5);
    ctx.fillStyle = '#ffd15c';
    roundRect(ctx, -3, -0.5, 6, 5.5, 1.5);
    ctx.fill();
    ctx.stroke();

    // Arms
    ctx.fillStyle = '#f5cfa8';
    ctx.beginPath();
    ctx.arc(13, -6 + stride * 2.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Scarf
    ctx.fillStyle = '#f0a63b';
    roundRect(ctx, -11, -20, 22, 6, 3);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#f9d5b2';
    ctx.beginPath();
    ctx.arc(0, -30, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy cheeks & cheerful face
    drawCheeks(ctx, 2, -26.5, 6.5, 3);
    drawEyes(ctx, 2.5, -30.5, 4.5, false, false, 2.2);
    ctx.beginPath();
    ctx.arc(2.5, -26, 3.6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Ranger wide-brim hat
    ctx.fillStyle = '#d1a464';
    ctx.beginPath();
    ctx.ellipse(0, -39.5, 21, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#bc8d4e';
    ctx.beginPath();
    ctx.moveTo(-12, -40);
    ctx.quadraticCurveTo(-11, -55, 0, -54);
    ctx.quadraticCurveTo(11, -55, 12, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hat band & leaf badge
    ctx.fillStyle = '#4c8e3c';
    roundRect(ctx, -11.5, -44, 23, 5, 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd85d';
    ctx.beginPath();
    ctx.arc(2, -41.5, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawSanctuary(ctx, sx, sy, time, highlight, safeCount, totalCount) {
    ctx.save();
    ctx.translate(sx, sy);

    // Pulsing warm welcome mat ring
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    const matRadius = highlight ? 66 + pulse * 8 : 60;
    ctx.fillStyle = highlight
      ? `rgba(255, 226, 118, ${0.34 + pulse * 0.22})`
      : 'rgba(244, 225, 184, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 12, matRadius, matRadius * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlight) {
      ctx.strokeStyle = `rgba(255, 200, 68, ${0.65 + pulse * 0.3})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.ellipse(0, 12, matRadius + 4, (matRadius + 4) * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Shadow under tent
    ctx.fillStyle = 'rgba(46, 36, 22, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 56, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cozy picnic rug in front of tent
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

    // Warm striped side panels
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

    // Dark cozy tent doorway
    ctx.fillStyle = '#5c4130';
    ctx.beginPath();
    ctx.moveTo(-16, 12);
    ctx.quadraticCurveTo(0, -24, 16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Medical heart badge above doorway
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(0, -25, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawHeart(ctx, 0, -23.5, 8.5, '#ef6656', INK, 1.5);

    // Fluttering flag on tent pole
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

    // Safe counter sign pill tucked neatly below the rug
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

  function drawObstacle(ctx, o, theme, time) {
    ctx.save();
    ctx.translate(o.x, o.y);

    const sway = Math.sin(time * 1.8 + o.x * 0.02) * 2.2;

    if (o.kind === 'tree') {
      // Shadow
      ctx.fillStyle = 'rgba(42, 34, 20, 0.2)';
      ctx.beginPath();
      ctx.ellipse(4, 14, o.r * 1.15, o.r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.fillStyle = '#9b673c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      roundRect(ctx, -o.r * 0.28, -o.r * 0.3, o.r * 0.56, o.r * 0.78, 6);
      ctx.fill();
      ctx.stroke();

      // Fluffy storybook canopy
      const c1 = o.variant === 0 ? theme.foliage1 : theme.foliage3;
      const c2 = o.variant === 0 ? theme.foliage2 : theme.foliage1;
      ctx.translate(sway, 0);

      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(-o.r * 0.48, -o.r * 0.55, o.r * 0.68, 0, Math.PI * 2);
      ctx.arc(o.r * 0.48, -o.r * 0.5, o.r * 0.66, 0, Math.PI * 2);
      ctx.arc(0, -o.r * 0.95, o.r * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner sunlit puff
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(-o.r * 0.2, -o.r * 0.98, o.r * 0.5, 0, Math.PI * 2);
      ctx.arc(o.r * 0.3, -o.r * 0.62, o.r * 0.42, 0, Math.PI * 2);
      ctx.fill();

      // Tiny highlight dot
      ctx.fillStyle = 'rgba(255, 255, 215, 0.32)';
      ctx.beginPath();
      ctx.arc(-o.r * 0.28, -o.r * 1.15, o.r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === 'bush') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.18)';
      ctx.beginPath();
      ctx.ellipse(2, 10, o.r * 1.05, o.r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.foliage1;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-o.r * 0.45, 0, o.r * 0.62, 0, Math.PI * 2);
      ctx.arc(o.r * 0.45, 2, o.r * 0.58, 0, Math.PI * 2);
      ctx.arc(0, -o.r * 0.26, o.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.foliage2;
      ctx.beginPath();
      ctx.arc(-o.r * 0.18, -o.r * 0.32, o.r * 0.42, 0, Math.PI * 2);
      ctx.fill();

      // Little cute pink berries
      ctx.fillStyle = '#f26a6a';
      [[-7, -2], [8, 0], [1, -9]].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (o.kind === 'rock') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.18)';
      ctx.beginPath();
      ctx.ellipse(2, 9, o.r * 1.05, o.r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#9aa1a4';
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

      ctx.fillStyle = '#c0c7ca';
      ctx.beginPath();
      ctx.ellipse(-o.r * 0.25, -o.r * 0.32, o.r * 0.42, o.r * 0.24, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === 'log') {
      ctx.fillStyle = 'rgba(42, 34, 20, 0.2)';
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

      ctx.fillStyle = '#6db85c';
      ctx.beginPath();
      ctx.ellipse(-o.r * 0.3, -o.r * 0.45, 8, 4, 0, 0, Math.PI * 2);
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

      ctx.fillStyle = '#e55c4e';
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

  function drawBridge(ctx, b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    const hw = b.w / 2;
    const hh = b.h / 2;

    // Shadow on water
    ctx.fillStyle = 'rgba(30, 62, 74, 0.32)';
    roundRect(ctx, -hw + 4, -hh + 6, b.w, b.h, 8);
    ctx.fill();

    // Wooden deck
    ctx.fillStyle = '#c98e54';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundRect(ctx, -hw, -hh, b.w, b.h, 7);
    ctx.fill();
    ctx.stroke();

    // Planks
    ctx.strokeStyle = '#996535';
    ctx.lineWidth = 2;
    if (b.horizontal) {
      const step = 18;
      for (let x = -hw + step; x < hw; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, -hh + 3);
        ctx.lineTo(x, hh - 3);
        ctx.stroke();
      }
      // Side rails
      ctx.fillStyle = '#a86f3c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      roundRect(ctx, -hw, -hh - 4, b.w, 10, 4);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, -hw, hh - 6, b.w, 10, 4);
      ctx.fill();
      ctx.stroke();

      // Posts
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

    // Warm golden glow
    const glow = 0.25 + 0.14 * Math.sin(time * 5 + berry.y * 0.04);
    ctx.fillStyle = `rgba(255, 224, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, bob, 20, 0, Math.PI * 2);
    ctx.fill();

    // Shadow
    ctx.fillStyle = 'rgba(42, 34, 20, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bob);

    // Leaves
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

    // Berry body
    ctx.fillStyle = '#ffbb38';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sparkle highlight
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

    // Bubble shadow
    ctx.fillStyle = 'rgba(46, 36, 22, 0.18)';
    ctx.beginPath();
    ctx.arc(0, 3, 15, 0, Math.PI * 2);
    ctx.fill();

    // Speech bubble
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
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

    // Coral heart + tiny white cross inside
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

  function drawWorld(ctx, state, viewW, viewH) {
    const level = state.level;
    const theme = window.GameLevels.THEMES[level.theme];
    const time = state.time;

    // Soft outer background matching grass edge so no hard borders ever show
    ctx.fillStyle = theme.grassEdge;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(state.camOffsetX, state.camOffsetY);
    ctx.scale(state.viewScale, state.viewScale);
    ctx.translate(-state.camX, -state.camY);

    // 1. Base meadow grass
    ctx.fillStyle = theme.grassBase;
    ctx.fillRect(0, 0, window.GameLevels.WORLD_W, window.GameLevels.WORLD_H);

    // Gentle sunlit grass patches for painterly depth
    ctx.fillStyle = theme.grassAlt;
    [
      [210, 210, 150, 95],
      [1040, 190, 175, 110],
      [350, 620, 180, 105],
      [1060, 610, 190, 120],
      [680, 410, 240, 150],
    ].forEach(([px, py, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle meadow border rim
    ctx.strokeStyle = theme.grassEdge;
    ctx.lineWidth = 36;
    ctx.strokeRect(0, 0, window.GameLevels.WORLD_W, window.GameLevels.WORLD_H);

    // 2. Winding dirt paths
    level.paths.forEach((p) => strokePolyline(ctx, p.points, p.width + 14, theme.pathEdge));
    level.paths.forEach((p) => strokePolyline(ctx, p.points, p.width, theme.pathMain));

    // 3. Soft mud puddles
    level.mud.forEach((m) => {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.fillStyle = '#a67b52';
      ctx.strokeStyle = '#845e3c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, m.rx, m.ry, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(130, 92, 58, 0.6)';
      ctx.beginPath();
      ctx.ellipse(-m.rx * 0.25, -m.ry * 0.15, m.rx * 0.45, m.ry * 0.35, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 244, 214, 0.22)';
      ctx.beginPath();
      ctx.ellipse(m.rx * 0.2, m.ry * 0.18, m.rx * 0.22, m.ry * 0.14, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 4. Water bodies (ponds & winding rivers)
    level.water.forEach((w) => {
      if (w.kind === 'ellipse') {
        ctx.fillStyle = theme.waterBank;
        ctx.beginPath();
        ctx.ellipse(w.x, w.y, w.rx + 12, w.ry + 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = theme.waterMain;
        ctx.beginPath();
        ctx.ellipse(w.x, w.y, w.rx, w.ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // Animated water shimmer rings
        ctx.strokeStyle = theme.waterLight;
        ctx.lineWidth = 3;
        const rOff = (Math.sin(time * 2.2) + 1) * 4;
        ctx.beginPath();
        ctx.ellipse(w.x - 18, w.y - 22, 26 + rOff, 14 + rOff * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(w.x + 28, w.y + 24, 18 + rOff * 0.7, 9 + rOff * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (w.kind === 'stream') {
        strokePolyline(ctx, w.points, w.halfWidth * 2 + 22, theme.waterBank, 'round', 'round');
        strokePolyline(ctx, w.points, w.halfWidth * 2, theme.waterMain, 'round', 'round');

        // Gentle moving water highlights
        ctx.save();
        ctx.setLineDash([28, 38]);
        ctx.lineDashOffset = -time * 24;
        strokePolyline(ctx, w.points, 5, theme.waterLight, 'round', 'round');
        ctx.restore();
      }
    });

    // Lily pads & blossoms
    level.decorations.lilies.forEach((l) => {
      ctx.save();
      ctx.translate(l.x, l.y + Math.sin(time * 2 + l.x) * 1.4);
      ctx.rotate(l.rot);
      ctx.fillStyle = '#5fb85c';
      ctx.strokeStyle = '#3b7b39';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, l.r, 0.25, Math.PI * 2 - 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (l.blossom) {
        ctx.fillStyle = '#ffcade';
        ctx.beginPath();
        ctx.arc(2, -1, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe57a';
        ctx.beginPath();
        ctx.arc(2, -1, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 5. Bridges
    level.bridges.forEach((b) => drawBridge(ctx, b));

    // 6. Swaying grass tufts & wildflowers
    level.decorations.tufts.forEach((t) => {
      const sway = Math.sin(time * 2.4 + t.phase) * 2;
      ctx.strokeStyle = theme.grassEdge;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(t.x, t.y);
      ctx.lineTo(t.x - t.size * 0.45 + sway, t.y - t.size);
      ctx.moveTo(t.x, t.y);
      ctx.lineTo(t.x + sway * 0.6, t.y - t.size * 1.15);
      ctx.moveTo(t.x, t.y);
      ctx.lineTo(t.x + t.size * 0.48 + sway, t.y - t.size * 0.9);
      ctx.stroke();
    });

    level.decorations.flowers.forEach((f) => {
      const sway = Math.sin(time * 2.1 + f.phase) * 1.5;
      ctx.save();
      ctx.translate(f.x + sway, f.y);
      ctx.fillStyle = f.color;
      for (let i = 0; i < f.petals; i++) {
        const ang = (i / f.petals) * Math.PI * 2 + f.phase * 0.1;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * f.r * 0.62, Math.sin(ang) * f.r * 0.62, f.r * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffcb47';
      ctx.beginPath();
      ctx.arc(0, 0, f.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 7. Tap-to-walk target marker
    if (state.moveTarget) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 8);
      ctx.save();
      ctx.translate(state.moveTarget.x, state.moveTarget.y);
      ctx.strokeStyle = `rgba(255, 247, 230, ${0.75})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14 + pulse * 6, (14 + pulse * 6) * 0.6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Expanding whistle waves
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

    // 9. Depth-sorted entities (sanctuary, obstacles, berries, animals, ranger)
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

          // Soft shadow
          ctx.fillStyle = 'rgba(42, 34, 20, 0.22)';
          ctx.beginPath();
          ctx.ellipse(0, 14, 14, 6.2, 0, 0, Math.PI * 2);
          ctx.fill();

          // Soft ring highlight if injured
          if (a.status === 'injured') {
            const p = 0.5 + 0.5 * Math.sin(time * 4 + a.phase);
            ctx.fillStyle = `rgba(255, 224, 130, ${0.22 + p * 0.16})`;
            ctx.beginPath();
            ctx.ellipse(0, 6, 30 + p * 5, 19 + p * 3, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.translate(0, -hop);
          if (a.facingX < -0.1) ctx.scale(-1, 1);
          drawAnimalArt(ctx, a.type, {
            happy: a.status !== 'injured',
            injured: a.status === 'injured',
            time: time + a.phase,
          });
          ctx.restore();

          // Help bubble above injured animal
          if (a.status === 'injured') {
            drawHelpBubble(ctx, a.x, a.y, time + a.phase, a.pingTimer);

            // Healing progress ring when ranger is soothing the animal
            if (a.rescueProgress > 0.01) {
              ctx.save();
              ctx.translate(a.x, a.y - 4);
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
              ctx.lineWidth = 7;
              ctx.beginPath();
              ctx.arc(0, 0, 32, 0, Math.PI * 2);
              ctx.stroke();

              ctx.strokeStyle = '#62c856';
              ctx.lineWidth = 5;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(
                0,
                0,
                32,
                -Math.PI / 2,
                -Math.PI / 2 + a.rescueProgress * Math.PI * 2
              );
              ctx.stroke();
              ctx.restore();
            }
          }

          // Floating tiny heart above safe animals at the tent
          if (a.status === 'safe' && Math.sin(time * 2.2 + a.phase) > 0.45) {
            drawHeart(ctx, a.x + 12, a.y - 30 - hop, 5.5, '#f47b72', INK, 1.2);
          }
        },
      });
    });

    drawList.push({
      y: state.ranger.y + 8,
      draw: () => drawRanger(ctx, state.ranger, time),
    });

    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((item) => item.draw());

    // 10. Compass guide arrow orbiting the ranger
    if (state.mode === 'playing') {
      drawCompass(ctx, state.ranger, state.compassTarget, state.compassIsSanctuary, time);
    }

    // 11. Ambient butterflies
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

    // 12. Warm glowing fireflies on Sunset Riverbank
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

    // 13. Cheerful particles (hearts, sparkles, splash droplets, petals)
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

    // Subtle sunset tint overlay
    if (theme.tintOverlay) {
      ctx.fillStyle = theme.tintOverlay;
      ctx.fillRect(0, 0, window.GameLevels.WORLD_W, window.GameLevels.WORLD_H);
    }

    ctx.restore();

    // Very soft sunny corner glow (non-intrusive storybook warmth)
    const grad = ctx.createRadialGradient(
      viewW * 0.12,
      viewH * 0.1,
      20,
      viewW * 0.12,
      viewH * 0.1,
      Math.max(viewW, viewH) * 0.72
    );
    grad.addColorStop(0, 'rgba(255, 248, 200, 0.14)');
    grad.addColorStop(1, 'rgba(255, 248, 200, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  window.GameRenderer = {
    drawWorld,
    drawAnimalPortrait,
  };
})();
