// the work section: one numbered row per project in config.js, each a link to its page.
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

  // one picture. it can fill the tile, sit on a macbook, or be a card, the last two over a photo or painting
  function pic(p, row) {
    const box = el("div", "pic " + (p.on || "full")), still = p.src.endsWith(".webp"), path = "assets/projects/" + p.src;
    const m = el(still ? "img" : "video");
    if (still) m.alt = "";
    else { m.muted = m.loop = m.playsInline = true; m.preload = "none"; quiet(m); }
    if (p.back) {
      const b = el("img");
      b.alt = "";
      row.media.push({ m: b, still: true, path: "assets/projects/" + p.back });
      box.append(b);
    }
    row.media.push({ m, still, path });
    if (p.on) {
      const hold = el("div", "hold"), screen = el("div", "screen");
      screen.append(m);
      if (p.on === "laptop") {
        const lid = el("div", "lid");
        lid.append(screen); hold.append(lid, el("div", "deck"));
      } else hold.append(screen);
      box.append(hold);
    } else box.append(m);
    return box;
  }

  const rows = items.map((it, i) => {
    const a = el("a", "row"), row = { a, media: [] };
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

  // everything is fetched as soon as the intro is over, so it's all in place before anyone
  // scrolls to it. clips only run while they're on the screen.
  function begin() {
    const of = (e) => rows.find((r) => r.a === e.target);
    rows.forEach((r) => r.media.forEach(({ m, still, path }) => {
      if (!m.closest(".pic").offsetWidth) return;            // a phone hides the second picture
      if (still) return void (m.src = path);
      m.poster = path + ".webp?v=2";                           // the clip's own first frame
      if (calm) return;
      m.preload = "auto";
      m.src = path + ".mp4";
    }));
    if (calm) return;
    const run = new IntersectionObserver((es) => es.forEach((e) => {
      const r = of(e);
      r.media.forEach(({ m, still }) => {
        if (still || !m.src) return;
        if (e.isIntersecting) m.play().catch(() => {}); else m.pause();
      });
    }), { rootMargin: "10% 0px" });
    rows.forEach((r) => run.observe(r.a));
  }
  if (document.body.classList.contains("live")) begin();
  else document.addEventListener("pg:live", begin, { once: true });
})();
