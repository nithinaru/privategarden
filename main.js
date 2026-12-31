// private garden. the words come into focus, the painting comes up, and the fountain takes the name's place.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = (q, from = document) => [...from.querySelectorAll(q)];

  // ---- words: each one in its own span, numbered, so the css can stagger them ----
  const wrap = (p) => {
    let i = 0;
    const walk = (n) => [...n.childNodes].forEach((c) => {
      if (c.nodeType !== 3) return walk(c);
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((t) => {
        if (!t.trim()) return f.append(t);
        const s = document.createElement("span");
        s.className = "w"; s.textContent = t; s.style.setProperty("--i", i++);
        f.append(s);
      });
      c.replaceWith(f);
    });
    walk(p);
    p.dataset.words = i;
  };
  const hide = (p) => { clearTimeout(p.timer); p.classList.remove("go", "done"); p.classList.add("reveal"); };
  const wave = (p) => {
    hide(p); void p.offsetWidth; p.classList.add("go");
    p.timer = setTimeout(() => p.classList.add("done"), p.dataset.words * 20 + 950);
  };
  const say = document.querySelector(".say"), bio = document.querySelector(".bio"), first = document.querySelector(".job h2");
  [say, bio, first].forEach(wrap);
  // the font first, so the words don't change shape halfway. never held up for more than a second
  Promise.race([document.fonts.load('400 40px "Host Grotesk"'), new Promise((r) => setTimeout(r, 1000))])
    .catch(() => {}).then(() => { wave(say); document.querySelector(".wall").classList.add("open"); document.querySelector(".stamp").classList.add("go"); });
  let going = false;
  const eye = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !going) { wave(bio); eye.disconnect(); }
  }), { threshold: 0.35 });
  eye.observe(bio);

  // ---- menu links: the page goes soft, glides, and comes back into focus as it lands ----
  const words = { top: say, work: first, about: bio };
  const ease = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
  let stop = () => {};
  const glide = (id) => {
    stop();
    const el = document.getElementById(id), p = words[id], from = scrollY;
    const bar = document.querySelector(".bar").offsetHeight;
    const end = () => Math.max(0, Math.min(el.getBoundingClientRect().top + scrollY - (id === "work" ? bar - 40 : bar), document.documentElement.scrollHeight - innerHeight));
    const far = Math.abs(end() - from);
    if (far < 4) return wave(p);
    const ms = Math.min(1500, 900 + far * 0.16), soft = document.createElement("div");
    soft.className = "soft"; document.body.append(soft);
    going = true; hide(p); if (p === bio) eye.disconnect();
    const t0 = performance.now();
    let raf, landed = false;
    const land = () => { if (!landed) { landed = true; wave(p); } };
    const off = ["wheel", "touchstart", "keydown"];
    stop = () => { cancelAnimationFrame(raf); soft.remove(); land(); going = false; off.forEach((k) => removeEventListener(k, stop)); stop = () => {}; };
    off.forEach((k) => addEventListener(k, stop, { passive: true }));   // if you scroll, it's yours
    const step = (now) => {
      const t = Math.min(1, Math.max(0, now - t0) / ms);
      scrollTo(0, from + (end() - from) * ease(t));
      // soft by a third of the way, sharp again as it stops
      const s = t < 0.35 ? t / 0.35 : (1 - (t - 0.35) / 0.65) ** 1.4;
      soft.style.backdropFilter = soft.style.webkitBackdropFilter = `blur(${(s * 9).toFixed(2)}px)`;
      soft.style.background = `rgba(255, 255, 255, ${(s * 0.6).toFixed(3)})`;
      if (t > 0.72) land();
      if (t < 1) raf = requestAnimationFrame(step); else stop();
    };
    raf = requestAnimationFrame(step);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || calm || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const id = a.hash.slice(1);
    history.replaceState(null, "", id === "top" ? location.pathname : a.hash);
    glide(id);
  });

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const seen = (el, fn, room = "10%") => {
    new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting)), { rootMargin: room + " 0px" }).observe(el);
  };

  // ---- the frames ----
  // the pictures are already lit. this lays live ones over them, where a lamp moves across the
  // ridges of the paint and the carving in the gold. on a computer the lamp follows the mouse
  const get = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
  const relight = async (cv, pic, high, gold) => {
    const gl = cv.getContext("webgl2", { antialias: false });
    if (!gl) throw 0;
    const pics = await Promise.all([get(pic), get(high)]);
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, `#version 300 es
      out vec2 uv; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; uv = p; gl_Position = vec4(p * 2. - 1., 0, 1); }`],
    [gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec2 uv; out vec4 o;
      uniform sampler2D pic, high; uniform vec2 size; uniform vec3 lamp; uniform float gold;
      void main() {
        vec2 q = vec2(uv.x, 1. - uv.y); vec4 t = texture(pic, q);
        if (t.a < .004) { o = vec4(0); return; }                 // the hole in the frame, nothing to light
        vec2 d = max(1.1 / size, 1. / vec2(textureSize(high, 0)));
        float l = texture(high, q - vec2(d.x, 0)).r, r = texture(high, q + vec2(d.x, 0)).r, u = texture(high, q - vec2(0, d.y)).r, b = texture(high, q + vec2(0, d.y)).r;
        vec3 n = normalize(vec3(l - r, b - u, 0) * mix(3.4, 5., gold) + vec3(0, 0, 1));
        vec3 to = normalize(vec3((lamp.xy - uv) * vec2(size.x / size.y, 1.), lamp.z));
        float lit = max(dot(n, to), 0.) / max(to.z, .35), dull = mix(46., 20., gold);
        vec3 c = t.rgb * t.rgb, h = normalize(to + vec3(0, 0, 1));
        float shine = max(pow(max(dot(n, h), 0.), dull) - pow(h.z, dull), 0.);
        float pool = 1.1 - .3 * smoothstep(.2, 1.6, distance(uv, lamp.xy));
        c = c * mix(1., lit, mix(.92, .7, gold)) * pool * (1. + gold * .22) + mix(vec3(1., .95, .84) * .16, vec3(1., .78, .36) * .95, gold) * shine;
        o = vec4(sqrt(clamp(c, 0., 1.)), 1) * t.a;
      }`]].forEach(([k, t]) => { const s = gl.createShader(k); gl.shaderSource(s, t); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0;
    gl.useProgram(pr);
    const u = (n) => gl.getUniformLocation(pr, n), size = u("size"), lamp = u("lamp");
    pics.forEach((p, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });
    gl.uniform1i(u("pic"), 0); gl.uniform1i(u("high"), 1); gl.uniform1f(u("gold"), gold);
    return {
      fit(w, h) { const k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * k); cv.height = Math.round(h * k); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(size, cv.width, cv.height); },
      draw(x, y) { gl.uniform3f(lamp, x, y, 0.62); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    };
  };
  const mount = async (hang, art) => {
    const turn = hang.querySelector(".turn"), box = hang.querySelector(".canvas"), gilt = hang.querySelector(".gilt"), glow = hang.parentElement.querySelector(".glow");
    const [far, near] = all(".shade", hang), wide = hang.classList.contains("wide") ? "-wide" : "", lights = [];
    const lay = async (cv, ...from) => { lights.push([cv, await relight(cv, ...from)]); return cv; };
    const face = await lay(document.createElement("canvas"), gilt.currentSrc || gilt.src, `assets/frame-height${wide}.webp`, 1);
    const paint = art && await lay(document.createElement("canvas"), `assets/${art}.webp`, `assets/${art}-height.webp`, 0);
    face.className = "gilt";
    const side = await get(`assets/frame-side${wide}.webp`);
    // the frame's thickness: the same shape, darker, stacked up behind the front
    const deep = 8, stack = Array.from({ length: deep }, () => { const i = side.cloneNode(); i.className = "gilt"; i.alt = ""; turn.prepend(i); return i; });
    const fit = () => {
      const z = turn.clientWidth / (wide ? 18 : 13);
      stack.forEach((e, i) => { e.style.transform = `translateZ(${(-z * (i + 1) / deep).toFixed(2)}px)`; });
      box.style.transform = `translateZ(${(-z * 0.3).toFixed(2)}px) scale(1.012)`;                                  // it sits back inside the frame
      lights.forEach(([cv, l]) => { const b = cv === face ? turn : box; l.fit(b.clientWidth, b.clientHeight); });
    };
    const rest = { x: 0.08, y: 1.12, tx: 0, ty: 0 }, now = { ...rest };
    let aim = { ...rest }, over = false, on = false, id = 0, was = 0;
    const show = () => {
      lights.forEach(([, l]) => l.draw(now.x, now.y));
      turn.style.transform = `perspective(1300px) rotateX(${now.tx.toFixed(3)}deg) rotateY(${now.ty.toFixed(3)}deg)`;
      const k = turn.clientWidth / 570, sx = (0.55 - now.x) * 34 * k, sy = (now.y - 0.1) * 28 * k;
      far.style.transform = `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px)`; near.style.transform = `translate(${(sx * 0.3).toFixed(2)}px, ${(sy * 0.28).toFixed(2)}px)`;
      glow.style.transform = `translate(${((now.x - 0.3) * 9).toFixed(3)}%, ${((1 - now.y) * 7).toFixed(3)}%)`;
    };
    const loop = (t) => {
      const dt = Math.min(50, t - was || 16); was = t;
      if (!over) aim = { x: 0.3 + 0.42 * Math.cos(t / 2600 + 2.6), y: 1.02 + 0.14 * Math.sin(t / 3400), tx: 1.2 * Math.sin(t / 3700), ty: 3 * Math.sin(t / 2900) };  // nobody's near, so it drifts
      const f = 1 - Math.exp(-dt / 190);
      for (const k in now) now[k] += (aim[k] - now[k]) * f;
      show(); id = on ? requestAnimationFrame(loop) : 0;
    };
    fit(); show(); gilt.after(face); if (paint) box.append(paint);
    addEventListener("resize", () => { fit(); show(); });
    if (calm) return;
    seen(hang, (x) => { on = x; if (on && !id) { was = 0; id = requestAnimationFrame(loop); } });
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      hang.addEventListener("pointermove", (e) => {
        const r = hang.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width), y = clamp(1 - (e.clientY - r.top) / r.height);
        over = true; aim = { x: x - 0.2, y: y + 0.4, tx: (y - 0.5) * 11, ty: (x - 0.5) * 17 };
      });
      hang.addEventListener("pointerleave", () => { over = false; });
    }
  };
  const plate = document.querySelector(".plate"), [hero, me] = all(".hang");
  // just while picking: add ?2 to the address for the other painting
  let art = "ferry";
  if (location.search === "?2") {
    art = "rainbow"; plate.textContent = "The Rainbow, Ivan Aivazovsky, 1873";
    const i = hero.querySelector(".canvas img"); i.src = "assets/rainbow-lit.webp"; i.alt = plate.textContent;
  }
  wrap(plate); setTimeout(() => wave(plate), 1400);
  const later = () => {                                        // no webgl, no problem. the lit pictures stay
    mount(hero, art).catch(() => {});
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); mount(me).catch(() => {}); } }, { rootMargin: "80% 0px" });
    io.observe(me);
  };
  if (document.readyState === "complete") later(); else addEventListener("load", later, { once: true });

  // ---- the fountain ----
  // css carries it up to the header. from there it slides along to the name, and each letter
  // goes out of focus as it gets close. scroll back up and they come back
  const stamp = document.querySelector(".stamp"), logo = stamp.firstElementChild, seal = document.querySelector(".seal"), name = document.querySelector(".name");
  const text = name.textContent; name.setAttribute("aria-label", text); name.textContent = "";
  const letters = [...text].map((ch) => { const s = document.createElement("span"); s.textContent = ch; s.ariaHidden = "true"; name.append(s); return s; });
  const slow = (t) => t * t * t * (t * (6 * t - 15) + 10);     // starts and stops at a standstill
  let m, p = 0, raf = 0, then = 0;
  const measure = () => {
    const s = seal.getBoundingClientRect(), n = name.getBoundingClientRect(), bar = document.querySelector(".bar").offsetHeight;
    const y = s.top + scrollY + s.height / 2;
    stamp.style.setProperty("--drop", y - bar + "px");
    m = { from: s.left, to: n.left - (s.width - 40) / 2 - 2, size: 40 / s.width, w: s.width, stick: y - bar / 2, start: (y - bar / 2) * 0.5, far: (y - bar / 2) * 0.5 + Math.min(420, innerHeight * 0.5),
      at: letters.map((l) => n.left + l.offsetLeft - letters[0].offsetLeft + l.offsetWidth / 2) };
  };
  const draw = () => {
    const t = slow(p), x = m.from + (m.to - m.from) * t;
    logo.style.transform = `translate(${x.toFixed(2)}px, -50%) scale(${(1 + (m.size - 1) * slow(clamp(scrollY / m.stick))).toFixed(4)})`;
    name.classList.toggle("off", p > 0.15);                    // or the hover colour paints the letters back in
    letters.forEach((s, i) => {
      const a = clamp(1 - (x + m.w / 2 - m.at[i] - 24) / 90) * clamp((p - 0.15) / 0.3);
      s.style.opacity = a ? (1 - a).toFixed(3) : ""; s.style.filter = a && a < 1 ? `blur(${(a * 7).toFixed(2)}px)` : "";
    });
  };
  const want = () => clamp((scrollY - m.start) / (m.far - m.start));
  const chase = (now) => {
    const dt = Math.min(50, now - then || 16); then = now;
    p += (want() - p) * (calm ? 1 : 1 - Math.exp(-dt / 110));  // trails the scroll a little, same on any screen
    if (Math.abs(want() - p) < 0.0004) p = want();
    draw();
    raf = p !== want() ? requestAnimationFrame(chase) : 0;
  };
  const reset = () => { measure(); p = want(); draw(); };
  reset(); document.fonts.ready.then(reset); addEventListener("load", reset); addEventListener("resize", reset);
  addEventListener("scroll", () => { if (!raf) { then = 0; raf = requestAnimationFrame(chase); } }, { passive: true });

  // ---- work: a clip loads when you're about a screen away, and only runs while you can see it ----
  all(".pic video").forEach((v) => {
    if (calm) return;
    let on = false;
    const sync = () => { if (on && v.src) v.play().catch(() => {}); else v.pause(); };
    v.addEventListener("loadeddata", sync);
    seen(v, (x) => { if (x && !v.src) { v.preload = "auto"; v.src = v.dataset.src; } }, "110%");
    seen(v, (x) => { on = x; sync(); });
  });

  // ---- bara looks at the mouse. no mouse, so it looks around ----
  const bara = document.querySelector(".bara"), eyes = bara.querySelector(".eyes");
  let on = false, tick = 0, prev = 0, mouse = null, at = { x: 0, y: 0 };
  const stare = (now) => {
    const dt = Math.min(50, now - prev || 16); prev = now;
    let x = Math.sin(now / 1900) * 0.8 + Math.sin(now / 710) * 0.2, y = Math.sin(now / 2700) * 0.6;
    if (mouse) {
      const r = bara.getBoundingClientRect(), dx = mouse.x - r.left - r.width / 2, dy = mouse.y - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
      x = dx / d * k; y = dy / d * k;
    }
    const f = 1 - Math.exp(-dt / 90);
    at.x += (x - at.x) * f; at.y += (y - at.y) * f;
    eyes.setAttribute("transform", `translate(${(at.x * 62).toFixed(1)} ${(at.y * 38).toFixed(1)})`);
    tick = on ? requestAnimationFrame(stare) : 0;
  };
  if (!calm) {
    seen(bara, (x) => { on = x; if (on && !tick) { prev = 0; tick = requestAnimationFrame(stare); } });
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
  }
})();
