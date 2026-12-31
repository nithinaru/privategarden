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
    .catch(() => {}).then(() => { wave(say); document.querySelector(".red").classList.add("open"); document.querySelector(".stamp").classList.add("go"); });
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

  // ---- the painting ----
  // the next one comes into focus over the last. they change on their own, or when you click
  const red = document.querySelector(".red"), plate = document.querySelector(".plate"), art = all(".canvas img");
  let at = 0, tick = 0, here = false;
  const bring = (k) => { const m = art[k % art.length]; if (m.dataset.src) { m.src = m.dataset.src; delete m.dataset.src; } return m; };
  const label = (m) => { plate.textContent = m.alt; wrap(plate); wave(plate); };
  const change = () => {
    const now = art[at], next = bring(at + 1);
    if (!next.complete || !next.naturalWidth) return;    // not here yet, so stay on this one
    art.forEach((m) => m.classList.remove("was", "in"));
    now.classList.replace("on", "was"); next.classList.add("on", "in");
    at = (at + 1) % art.length; label(next); bring(at + 1);
  };
  const play = () => { clearInterval(tick); if (here && !calm) tick = setInterval(() => { if (!document.hidden) change(); }, 5000); };
  art[0].classList.add("on");
  setTimeout(() => label(art[0]), 1400);
  addEventListener("load", () => bring(1));
  seen(red, (on) => { here = on; play(); });
  document.querySelector(".hang").addEventListener("click", () => { change(); play(); });

  // ---- the fountain ----
  // css carries it up to the header. from there it slides along to the name, and each letter
  // goes out of focus as it gets close. scroll back up and they come back
  const stamp = document.querySelector(".stamp"), logo = stamp.firstElementChild, seal = document.querySelector(".seal"), name = document.querySelector(".name");
  const text = name.textContent; name.setAttribute("aria-label", text); name.textContent = "";
  const letters = [...text].map((ch) => { const s = document.createElement("span"); s.textContent = ch; s.ariaHidden = "true"; name.append(s); return s; });
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const slow = (t) => t * t * t * (t * (6 * t - 15) + 10);     // starts and stops at a standstill
  let m, p = 0, raf = 0, last = 0;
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
    const dt = Math.min(50, now - last || 16); last = now;
    p += (want() - p) * (calm ? 1 : 1 - Math.exp(-dt / 110));  // trails the scroll a little, same on any screen
    if (Math.abs(want() - p) < 0.0004) p = want();
    draw();
    raf = p !== want() ? requestAnimationFrame(chase) : 0;
  };
  const reset = () => { measure(); p = want(); draw(); };
  reset(); document.fonts.ready.then(reset); addEventListener("load", reset); addEventListener("resize", reset);
  addEventListener("scroll", () => { if (!raf) { last = 0; raf = requestAnimationFrame(chase); } }, { passive: true });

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
