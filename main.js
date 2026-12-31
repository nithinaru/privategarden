// private garden. the words come into focus, the red drops, and the windows start moving.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = (q, from = document) => [...from.querySelectorAll(q)];

  // ---- words: each one in its own span, numbered, so the css can stagger them ----
  all(".reveal").forEach((p) => {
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
  });
  const say = document.querySelector(".say"), bio = document.querySelector(".bio");
  // the font first, so the words don't change shape halfway. never held up for more than a second
  Promise.race([document.fonts.load('400 40px "Host Grotesk"'), new Promise((r) => setTimeout(r, 1000))])
    .catch(() => {}).then(() => { say.classList.add("go"); setTimeout(dance, 2300); });
  new IntersectionObserver((es, o) => es.forEach((e) => {
    if (e.isIntersecting) { bio.classList.add("go"); o.disconnect(); }
  }), { threshold: 0.35 }).observe(bio);

  // ---- a stack of pictures with one showing. next() is a hard cut ----
  const stack = (box) => {
    const imgs = all("img", box);
    let k = 0;
    imgs[0].classList.add("on");
    return () => {
      const n = (k + 1) % imgs.length;
      if (!imgs[n].complete) return;                 // not here yet, so stay on this one
      imgs[k].classList.remove("on"); imgs[n].classList.add("on"); k = n;
    };
  };
  const seen = (el, fn) => {
    new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting)), { rootMargin: "10% 0px" }).observe(el);
  };

  // ---- the red block ----
  // each step is where the three windows go: left, top, width, height, in % of the red.
  // a width of 0 shuts that window. it starts and ends on one picture, dead centre.
  // nothing too narrow, or it cuts the words off in the ordinary days shots.
  const WIDE = [
    [[35, 14, 30, 72], [35, 14, 0, 72], [65, 14, 0, 72]],
    [[8, 14, 30, 72], [44, 14, 20, 40], [70, 46, 22, 40]],
    [[8, 50, 18, 36], [32, 14, 36, 72], [74, 14, 18, 40]],
    [[8, 14, 52, 50], [66, 14, 26, 72], [8, 72, 20, 14]],
    [[62, 14, 30, 72], [8, 14, 22, 72], [36, 42, 20, 44]],
    [[20, 14, 60, 72], [20, 14, 0, 72], [80, 14, 0, 72]],
  ];
  const TALL = [
    [[12, 20, 76, 60], [12, 20, 0, 60], [88, 20, 0, 60]],
    [[8, 8, 50, 38], [64, 8, 28, 22], [30, 52, 62, 40]],
    [[8, 66, 36, 26], [8, 8, 84, 52], [50, 66, 42, 26]],
    [[8, 38, 84, 54], [8, 8, 46, 24], [60, 8, 32, 24]],
    [[8, 36, 84, 28], [8, 8, 40, 22], [52, 70, 40, 22]],
  ];
  const red = document.querySelector(".red"), wins = all(".win", red), cut = wins.map(stack);
  const tall = matchMedia("(max-width: 760px)");
  let step = 0, here = true, timer;
  const place = () => {
    const L = tall.matches ? TALL : WIDE, s = L[step % L.length];
    wins.forEach((w, i) => ["left", "top", "width", "height"].forEach((k, j) => { w.style[k] = s[i][j] + "%"; }));
    return s;
  };
  const STEP = 2200;
  function beat() {
    timer = 0;
    if (!here || document.hidden) return;
    step++;
    const s = place();
    // they cut at different moments, so there's always one about to change
    [420, 980, 1500].forEach((ms, i) => setTimeout(() => { if (s[i][2]) cut[i](); }, ms));
    if (!s[1][2]) setTimeout(cut[0], 1500);           // alone in the middle, it cuts twice
    timer = setTimeout(beat, STEP);
  }
  function dance() {
    if (calm) { step = 1; place(); return; }
    const wake = () => { if (here && !document.hidden && !timer) timer = setTimeout(beat, 300); };
    seen(red, (on) => { here = on; wake(); });
    document.addEventListener("visibilitychange", wake);
    wake();
  }
  place();
  tall.addEventListener("change", place);

  // the windows drift away from the cursor, each by its own amount
  if (!calm && matchMedia("(hover: hover)").matches) {
    const pull = [-14, 22, -34];
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const drift = () => {
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      wins.forEach((w, i) => { w.style.setProperty("--mx", (x * pull[i]).toFixed(2)); w.style.setProperty("--my", (y * pull[i]).toFixed(2)); });
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(drift) : 0;
    };
    const aim = (a, b) => { tx = a; ty = b; if (!raf) raf = requestAnimationFrame(drift); };
    red.addEventListener("pointermove", (e) => {
      const r = red.getBoundingClientRect();
      aim((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    });
    red.addEventListener("pointerleave", () => aim(0, 0));
  }

  // ---- work: clips run while they're on the screen, and the film stills flick past ----
  all(".pic video").forEach((v) => {
    if (calm) return;
    const load = () => { v.preload = "auto"; v.src = v.dataset.src; };
    if (document.readyState === "complete") load(); else addEventListener("load", load, { once: true });
    let on = false;
    const sync = () => { if (on && v.src) v.play().catch(() => {}); else v.pause(); };
    v.addEventListener("loadeddata", sync);
    seen(v, (x) => { on = x; sync(); });
  });
  all(".flick").forEach((f) => {
    const next = stack(f);
    let t = 0;
    if (!calm) seen(f, (on) => { clearInterval(t); if (on) t = setInterval(next, 700); });
  });
})();
