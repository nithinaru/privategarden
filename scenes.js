// the drawn backgrounds behind some of the project pictures. each is a pencil drawing on
// coloured paper that keeps moving a little, and gives way to the cursor like the fountain's
// water does. a scene is draw(ctx, W, H, t, m): t in seconds, m = the cursor, or null.
window.Scenes = (() => {
  const TAU = Math.PI * 2;
  const near = (d, r) => Math.exp(-(d * d) / (r * r));

  // a theatre curtain over a wooden stage
  function curtain(c, W, H, t, m) {
    const floor = H * 0.84, gap = Math.max(5, W / 110), n = Math.ceil(W / gap) + 4;
    for (let i = -2; i < n; i++) {
      const fold = Math.sin(i * 0.78) * 0.5 + 0.5;           // deep in the folds the lines are darker
      c.strokeStyle = fold > 0.45 ? `rgba(255,205,180,${0.08 + fold * 0.3})` : `rgba(38,2,6,${0.35 + (1 - fold) * 0.4})`;
      c.lineWidth = 0.6 + (1 - fold) * 1.1;
      c.beginPath();
      for (let y = -4; y <= floor; y += 12) {
        const k = y / floor, sway = k * k * gap * 1.7;       // it hangs from the top, so the hem moves most
        let x = i * gap + Math.sin(i * 0.78 + 0.6) * gap * (0.5 + k * 0.5)
          + Math.sin(t * 0.7 + i * 0.16 + k * 1.6) * sway + Math.sin(t * 0.43 - i * 0.07) * sway * 0.6;
        if (m) x += (x - m.x) * 0.5 * near(Math.hypot(x - m.x, y - m.y), W * 0.11) * k;
        y < 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    c.fillStyle = "#3a0d0e"; c.fillRect(0, floor, W, H - floor);
    c.strokeStyle = "rgba(255,205,180,.3)"; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(0, floor); c.lineTo(W, floor);
    for (let i = -14; i <= 14; i++) { c.moveTo(W / 2 + i * W * 0.055, floor); c.lineTo(W / 2 + i * W * 0.11, H); }
    c.stroke();
  }

  // a painted plate turning at the foot of the tile, like the ones that end the film
  function plate(c, W, H, t, m) {
    const R = Math.max(W * 0.95, H * 1.2), x = W / 2, y = H * 0.52 + R;
    const turn = t * 0.05 + (m ? (m.x / W - 0.5) * 0.12 : 0);
    c.fillStyle = "#f4ecdc"; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
    c.strokeStyle = "#26356e"; c.fillStyle = "rgba(38,53,110,.85)";
    [[1, 1.2], [0.975, 0.6], [0.955, 2.4], [0.7, 2], [0.68, 0.6], [0.5, 0.8]].forEach(([k, w]) => { c.lineWidth = w; c.beginPath(); c.arc(x, y, R * k, 0, TAU); c.stroke(); });
    const N = 34, s = R * 0.05;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU + turn;
      if (Math.sin(a) > -0.35) continue;                     // only the part that shows
      c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.translate(0, -R * 0.83); c.lineWidth = 1;
      if (i % 2) {                                           // a flower
        for (let p = 0; p < 7; p++) { c.rotate(TAU / 7); c.beginPath(); c.ellipse(0, -s * 0.95, s * 0.36, s * 0.72, 0, 0, TAU); p % 2 ? c.stroke() : c.fill(); }
        c.beginPath(); c.arc(0, 0, s * 0.26, 0, TAU); c.stroke();
      } else {                                               // a stem with leaves
        c.beginPath(); c.moveTo(-s * 1.2, s * 1.5); c.quadraticCurveTo(s, s * 0.4, -s * 0.1, -s * 1.8); c.stroke();
        for (const [lx, ly, r] of [[-0.55, 0.7, -0.9], [0.75, 0.3, 0.8], [-0.35, -0.5, -0.7], [0.55, -0.9, 0.7]]) { c.beginPath(); c.ellipse(lx * s, ly * s, s * 0.17, s * 0.5, r, 0, TAU); c.fill(); }
      }
      c.restore();
    }
  }

  // the light over the crater: ridges in the dark, one behind the other
  function hills(c, W, H, t, m) {
    const r = H * 0.33, sx = W * 0.5, sy = H * 0.36;
    const glow = c.createRadialGradient(sx, sy, r * 0.9, sx, sy, r * 2.3);
    glow.addColorStop(0, "rgba(38,84,255,.55)"); glow.addColorStop(1, "rgba(38,84,255,0)");
    c.fillStyle = glow; c.fillRect(0, 0, W, H);
    c.fillStyle = "#2a5cff"; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill();
    const N = 19;
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1), base = H * (0.6 + k * 0.42);
      c.beginPath(); c.moveTo(-2, H + 2);
      for (let x = -2; x <= W + 6; x += 6) {
        const u = x / W;
        let y = base - H * 0.12 * near(u - 0.3 - k * 0.1, 0.24) * (1 - k * 0.5) - H * 0.16 * near(u - 0.86 + k * 0.12, 0.2) * (1 - k * 0.6)
          + Math.sin(u * 13 + i * 1.7) * H * 0.008 + Math.sin(u * 31 + i * 2.9) * H * 0.004
          + Math.sin(t * 0.5 + i * 0.5 + u * 4) * H * 0.007;
        if (m) y -= H * 0.05 * near(Math.hypot(x - m.x, (y - m.y) * 0.8), W * 0.13);
        c.lineTo(x, y);
      }
      c.lineTo(W + 6, H + 2);
      c.fillStyle = "#070d3a"; c.fill();
      c.strokeStyle = `rgba(150,180,255,${0.75 - k * 0.45})`; c.lineWidth = 0.9; c.stroke();
    }
  }

  const all = { curtain, plate, hills };

  // puts a scene in a box. go(true) runs it, go(false) holds it still
  function mount(box, name) {
    const cv = document.createElement("canvas"), c = cv.getContext("2d"), draw = all[name];
    cv.className = "scene"; cv.setAttribute("aria-hidden", "true");
    box.prepend(cv);
    let W = 0, H = 0, raf = 0, t = 0, last = 0, on = false, aim = null, m = null;
    const paint = () => { c.clearRect(0, 0, W, H); if (W) draw(c, W, H, t, m); };
    new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = box.clientWidth; H = box.clientHeight;
      cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      paint();
    }).observe(box);
    box.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = box.getBoundingClientRect();
      aim = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (!m) m = { x: aim.x, y: -H };                       // it comes in from above, so nothing jumps
    });
    box.addEventListener("pointerleave", () => { if (m) aim = { x: m.x, y: -H }; });
    function tick(now) {
      if (!on) return;
      t += Math.min(0.05, (now - last) / 1000); last = now;
      if (m && aim) { m.x += (aim.x - m.x) * 0.07; m.y += (aim.y - m.y) * 0.07; }
      paint();
      raf = requestAnimationFrame(tick);
    }
    return (v) => {
      if (v === on) return;
      on = v; cancelAnimationFrame(raf);
      if (on) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
  }
  return { mount };
})();
