// private garden. the words come into focus, then the red drops.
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
    .catch(() => {}).then(() => { wave(say); document.querySelector(".red").classList.add("open"); });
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
    const end = () => Math.max(0, Math.min(el.getBoundingClientRect().top + scrollY - (id === "top" ? bar : bar - 40), document.documentElement.scrollHeight - innerHeight));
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
      soft.style.background = `rgba(240, 240, 240, ${(s * 0.6).toFixed(3)})`;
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
