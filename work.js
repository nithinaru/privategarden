// the work section: one numbered row per project in config.js, each a link to its page.
// a row's clips load as it comes near the screen, and only run while it's on it.
(() => {
  const S = window.SITE.work || {}, sec = document.getElementById("work");
  const items = S.items || [];
  if (!sec || !items.length) return sec && sec.remove();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const quiet = (n) => (n.setAttribute("aria-hidden", "true"), n);
  // the same colour sweep as the names above (see .hl in style.css)
  const sweep = (tag, cls, text) => {
    const n = el(tag, cls), hl = el("span", "hl");
    hl.append(el("span", "", text), quiet(el("span", "hl-grad", text)));
    n.append(hl);
    return n;
  };

  // one picture. it can fill the tile, sit on a laptop, or be a card, the last two on a drawn scene
  function pic(p, row) {
    const box = el("div", "pic " + (p.on || "full")), still = p.src.endsWith(".webp"), path = "assets/projects/" + p.src;
    const m = el(still ? "img" : "video");
    if (still) m.alt = "";
    else { m.muted = m.loop = m.playsInline = true; m.preload = "none"; quiet(m); }
    row.media.push({ m, still, path });
    if (p.scene) {
      box.classList.add("on-" + p.scene);
      row.scenes.push(window.Scenes.mount(box, p.scene));
    }
    if (p.on) {
      const hold = el("div", "hold"), screen = el("div", "screen");
      screen.append(m); hold.append(screen);
      if (p.on === "laptop") hold.append(el("div", "deck"));
      box.append(hold);
    } else box.append(m);
    return box;
  }

  const rows = items.map((it, i) => {
    const a = el("a", "row"), row = { a, media: [], scenes: [] };
    const top = el("div", "row-top"), pics = el("div", "row-pics");
    a.href = `${S.base}/${it.slug}`;
    top.append(el("span", "row-n", String(i + 1).padStart(2, "0")), sweep("h2", "", it.name), el("span", "row-kind", it.kind));
    pics.append(pic(it.wide, row), pic(it.detail, row));
    a.append(top, pics, el("p", "row-line", it.line));
    sec.append(a);
    return row;
  });
  const all = sweep("a", "work-all", "All projects");
  all.href = S.base;
  all.append(quiet(el("span", "", "→")));
  sec.append(all);

  // nothing here is fetched until the film has its head start (main.js says when)
  function begin() {
    const of = (e) => rows.find((r) => r.a === e.target);
    // the two watchers can fire in either order, so both end here
    const sync = (r) => r.media.forEach(({ m, still }) => {
      if (still || !m.src) return;
      if (r.on) m.play().catch(() => {}); else m.pause();
    });
    const load = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      load.unobserve(e.target);
      of(e).media.forEach(({ m, still, path }) => {
        if (!m.closest(".pic").offsetWidth) return;          // a phone hides the second picture
        if (still) return void (m.src = path);
        m.poster = path + ".webp";
        if (!calm) m.src = path + ".mp4";
      });
      sync(of(e));
    }), { rootMargin: "80% 0px" });
    const run = new IntersectionObserver((es) => es.forEach((e) => {
      const r = of(e);
      r.on = e.isIntersecting;
      if (r.on) e.target.classList.add("in");
      if (calm) return;
      r.scenes.forEach((go) => go(r.on));
      sync(r);
    }), { threshold: 0.12 });
    rows.forEach((r) => { load.observe(r.a); run.observe(r.a); });
  }
  // the rows wait for the page itself, so the first one is seen arriving
  if (document.body.classList.contains("live")) begin();
  else document.addEventListener("pg:live", begin, { once: true });
})();
