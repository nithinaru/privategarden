// the two framed pictures, as solid things. carved fronts, real sides, and a back each.
// click one and it turns over. everything's measured in the frame picture's own pixels, 1574 x 1981, or that on its side
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const get = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
  const pixels = (img, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const fl = (n) => (Number.isInteger(n) ? n + "." : n.toFixed(3));

  const solid = (hang, { W, H, DEEP, ROOM, modern, pics: files, names, lettering, grow = 1 }) => {
  const turn = hang.querySelector(".turn"), glow = hang.parentElement.querySelector(".glow");
  const [far, near] = hang.querySelectorAll(".shade");
  const lay = (a, b) => (W > H ? [b, a] : [a, b]);              // insets swap when the frame's on its side
  const LIP = 62;                                               // the carving's 62 thick, then there's a plain box behind it
  const BOX = lay(62, 50), HOLE = modern ? lay(146, 134) : [106, 104], BARS = [110, 108], GAP = [236, 234];   // how far in each layer starts
  const WIRE = W / 2 - (modern ? 130 : 107), sag = (x) => 0.34 * H - 34 * (1 - (x / WIRE) ** 2);      // the hanging wire
  const CLIPS = [[0.27, 0], [0.73, 0], [0.27, 1], [0.73, 1], [0, 0.56], [1, 0.56]].map(([x, y]) => {   // steel tabs holding the modern board in. screw, then tip
    const ix = (BOX[0] + HOLE[0]) / 2, iy = (BOX[1] + HOLE[1]) / 2, a = [x === 0 ? ix : x === 1 ? W - ix : W * x, y === 0 ? iy : y === 1 ? H - iy : H * y];
    return [a, [a[0] + (x === 0 ? 78 : x === 1 ? -78 : 0), a[1] + (x % 1 ? (y ? -78 : 78) : 0)]];
  });

  // ---- the shape ----
  const build = (frame, high) => {
    const v = [], idx = [];
    const put = (x, y, z, nx, ny, nz, u, w, kind) => v.push(x, y, z, nx, ny, nz, u, w, kind) / 9 - 1;
    const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
    const flat = (x0, y0, x1, y1, z, face, kind) => {           // a flat piece. x and y from the top left, as you'd see it from that side
      const p = (x, y) => put(face * (x - W / 2), H / 2 - y, z, 0, 0, face, x / W, y / H, kind);
      quad(p(x0, y0), p(x0, y1), p(x1, y1), p(x1, y0));
    };
    const ring = ([ox, oy], [ix, iy], z, kind) => { flat(ox, oy, W - ox, iy, z, -1, kind); flat(ox, H - iy, W - ox, H - oy, z, -1, kind); flat(ox, iy, ix, H - iy, z, -1, kind); flat(W - ix, iy, W - ox, H - iy, z, -1, kind); };
    const walls = (x0, y0, x1, y1, z0, z1, out, kind) => [[x0, y0, x0, y1, -1, 0], [x1, y1, x1, y0, 1, 0], [x1, y0, x0, y0, 0, 1], [x0, y1, x1, y1, 0, -1]].forEach(([ax, ay, bx, by, nx, ny]) => {
      const p = (x, y, z, t) => put(x - W / 2, H / 2 - y, z, nx * out, ny * out, 0, t, 0, kind);
      quad(p(ax, ay, z0, 0), p(ax, ay, z1, 1), p(bx, by, z1, 1), p(bx, by, z0, 0));
    });

    // the sides of the carving follow its outline, wherever the picture goes from gold to nothing
    const [gw, gh] = lay(525, 660), [hw, hh] = lay(262, 330), sx = W / gw, sy = H / gh, px = pixels(frame, gw, gh), hp = pixels(high, hw, hh);
    const a = (i, j) => (i < 0 || j < 0 || i >= gw || j >= gh ? 0 : px[(j * gw + i) * 4 + 3] / 255);
    const lift = (x, y) => { const i = clamp(x / W * hw - 0.5, 0, hw - 1.01), j = clamp(y / H * hh - 0.5, 0, hh - 1.01), i0 = i | 0, j0 = j | 0, f = i - i0, g = j - j0, t = (m, n) => hp[(n * hw + m) * 4] / 255;
      return ((t(i0, j0) * (1 - f) + t(i0 + 1, j0) * f) * (1 - g) + (t(i0, j0 + 1) * (1 - f) + t(i0 + 1, j0 + 1) * f) * g - 0.82) * 105; };
    const slope = (x, y) => { let gx = 0, gy = 0; const i = Math.round(x / sx - 0.5), j = Math.round(y / sy - 0.5);
      for (let m = -3; m <= 3; m++) for (let n = -3; n <= 3; n++) { const q = a(i + m, j + n); gx -= m * q; gy -= n * q; }
      const l = Math.hypot(gx, gy) || 1; return [gx / l, -gy / l]; };
    const wall = (x0, y0, x1, y1) => {
      const inside = Math.abs(x0 / W - 0.5) < lay(0.455, 0.462)[0] && Math.abs(y0 / H - 0.5) < lay(0.455, 0.462)[1] ? 1 : 0;
      const p = (x, y, t) => { const [nx, ny] = slope(x, y); return put((x - W / 2) * grow, (H / 2 - y) * grow, t ? -LIP : lift(x, y), nx, ny, 0, t, inside, 2); };
      quad(p(x0, y0, 0), p(x0, y0, 1), p(x1, y1, 1), p(x1, y1, 0));
    };
    for (let j = -1; j < gh; j++) for (let i = -1; i < gw; i++) {
      const c = [a(i, j), a(i + 1, j), a(i + 1, j + 1), a(i, j + 1)], pts = [], at = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (let e = 0; e < 4; e++) { const m = c[e] - 0.5, n = c[(e + 1) % 4] - 0.5; if (m > 0 !== n > 0) { const t = m / (m - n), [ax, ay] = at[e], [bx, by] = at[(e + 1) % 4]; pts.push((i + 0.5 + ax + (bx - ax) * t) * sx, (j + 0.5 + ay + (by - ay) * t) * sy); } }
      if (pts.length > 3) wall(...pts.slice(0, 4));
      if (pts.length > 7) wall(...pts.slice(4, 8));
    }

    walls(BOX[0], BOX[1], W - BOX[0], H - BOX[1], -LIP + 2, -DEEP, 1, 4);
    const [ax, ay] = lay(95, 87); flat(ax, ay, W - ax, H - ay, -50, 1, 1);                     // the picture
    if (modern) { flat(HOLE[0] - 20, HOLE[1] - 20, W - HOLE[0] + 20, H - HOLE[1] + 20, -84, -1, 7); walls(HOLE[0], HOLE[1], W - HOLE[0], H - HOLE[1], -DEEP, -84, -1, 6); }
    else {
    flat(GAP[0] - 20, GAP[1] - 20, W - GAP[0] + 20, H - GAP[1] + 20, -66, -1, 7);             // its linen
    ring(BARS, GAP, -112, 5); flat(GAP[0], 934, W - GAP[0], 1046, -112, -1, 5);                 // the stretcher
    walls(HOLE[0], HOLE[1], W - HOLE[0], H - HOLE[1], -DEEP, -106, -1, 6);
    walls(GAP[0], GAP[1], W - GAP[0], 934, -112, -66, -1, 6); walls(GAP[0], 1046, W - GAP[0], H - GAP[1], -112, -66, -1, 6);
    }
    ring(BOX, HOLE, -DEEP, 5);

    // the wire, and the two rings it's tied to
    const tube = (pts, r, turns = 0) => { let last; pts.forEach(([x, y, z], i) => {
      const [ax, ay, az] = pts[Math.max(0, i - 1)], [bx, by, bz] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay, bz - az) || 1, tx = (bx - ax) / l, ty = (by - ay) / l;
      const row = Array.from({ length: 9 }, (_, k) => { const t = k / 8 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), m = Math.hypot(tx, ty) || 1, nx = -ty / m * c, ny = tx / m * c; return put(x + nx * r, y + ny * r, z + s * r, nx, ny, s, k / 8, i * turns, 8); });
      if (last) for (let k = 0; k < 8; k++) quad(last[k], row[k], row[k + 1], last[k + 1]);
      last = row; }); };
    tube(Array.from({ length: 61 }, (_, i) => { const x = -WIRE + i * WIRE / 30; return [x, sag(x), -DEEP - 12]; }), 4.2, 1.9);
    [-1, 1].forEach((s) => {
      const y = 0.34 * H, x = s * (WIRE + 23);
      tube(Array.from({ length: 12 }, (_, i) => { const q = s * (WIRE - 4 - i * 5.5); return [q, sag(q), -DEEP - 12]; }), 7.5, 0.9);      // wound back on itself
      tube(Array.from({ length: 25 }, (_, i) => { const t = i / 24 * Math.PI * 2; return [x - s * 6 + Math.cos(t) * 21, y + Math.sin(t) * 21, -DEEP - 11 - Math.cos(t) * s * 3]; }), 4.4);
      tube([[x + s * 2, y - 17, -DEEP - 5], [x + s * 2, y - 16, -DEEP - 5], [x + s * 2, y + 16, -DEEP - 5], [x + s * 2, y + 17, -DEEP - 5]], 12);
    });

    if (modern) {
      const slab = ([ax, ay], [bx, by], r, z0, z1, kind) => {   // a flat bit of metal with round ends and a softened edge
        const t0 = Math.atan2(by - ay, bx - ax) - Math.PI / 2, N = 28, rows = [];
        for (let i = 0; i <= N; i++) {
          const t = t0 + (i / N) * Math.PI * 2, [cx, cy] = i <= N / 2 ? [bx, by] : [ax, ay], c = Math.cos(t), s = Math.sin(t);
          const p = (k, z, nx, nz) => put(W / 2 - cx - c * k, H / 2 - cy - s * k, z, -c * nx, -s * nx, nz, (cx + c * k - ax) / r, (cy + s * k - ay) / r, kind);
          rows.push([p(r, z0, 1, 0), p(r, z1 + 3, 1, 0), p(r, z1 + 3, 0.8, -0.6), p(r - 3, z1, 0.25, -1), p(0.01, z1, 0, -1)]);
        }
        rows.push(rows[0]);
        for (let i = 0; i <= N; i++) for (let k = 0; k < 4; k++) quad(rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]);
      };
      CLIPS.forEach(([a, b]) => { slab(a, b, 23, -DEEP, -DEEP - 7, 11); slab(a, a, 14, -DEEP - 7, -DEEP - 13, 12); });
      [[BOX[0] + 42, H - BOX[1] - 42], [W - BOX[0] - 42, H - BOX[1] - 42]].forEach((a) => slab(a, a, 25, -DEEP, -DEEP - 20, 13));    // rubber feet, so it doesn't mark the wall
    } else {
    // wedges knocked into the corners of the stretcher, two each
    const block = (pts, z0, z1, tone) => {                      // pts as you'd see them from behind, x and y from the top left
      const w = (x, y, z, n, t) => put(W / 2 - x, H / 2 - y, z, n[0], n[1], n[2], t, tone, 9), cx = pts.reduce((m, q) => m + q[0], 0) / pts.length, cy = pts.reduce((m, q) => m + q[1], 0) / pts.length;
      quad(...pts.map(([x, y]) => w(x, y, z1, [(x - cx) * -0.004, (cy - y) * 0.004, -1], 0)));
      pts.forEach(([x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length], ex = y2 - y, ey = x2 - x, l = Math.hypot(ex, ey), f = (((x + x2) / 2 - cx) * ex - ((y + y2) / 2 - cy) * ey > 0 ? 1 : -1) / l, n = [-ex * f, ey * f, 0]; quad(w(x, y, z1, n, 0), w(x, y, z0, n, 1), w(x2, y2, z0, n, 1), w(x2, y2, z1, n, 0)); });
    };
    for (let c = 0; c < 4; c++) for (let t = 0; t < 2; t++) {
      const sx = c % 2 ? -1 : 1, sy = c < 2 ? 1 : -1, kx = c % 2 ? W - GAP[0] : GAP[0], ky = c < 2 ? GAP[1] : H - GAP[1], far = 84 + 7 * ((c + t) % 3), mid = 17 + c * 0.7;
      block([[-10, mid - 3], [far, mid - 14], [far, mid + 14], [-10, mid + 3]].map(([m, n]) => (t ? [kx + sx * n, ky + sy * m] : [kx + sx * m, ky + sy * n])), t ? -72 : -84, t ? -84 - c : -104 - c * 2, c * 2 + t + 1);
    }
    // bent tacks. they go into the frame and lean on the stretcher
    for (let i = 0; i < 10; i++) {
      const [x, y] = i < 6 ? [i % 2 ? 1470 : 104, 420 + (i >> 1) * 570] : [i % 2 ? 1090 : 500, i < 8 ? 102 : 1879], d = i < 6 ? [i % 2 ? -1 : 1, 0.18 * (i % 3) - 0.15] : [0.2 * (i % 3) - 0.2, i < 8 ? 1 : -1];
      const q = (t, z) => [W / 2 - x - d[0] * t, H / 2 - y - d[1] * t, z];
      tube([q(-6, -136), q(4, -135), q(16, -131), q(30, -122), q(42, -116), q(50, -115), q(51, -115)], 4.6, 0.01);
    }
    // the label. glue's given up at one corner, so it's curling off the linen
    const LX = 275, LY = 1235, LW = 630, LH = 370, curl = (u, v) => 3 + 46 * Math.max(0, (u + v - 1.42) / 0.58) ** 2.2 + 15 * Math.max(0, (1.25 - u - (1 - v) - 0.75) / 0.5) ** 2 + 2.2 * Math.sin(u * 9 + v * 4) * Math.sin(v * 7 + 1) + 7 * Math.max(0, 0.22 - v) * (1 - Math.abs(u - 0.55)) * 4;
    const lp = [];
    for (let j = 0; j <= 22; j++) for (let i = 0; i <= 34; i++) { const u = i / 34, v2 = j / 22, e = 0.01, dx = (curl(u + e, v2) - curl(u - e, v2)) / (2 * e * LW), dy = (curl(u, v2 + e) - curl(u, v2 - e)) / (2 * e * LH);
      lp.push(put(W / 2 - LX - u * LW, H / 2 - LY - v2 * LH, -66 - curl(u, v2), -dx, dy * -1 * -1, -1, u, v2, 10)); }
    for (let j = 0; j < 22; j++) for (let i = 0; i < 34; i++) { const q = j * 35 + i; quad(lp[q], lp[q + 35], lp[q + 36], lp[q + 1]); }

    }

    // the back of the carving, then the front. they've got soft edges so they go last
    quad(...[[-1, 1, 0, 0], [-1, -1, 0, 1], [1, -1, 1, 1], [1, 1, 1, 0]].map(([x, y, u, w]) => put(-x * grow * W / 2, y * grow * H / 2, -LIP, 0, 0, -1, u, w, 3)));
    const [nx, ny] = lay(196, 247), step = new Map();
    const pt = (i, j) => { const key = j * (nx + 1) + i; if (!step.has(key)) { const x = i / nx * W, y = j / ny * H; step.set(key, put((x - W / 2) * grow, (H / 2 - y) * grow, lift(x, y), 0, 0, 1, i / nx, j / ny, 0)); } return step.get(key); };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = Math.round(i / nx * gw), y = Math.round(j / ny * gh); let any = 0;
      for (let m = -1; m < 5; m++) for (let n = -1; n < 5; n++) any = Math.max(any, a(x + m, y + n));
      if (any > 0.01) quad(pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j));
    }
    return [new Float32Array(v), new Uint32Array(idx)];
  };

  const VERT = `#version 300 es
    layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in vec2 tex; layout(location=3) in float kind;
    uniform mat3 rot; uniform vec4 view; uniform float push;
    out vec3 at, obj; out vec2 uv; out vec3 n0; flat out int k;
    void main() {
      vec3 p = rot * (pos + vec3(0, 0, ${DEEP / 2}.)); p.z -= ${DEEP / 2}.;            // it turns around its middle
      at = p / ${fl(H)}; obj = pos; uv = tex; n0 = nor; k = int(kind + .5);
      p *= view.z; p.z += push;
      float w = 1300. - p.z; gl_Position = vec4(p.xy * 1300. / view.xy, 1.5 * w - 1250., w);
    }`;
  const FRAG = `#version 300 es
    precision highp float; precision highp int; const bool modern = ${!!modern};
    in vec3 at, obj, n0; in vec2 uv; flat in int k; out vec4 o;
    uniform sampler2D gilt, giltHigh, art, artHigh, back, backHigh, label; uniform mat3 rot; uniform vec3 lamp; uniform float unit, res;
    float h1(vec2 p) { uvec2 q = uvec2(ivec2(p) + 40000); uint n = q.x * 1597334677u ^ q.y * 3812015801u; n = (n ^ (n >> 15)) * 2246822519u; n ^= n >> 13; return float(n & 0xffffffu) / 16777215.; }
    float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
    float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * n2(p); p = p * 2.03 + 17.3; a *= .5; } return s; }
    vec2 bump(sampler2D t, vec2 q, float far) { vec2 d = max(vec2(far / res) / vec2(${fl(W)}, ${fl(H)}) , 1. / vec2(textureSize(t, 0)));
      return vec2(texture(t, q - vec2(d.x, 0)).r - texture(t, q + vec2(d.x, 0)).r, texture(t, q + vec2(0, d.y)).r - texture(t, q - vec2(0, d.y)).r); }
    // how much a raised edge shades what's under it. d is how far in you are, in screen pixels
    float under(float d, float off, float soft) { return 1. - smoothstep(off - soft, off + soft, d); }
    // the room it reflects: a tall window by the lamp, a softer one behind you, the blue wall, a dark floor
    vec3 room(vec3 d) {
      vec2 w = vec2((lamp.x - .5) * 1.5, lamp.y * .9 - .25), q = d.xy / max(d.z + .55, .12) - w;
      float pane = smoothstep(.62, .46, abs(q.x)) * smoothstep(.95, .7, abs(q.y)) * (.35 + .65 * smoothstep(.02, .06, abs(q.x))) * (.35 + .65 * smoothstep(.02, .06, abs(abs(q.y) - .28)));
      float fill = smoothstep(.9, .0, length(d.xy - vec2(.65, -.1)));
      vec3 sky = mix(vec3(.05, .045, .05), vec3(.34, .33, .32), smoothstep(-.6, .9, d.y));
      return sky + vec3(1., .96, .88) * pane * 2.6 * step(0., d.z + .4) + vec3(.9, .82, .7) * fill * .35 + vec3(.05, .10, .62) * smoothstep(.15, -.7, d.z);
    }
    const vec4 CLIP[6] = vec4[6](${CLIPS.map(([a, b]) => `vec4(${[...a, ...b].map(fl)})`)});
    float pill(vec2 p, vec4 c) { vec2 a = p - c.xy, b = c.zw - c.xy; return length(a - b * clamp(dot(a, b) / dot(b, b), 0., 1.)); }
    void main() {
      vec3 c, n = n0; float mirror = 0., film = 0.; float a = 1., dull = 20., wet = 0., keep = .8, ao = 1.; vec3 tint = vec3(1.);
      vec2 lean = clamp(vec2(.9 - lamp.x * .8, lamp.y * .8), vec2(.25), vec2(1.3));    // shadows stretch away from the lamp
      if (k == 0) {                                            // the gold
        vec4 t = texture(gilt, uv, -.8); if (t.a < .02) discard;
        c = t.rgb / max(t.a, .02); a = t.a; c *= c;
        n = vec3(bump(giltHigh, uv, 1.1) * 5., 1); wet = .95; tint = vec3(1., .78, .36); keep = .7; ao = 1.16;
        float hi = texture(giltHigh, uv, 1.).r; vec2 q = uv * vec2(${fl(W)}, ${fl(H)});
        float leaf = smoothstep(.02, .12, dot(c, vec3(.4)));                 // only the gold's crinkly
        n.xy += leaf * (vec2(n2(q * .33), n2(q * .33 + 50.)) - .5) * .34 + leaf * (vec2(h1(floor(q * .7)), h1(floor(q * .7) + 99.)) - .5) * .13;   // leaf's never quite smooth
        mirror = .62 * smoothstep(.50, .86, hi) * smoothstep(.02, .30, dot(c, vec3(.4))); film = .10 * (1. - smoothstep(.02, .10, dot(c, vec3(.4)))); wet *= mix(.25, 1., smoothstep(.03, .15, c.r));
      } else if (k == 1) {                                     // the paint
        vec2 q = (uv - vec2(${lay(0.06036, 0.04392)})) / vec2(${lay(0.87865, 0.91166)}); q = (q - .5) / 1.006 + .5;
        if (modern) { q.x = (q.x - .5) * .98 + .5; c = texture(art, q, -.8).rgb; c *= c; n = vec3(0, 0, 1); keep = .35; }      // a photo, behind glass
        else { c = texture(art, q, -.8).rgb; c *= c; n = vec3(bump(artHigh, q, 1.1) * 3.4, 1); } dull = 46.; wet = .16; tint = vec3(1., .95, .84); if (!modern) keep = .92;
        vec2 e = (uv - vec2(${lay(0.06036, 0.04392)})) * vec2(${fl(W)}, ${fl(H)}) * unit, f = (vec2(${lay(0.93901, 0.95558)}) - uv) * vec2(${fl(W)}, ${fl(H)}) * unit; float s = clamp(unit / .3, .5, 1.6); e /= s; f /= s;
        ao = (1. - .58 * max(under(e.x, 17. * lean.x + 4., 12.), under(e.y, 21. * lean.y + 4., 12.))) * (1. - .42 * max(under(e.x, 11. * lean.x + 2., 4.5), under(e.y, 13. * lean.y + 2., 4.5))) * (1. - .4 * max(under(f.x, 9., 6.), under(f.y, 9., 6.)));
        ao *= ao; film = modern ? .13 : .05;                                  // old varnish
      } else if (k == 2) {                                     // the sides of the carving: gold, worn to red clay, then bare chalk and wood
        float along = obj.x + obj.y * .96, z = uv.x; vec2 q = vec2(along, obj.z);
        float w = fbm(q * vec2(.02, .05)), fine = fbm(q * vec2(.11, .16));
        vec3 gold = mix(vec3(.28, .135, .022), vec3(.66, .40, .095), w * .9 + fine * .35), clay = vec3(.23, .055, .022), wood = vec3(.20, .115, .05) * (.6 + .8 * fine);
        c = mix(gold, clay, smoothstep(.50, .64, fine + z * .22 - .04) * .75); c = mix(c, wood, smoothstep(.62, .95, z + (w - .5) * .9) * (1. - uv.y));
        mirror = .42 * (1. - smoothstep(.35, .75, z + (w - .5) * .6)) * (1. - uv.y * .6);
        n += vec3(0, 0, 1) * ((n2(q * vec2(.05, .13)) - .5) * .9 + .22 * (1. - z)); n.xy += (vec2(n2(q * .12), n2(q * .12 + 40.)) - .5) * .55;
        wet = .55 * (1. - smoothstep(.55, .9, z)); tint = vec3(1., .74, .34); ao = mix(1.1, .55, z) * mix(1., .55, uv.y);
      } else if (k == 3) {                                     // behind the carving, where nobody gilds
        vec2 m = vec2(1. - uv.x, uv.y); a = smoothstep(.3, .7, texture(gilt, m).a); if (a < .02) discard;
        vec2 q = uv * vec2(${fl(W)}, ${fl(H)}); float f = fbm(q * .035), g = fbm(q * vec2(.3, .3));
        c = mix(vec3(.10, .052, .022), vec3(.30, .18, .085), f * .8 + g * .35); c = mix(c, vec3(.50, .29, .07), smoothstep(.60, .72, fbm(q * .05 + 20.)) * .7);
        n = vec3(bump(giltHigh, m, 2.) * vec2(-3., 3.) + (vec2(n2(q * .16), n2(q * .16 + 30.)) - .5) * .7, 1.); n.xz *= -1.; wet = .08; ao = .8;
      } else if (modern && (k == 4 || k == 6)) {               // birch ply, cut clean, so you see the layers
        bool tall = abs(n0.x) > .5; float s = tall ? obj.y : obj.x, z = -obj.z - ${fl(LIP)}, l = z / ${fl((DEEP - LIP) / 7)}, f = fract(l), m = mod(floor(l), 2.);
        float fib = n2(vec2(s * mix(.03, .55, m), z * mix(.9, .5, m))), old = fbm(vec2(s * .006, floor(l) * 7.));
        c = mix(vec3(.66, .49, .29), vec3(.40, .255, .125), m) * (.74 + .34 * fib) * (.84 + .34 * old); c *= 1. - .55 * smoothstep(.10, .0, min(f, 1. - f));
        c = mix(c, vec3(.10, .06, .03), smoothstep(.80, .84, n2(vec2(s * .012, floor(l) * 9. + 3.))) * m * .75);      // the odd gap in the core
        ao = k == 4 ? mix(.42, 1.08, smoothstep(0., .3, uv.x)) : mix(1., .55, uv.x); wet = .05; n += (tall ? vec3(0, 0, 1) : vec3(0, 0, 1)) * (fib - .5) * .12;
      } else if (modern && k == 5) {                           // its face, sanded and waxed
        vec2 p = uv * vec2(${fl(W)}, ${fl(H)}), e = min(p, vec2(${fl(W)}, ${fl(H)}) - p); bool up = e.x < ${fl(HOLE[0])}; vec2 q = up ? p.yx + vec2(0, 900) : p;
        float wav = fbm(q * vec2(.0022, .016)) * 4., ring = fract(q.y * .016 + wav), fib = n2(q * vec2(.02, .8)) * .6 + n2(q * vec2(.05, 1.7)) * .4, fleck = smoothstep(.80, .90, n2(q * vec2(.05, .42)));
        c = mix(vec3(.70, .525, .32), vec3(.56, .39, .215), smoothstep(.35, 1., ring) * .6) * (.86 + .2 * fib); c = mix(c, vec3(.42, .27, .13), fleck * .35);
        if (up) c *= 1. - .6 * smoothstep(2.2, .6, min(abs(e.y - ${fl(HOLE[1])}), 9.)); n = vec3((fib - .5) * .10, 0, -1); dull = 26.; wet = .12; film = .05; ao = 1.02;
        for (int i = 0; i < 6; i++) ao *= 1. - .5 * (1. - smoothstep(18., 31., pill(p - lean * 7., CLIP[i])));
        float x = p.x - ${fl(W / 2)} - 11. * .9 * lean.x, y = ${fl(0.16 * H)} + 34. * (1. - x * x / ${fl(WIRE * WIRE)}) + 10. * lean.y; if (abs(x) < ${fl(WIRE)}) ao *= 1. - .42 * (1. - smoothstep(2., 9., abs(p.y - y)));
      } else if (modern && k == 7) {                           // museum board, with the words printed on
        vec2 p = uv * vec2(${fl(W)}, ${fl(H)}); float tooth = fbm(p * .35); c = vec3(.80, .79, .765) * (.965 + .07 * tooth) * (.97 + .06 * fbm(p * .006));
        float ink = texture(back, uv, -.6).a; c = mix(c, texture(back, uv, -.6).rgb / max(ink, .01) * .05 + .004, ink * (.95 + .05 * tooth));
        n = vec3((n2(p * .5) - .5) * .05, (n2(p * .5 + 70.) - .5) * .05, -1); dull = 12.; wet = .03; ao = 1.04;
        vec2 e = p - ${`vec2(${fl(HOLE[0])}, ${fl(HOLE[1])})`}, f = vec2(${fl(W)}, ${fl(H)}) - p - ${`vec2(${fl(HOLE[0])}, ${fl(HOLE[1])})`};
        ao *= 1. - .52 * max(under(e.x, 44. * lean.x, 17.), under(e.y, 48. * lean.y, 17.)); ao *= 1. - .22 * max(under(f.x, 4., 12.), under(f.y, 4., 12.));
        for (int i = 0; i < 6; i++) ao *= 1. - .42 * (1. - smoothstep(10., 38., pill(p - lean * 50., CLIP[i])));
        float x = p.x - ${fl(W / 2)} - 62. * .9 * lean.x, y = ${fl(0.16 * H)} + 34. * (1. - x * x / ${fl(WIRE * WIRE)}) + 58. * lean.y; if (abs(x) < ${fl(WIRE)}) ao *= 1. - .30 * (1. - smoothstep(2., 13., abs(p.y - y)));
      } else if (k == 11) {                                    // brushed steel
        float br = n2(obj.xy * (abs(uv.x) > abs(uv.y) ? vec2(.05, 2.2) : vec2(2.2, .05))); c = vec3(.34, .345, .35) * (.85 + .3 * br); n.xy += (br - .5) * .16; wet = .5; dull = 18.; tint = vec3(1., .98, .95); mirror = .72;
      } else if (k == 12) {                                    // a hex screw
        float r6 = max(abs(uv.x) * .866 + abs(uv.y) * .5, abs(uv.y)); c = vec3(.30); n.xy += uv * vec2(-.5, -.5) * smoothstep(.5, 1., length(uv)); wet = .6; dull = 30.; tint = vec3(1.); mirror = .8; ao = mix(.12, 1., smoothstep(.44, .52, r6)); mirror *= ao;
      } else if (k == 13) { c = vec3(.016); n.xy += uv * vec2(-.5, -.5) * smoothstep(.3, 1., length(uv)); wet = .22; dull = 9.; film = .05;        // rubber
      } else if (k == 4 || k == 6) {                           // plain wood edges
        bool tall = abs(n0.x) > .5; vec2 q = tall ? vec2(obj.y, obj.z + obj.x) : vec2(obj.x, obj.z + obj.y);
        float ring = fract(q.y * .06 + fbm(q * vec2(.0015, .012)) * 6.), fib = n2(q * vec2(.03, .9)) * .6 + n2(q * vec2(.07, 1.9)) * .4, old = fbm(q * vec2(.006, .02) + 7.);
        c = mix(vec3(.30, .175, .08), vec3(.15, .078, .032), smoothstep(.3, .9, ring) * .55) * (.62 + .55 * fib) * (.6 + .8 * old);
        float z = uv.x;
        if (k == 4) { float p = fbm(q * vec2(.012, .05) + 31.); c = mix(c, vec3(.36, .235, .075) * (.75 + .4 * fib), smoothstep(.72, .30, p + z * .34 - .06) * .85);   // yellow wash, rubbed off where it's been held
          c = mix(c, vec3(.55, .32, .07), smoothstep(.16, .0, z + (p - .5) * .3) * .5); ao = mix(.42, 1.05, smoothstep(0., .34, z)) * (1. - .35 * smoothstep(.95, 1., z)); wet = .07; }
        else ao = mix(.95, .42, z);
        vec2 t = (vec2(n2(q * vec2(.03, .9) + 3.), n2(q * vec2(.03, .9) + 9.)) - .5) * .35; n += tall ? vec3(0, t.x * .3, t.y) : vec3(t.x * .3, 0, t.y);
      } else if (k == 8) {                                     // steel, a bit rusty
        float tw = sin((uv.x + uv.y) * 6.2832 * 2.), r = modern ? 0. : fbm(obj.xy * .09); c = mix(vec3(.30, .28, .25), vec3(.20, .085, .03), smoothstep(.42, .66, r)); n.xy += tw * .25 * vec2(.7, .7); wet = .6; dull = 22.; tint = vec3(1., .95, .88); ao = .85 + .25 * tw; mirror = .7 * (1. - .75 * smoothstep(.42, .66, r));
      } else if (k == 9) {                                     // the wedges, newer wood
        vec2 q = obj.xy * (mod(uv.y, 2.) > .5 ? 1. : 1.) + uv.y * 77.; if (mod(uv.y, 2.) < .5) q = q.yx; float fib = n2(q * vec2(.05, 1.1)) * .6 + n2(q * vec2(.1, 2.3)) * .4, ring = fract(q.y * .11 + fbm(q * vec2(.01, .05)) * 2.);
        c = mix(vec3(.50, .33, .16), vec3(.30, .17, .07), ring * .5) * (.66 + .5 * fib) * (.75 + .5 * fbm(q * .03)); c *= mix(1., .55, uv.x * abs(n0.z - 1.) * .5); n += vec3(0, (fib - .5) * .3, 0); wet = .10; dull = 16.;
      } else if (k == 10) {                                    // paper
        vec4 t = texture(label, uv, -.8); a = smoothstep(.35, .75, t.a); if (a < .02) discard; c = t.rgb / max(t.a, .05); c *= c;
        vec2 q = uv * vec2(630., 370.); n = vec3(n.xy * 1.15 + (vec2(n2(q * .25), n2(q * .25 + 60.)) - .5) * .10 + (vec2(n2(q * .03), n2(q * .03 + 60.)) - .5) * .16, n.z); dull = 9.; wet = .05; ao = 1.05;
      } else {                                                 // the back, painted onto the layers
        c = texture(back, uv, -.7).rgb; c *= c; vec2 b = bump(backHigh, uv, 1.2); n = vec3(-b.x, b.y, -1. / (k == 7 ? 2.1 : 2.3)); dull = k == 7 ? 8. : 22.; wet = k == 7 ? .03 : .16; ao = 1.1; film = k == 7 ? 0. : .016;
        vec2 p = uv * vec2(${fl(W)}, ${fl(H)});
        if (k == 7) { float t = p.y < 990. ? 234. : 1046.; vec2 e = p - vec2(236., t); ao *= 1. - .5 * max(under(e.x, 42. * lean.x, 16.), under(e.y, 46. * lean.y, 16.));
          for (int i = 0; i < 2; i++) { float d = i == 0 ? 7. : 40.; vec2 l = (p - lean * d * .9 - vec2(275., 1235.)) / vec2(630., 370.); float far = smoothstep(.55, 1., (l.x + l.y) * .5); if (l.x > -.1 && l.y > -.1 && l.x < 1.1 && l.y < 1.1) ao *= 1. - (i == 0 ? .5 : .42 * far) * texture(label, l, i == 0 ? 2.6 : 4.).a; } }
        else if (p.x > 109. && p.x < 1465. && p.y > 107. && p.y < 1874.) { vec2 e = p - vec2(106., 104.); ao *= 1. - .48 * max(under(e.x, 42. * lean.x, 12.), under(e.y, 46. * lean.y, 12.)); }
        float d = k == 7 ? 110. : p.x > 109. && p.x < 1465. ? 56. : 11., x = (p.x - ${fl(W / 2)}) - d * (.9 * lean.x), y = .16 * ${fl(H)} + 34. * (1. - x * x / 462400.) + d * lean.y * .9;
        if (abs(x) < 690.) ao *= 1. - (k == 7 ? .26 : .42) * (1. - smoothstep(2., k == 7 ? 15. : 9., abs(p.y - y)));
      }
      n = normalize(rot * normalize(n));
      vec3 g = normalize(rot * n0), to = vec3((lamp.x - .5) * ${(W / H).toFixed(5)}, lamp.y - .5, lamp.z) - vec3(at.xy, at.z * .6); to = normalize(to);
      float lit = max(dot(n, to), 0.) / max(to.z, .35);
      vec3 h = normalize(to + vec3(0, 0, 1));
      float shine = max(pow(max(dot(n, h), 0.), dull) - pow(max(dot(g, h), 0.), dull) * (k == 2 || k == 8 ? .0 : 1.), 0.);
      float pool = 1.1 - .3 * smoothstep(.2, 1.6, distance(at.xy, vec2((lamp.x - .5) * ${(W / H).toFixed(5)}, lamp.y - .5)));
      if (k == 2 || k == 4 || k == 6 || (modern && k > 10)) lit = lit * 1.05 + .16 + .12 * max(n.y, 0.);     // light off the wall gets round the sides
      c = c * mix(1., lit, keep) * pool * ao + tint * wet * shine * (k == 1 ? ao : 1.);
      if (mirror > 0. || film > 0.) {
        vec3 d = reflect(vec3(0, 0, -1), n); float edge = pow(1. - max(n.z, 0.), 4.);
        if (mirror > 0.) { vec3 metal = k >= 8 ? vec3(.47, .475, .48) : vec3(1., .66, .23); c = mix(c, c * .50 + metal * metal * pow(room(d), vec3(1.25)) * (.12 + 1.15 * dot(c, vec3(.4))), mirror) + metal * edge * mirror * .25; }
        if (film > 0.) {
          vec3 eye = normalize(vec3(at.xy * .9, -1.6)), v = reflect(eye, normalize(mix(g, n, k == 1 ? .22 : .6)));
          vec2 w = v.xy / max(v.z, .2) - vec2(.62, .30); float sheen = smoothstep(.34, .10, abs(w.x + w.y * .25)) * smoothstep(.75, .25, abs(w.y));
          c += vec3(1., .97, .90) * (sheen * film * 1.5 + edge * .12 * film) * min(ao, 1.);
        }
      }
      c = mix(c, 1. - exp(-c * 1.35), smoothstep(.55, 1.3, max(c.r, max(c.g, c.b))));     // highlights roll off, they don't clip
      o = vec4(sqrt(clamp(c, 0., 1.)), 1) * a;
    }`;

  // the shadow. from every bit of wall, look back at the lamp and see how much of it the painting's blocking
  const FLAT = `#version 300 es
    uniform vec2 size; out vec2 p; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; p = q * size; gl_Position = vec4(q, 0, 1); }`;
  const CAST = `#version 300 es
    precision highp float; in vec2 p; out vec4 o; uniform sampler2D gilt; uniform mat3 rot; uniform vec2 size, slant; uniform float gap;
    float hit(vec3 a, vec3 d) {
      vec3 i = 1. / (d + vec3(equal(d, vec3(0))) * 1e-5), m = -i * a, n = abs(i) * vec3(${fl(W / 2 - BOX[0])}, ${fl(H / 2 - BOX[1])}, ${fl(DEEP / 2)}), lo = m - n, hi = m + n;
      float far = min(min(hi.x, hi.y), hi.z);
      if (far > max(max(max(lo.x, lo.y), lo.z), 0.)) return smoothstep(0., 190., far);   // fades out where it'd touch the wall
      float t = (${fl(DEEP / 2 - 30)} - a.z) * i.z; if (t < 0.) return 0.;                     // missed the box, so try the carving that sticks out past it
      vec2 q = (a + d * t).xy / vec2(${fl(W * grow)}, -${fl(H * grow)}) + .5; return q == clamp(q, 0., 1.) ? textureLod(gilt, q, 3.).a * smoothstep(0., 130., t) : 0.;
    }
    float seen(float n, float wide, vec2 lean) { float s = 0.; for (float i = .5; i < n; i++) { float r = sqrt(i / n) * wide, t = i * 2.39996; s += hit(vec3(p, -gap) * rot, vec3(lean + r * vec2(cos(t), sin(t)), 1) * rot); } return s / n; }
    void main() {
      vec2 e = smoothstep(vec2(1), vec2(.8), abs(p) / size);
      o = vec4(vec3(.004, .008, .18), 1) * (seen(40., .24, slant) * .52 + seen(28., 1.15, slant * .5) * .34) * e.x * e.y;
    }`;
  const SOFT = `#version 300 es
    precision highp float; in vec2 p; out vec4 o; uniform sampler2D gilt; void main() { vec2 q = p * .5 + .5, d = .75 / vec2(textureSize(gilt, 0)); o = (texture(gilt, q + d) + texture(gilt, q - d) + texture(gilt, q + vec2(d.x, -d.y)) + texture(gilt, q + vec2(-d.x, d.y))) * .25; }`;
  const start = async () => {
    const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { antialias: true });
    if (!gl) return;
    const pics = await Promise.all(files.map((s) => get("assets/" + s)));
    const program = (...src) => {
      const pr = gl.createProgram();
      src.forEach((t, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, t); gl.compileShader(s); gl.attachShader(pr, s); });
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr) || [...gl.getAttachedShaders(pr)].map((s) => gl.getShaderInfoLog(s)).join());
      return pr;
    };
    const pr = program(VERT, FRAG), cast = program(FLAT, CAST), soft = program(FLAT, SOFT);
    const cu = Object.fromEntries(["rot", "size", "slant", "gap"].map((n) => [n, gl.getUniformLocation(cast, n)]));
    gl.useProgram(soft); gl.uniform1i(gl.getUniformLocation(soft, "gilt"), 7); gl.uniform2f(gl.getUniformLocation(soft, "size"), 1, 1);
    gl.useProgram(pr);
    const u = (n) => gl.getUniformLocation(pr, n), at = { rot: u("rot"), view: u("view"), push: u("push"), lamp: u("lamp"), unit: u("unit"), res: u("res") };
    const fine = gl.getExtension("EXT_texture_filter_anisotropic");
    ["gilt", "giltHigh", "art", "artHigh", "back", "backHigh", "label"].forEach((n, i) => gl.uniform1i(u(n), i));
    const load = (img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 0 || i === 6);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    };
    pics.forEach(load);
    const [verts, idx] = build(pics[0], pics[1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    [[3, 0], [3, 12], [2, 24], [1, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); });
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const dark = gl.createTexture(), pad = gl.createFramebuffer(); let wide = 1, tall = 1, dw = 1, dh = 1;
    gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, dark);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    const fit = () => {
      wide = hang.clientWidth; tall = hang.clientHeight; const k = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(wide * ROOM * k); cv.height = Math.round(tall * ROOM * k); 
      dw = Math.round(wide * ROOM * 0.45); dh = Math.round(tall * ROOM * 0.45);      // it's all blur, so it can be small
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, dark); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, dw, dh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, pad); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dark, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(pr);
      gl.uniform4f(at.view, wide * ROOM / 2, tall * ROOM / 2, wide / W, 0); gl.uniform1f(at.unit, wide / W); gl.uniform1f(at.res, wide * k / W);
    };
    const rest = { x: 0.08, y: 1.12, tx: 0, ty: 0 }, now = { ...rest };
    let aim = { ...rest }, over = false, on = false, id = 0, was = 0, angle = 0, speed = 0, goal = 0;
    const show = () => {
      const r = angle * Math.PI, edge = Math.abs(Math.sin(r)), calmer = 1 - edge * 0.7;
      const y = r + now.ty * calmer * Math.PI / 180, x = now.tx * calmer * Math.PI / 180 + edge * 0.05, cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x);
      const turned = [cy, -sy * sx, -sy * cx, 0, cx, -sx, sy, cy * sx, cy * cx], back = -edge * wide * 0.3, u = W / wide * (1300 - back + 60) / 1300;
      // the shadow first, small, then stretched over the wall
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(cast); gl.bindFramebuffer(gl.FRAMEBUFFER, pad); gl.viewport(0, 0, dw, dh);
      gl.uniformMatrix3fv(cu.rot, false, turned); gl.uniform2f(cu.size, wide * ROOM / 2 * u, tall * ROOM / 2 * u); gl.uniform1f(cu.gap, DEEP / 2 + 26 + edge * 400);
      gl.uniform2f(cu.slant, (now.x - 0.62) * 0.8, (now.y - 0.1) * 0.62); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(soft); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.useProgram(pr); gl.uniformMatrix3fv(at.rot, false, turned);
      gl.uniform1f(at.push, back); gl.uniform3f(at.lamp, now.x, now.y, 0.62);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
      glow.style.transform = `translate(${((now.x - 0.3) * 9).toFixed(3)}%, ${((1 - now.y) * 7).toFixed(3)}%)`;
    };
    const loop = (t) => {
      if (!on) return void (id = 0);
      const dt = Math.min(50, t - was || 16); was = t;
      if (!over) aim = { x: 0.3 + 0.42 * Math.cos(t / 2600 + 2.6), y: 1.02 + 0.14 * Math.sin(t / 3400), tx: 1.2 * Math.sin(t / 3700), ty: 3 * Math.sin(t / 2900) };  // nobody's near, so it drifts
      const f = 1 - Math.exp(-dt / 190);
      for (const k in now) now[k] += (aim[k] - now[k]) * f;
      for (let i = 0; i < 5; i++) { const s = dt / 5000; speed += ((goal - angle) * 15 - speed * 5.9) * s; angle += speed * s; }   // heavy, with a little swing at the end
      show(); id = on ? requestAnimationFrame(loop) : 0;
    };
    fit(); show();
    cv.className = "solid"; cv.style.cssText = `left: ${50 - ROOM * 50}%; top: ${50 - ROOM * 50}%; width: ${ROOM * 100}%; height: ${ROOM * 100}%`; cv.ariaHidden = "true"; hang.append(cv); [turn, far, near].forEach((e) => e.classList.add("under"));
    addEventListener("resize", () => { fit(); show(); });
    cv.addEventListener("webglcontextlost", () => { on = false; cv.remove(); flip.remove(); [turn, far, near].forEach((e) => e.classList.remove("under")); });   // back to the flat picture

    // ---- turning it over ----
    const flip = document.createElement("button");
    flip.className = "flip"; flip.type = "button"; flip.ariaLabel = names[0];
    hang.append(flip);
    const back = (lettering ? lettering(W, H) : Promise.all(["back.webp", "back-height.webp", "label.webp"].map((s) => get("assets/" + s)))).then((p) => p.forEach((i, n) => load(i, n + 4)));
    back.catch(() => flip.remove());
    flip.addEventListener("click", async (e) => {
      await back;
      const r = hang.getBoundingClientRect(), way = e.detail && e.clientX < r.left + r.width / 2 ? -1 : 1;    // the side you press goes away from you
      goal += way; const seen = goal % 2 !== 0;
      flip.ariaLabel = names[+seen];
      if (calm) { angle = goal; show(); }
    });
    if (calm) return;
    new IntersectionObserver((es) => es.forEach((e) => { on = e.isIntersecting; if (on && !id) { was = 0; id = requestAnimationFrame(loop); } }), { rootMargin: "10% 0px" }).observe(hang);
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      hang.addEventListener("pointermove", (e) => {
        const r = hang.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width), y = clamp(1 - (e.clientY - r.top) / r.height);
        over = true; aim = { x: x - 0.2, y: y + 0.4, tx: (y - 0.5) * 11, ty: (x - 0.5) * 17 };
      });
      hang.addEventListener("pointerleave", () => { over = false; });
    }
  };
  start().catch((e) => console.warn("the picture stays flat:", e.message));
  };

  // the photo's back. marker on board, and the fountain printed in the corner
  const sunrise = async (W, H) => {
    const c = document.createElement("canvas"), g = c.getContext("2d"), [pen, logo] = await Promise.all(["sunrise.webp", "fountain.webp"].map((s) => get("assets/" + s))); c.width = W; c.height = H;
    g.drawImage(pen, 0, 0, W, H);
    for (let i = 0; i < 3; i++) g.drawImage(logo, 0, 0, logo.width / 16, logo.height, W - 212 - 210, H - 262 - 241, 210, 241);      // thin lines, so it's inked three times
    return [c];
  };
  const go = () => {
    solid(document.querySelector(".wall .hang"), { W: 1574, H: 1981, DEEP: 168, ROOM: 1.9, pics: ["frame.webp?v=3", "frame-height.webp", "angel.webp", "angel-height.webp"],
      names: ["Turn the painting over", "The back reads: The Angel Binding Satan, Philip James de Loutherbourg, 1797. Turn it back round"] });
    const me = document.querySelector(".about .hang");           // this one can wait till you're near it
    const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect();
      solid(me, { W: 1981, H: 1574, DEEP: 160, ROOM: 1.6, modern: true, lettering: sunrise, grow: 1.1, pics: ["frame-leaf.webp", "frame-height-leaf.webp", "about.webp"],
        names: ["Turn the photo over", "The back reads: Senior Sunrise, May 29, 2026. Turn it back round"] });
    }, { rootMargin: "80% 0px" });
    io.observe(me);
  };
  if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
})();
