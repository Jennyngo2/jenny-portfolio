// JN Records, CD edition. One tilted disc per release; scrolling slides the next disc into place,
// the credits and results swap with it, and clicking the centre disc opens the release.
(() => {
  const root = document.querySelector("[data-cds]");
  if (!root) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = root.querySelector(".cds__track");
  const discs = [...root.querySelectorAll(".cd")];
  const N = discs.length;
  const credits = [...root.querySelectorAll(".cds__credit")];
  const quotes = [...root.querySelectorAll(".cds__quotes")];
  const count = root.querySelector("[data-count]");
  const nav = document.querySelector(".nav");

  // ---- cover art, drawn once per disc ----
  const art = (d) => {
    const c = document.createElement("canvas");
    c.width = c.height = 900;
    const g = c.getContext("2d");
    const h = +d.dataset.hue;
    const bg = g.createLinearGradient(0, 0, 900, 900);
    bg.addColorStop(0, `hsl(${h} 32% 72%)`);
    bg.addColorStop(0.5, `hsl(${h + 18} 30% 46%)`);
    bg.addColorStop(1, `hsl(${h + 34} 34% 22%)`);
    g.fillStyle = bg;
    g.fillRect(0, 0, 900, 900);
    // a soft grain, like printed disc art
    const img = g.getImageData(0, 0, 900, 900);
    for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * 22; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
    g.putImageData(img, 0, 0);
    g.save();
    g.strokeStyle = "rgba(250,248,242,.55)";
    g.fillStyle = "rgba(250,248,242,.55)";
    g.lineWidth = 3;
    const m = d.dataset.motif;
    if (m === "rings") for (let i = 1; i < 12; i++) { g.beginPath(); g.arc(600, 560, i * 30, 0, 7); g.stroke(); }
    if (m === "bars") for (let i = 0; i < 16; i++) { const hh = 60 + ((i * 67) % 300); g.fillRect(300 + i * 30, 720 - hh, 16, hh); }
    if (m === "dots") for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(360 + x * 50, 380 + y * 50, 5 + ((x * y) % 5) * 3, 0, 7); g.fill(); }
    if (m === "map") { for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(200 + ((i * 97) % 560), 420 + ((i * 61) % 380), 3 + (i % 3) * 3, 0, 7); g.fill(); } g.beginPath(); g.moveTo(180, 760); g.bezierCurveTo(360, 420, 560, 820, 780, 460); g.stroke(); }
    if (m === "waves") for (let i = 0; i < 12; i++) { g.beginPath(); for (let x = 120; x <= 900; x += 8) g.lineTo(x, 430 + i * 30 + Math.sin(x / 50 + i) * 18); g.stroke(); }
    if (m === "grid") for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(320 + i * 46, 380); g.lineTo(320 + i * 46, 840); g.stroke(); g.beginPath(); g.moveTo(320, 380 + i * 46); g.lineTo(780, 380 + i * 46); g.stroke(); }
    if (m === "lines") for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(200 + i * 24, 360); g.lineTo(120 + i * 24 + 180, 880); g.stroke(); }
    if (m === "figure") { g.filter = "blur(14px)"; g.fillStyle = "rgba(20,14,10,.75)"; g.beginPath(); g.ellipse(560, 470, 46, 54, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(560, 650, 90, 170, -0.35, 0, 7); g.fill(); g.fillRect(330, 560, 470, 26); g.filter = "none"; }
    g.restore();
    // title set on the disc like a film logo
    g.fillStyle = "rgba(250,248,242,.9)";
    g.textAlign = "center";
    g.font = '500 96px "Bodoni Moda", Georgia, serif';
    g.fillText(d.dataset.title, 450, 290);
    g.font = '400 30px "Bodoni Moda", Georgia, serif';
    g.fillText("JN Records", 450, 340);
    return c.toDataURL("image/jpeg", 0.86);
  };
  const paint = () => discs.forEach((d) => { d.querySelector(".cd__art").style.backgroundImage = `url(${art(d)})`; });
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(() => { paint(); root.classList.add("is-ready"); });

  // ---- scroll drives the track ----
  let shown = 0, target = 0, current = -1;
  const progress = () => {
    const r = root.getBoundingClientRect();
    const total = root.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
  };
  const setCurrent = (i) => {
    if (i === current) return;
    current = i;
    credits.forEach((c, k) => c.classList.toggle("is-on", k === i));
    quotes.forEach((q, k) => q.classList.toggle("is-on", k === i));
    discs.forEach((d, k) => { d.classList.toggle("is-current", k === i); d.setAttribute("tabindex", k === i ? "0" : "-1"); });
    count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
  };
  const frame = () => {
    target = progress() * (N - 1);
    shown += (target - shown) * (reduce ? 1 : 0.12);
    // discs sit on a diagonal: each next one is further right and higher up,
    // so as you scroll the current disc slides down-left and the next comes in from the top-right
    const dw = discs[0].offsetWidth;
    const gap = dw * 1.08;
    const rise = dw * 0.36;
    track.style.transform = `translate3d(${-shown * gap}px,${shown * rise}px,0)`;
    discs.forEach((d, k) => {
      const off = k - shown;
      d.style.setProperty("--off", off.toFixed(3));
      d.style.setProperty("--s", (1 - Math.min(1, Math.abs(off)) * 0.1).toFixed(3));
      d.style.setProperty("--k", k);
    });
    setCurrent(Math.round(shown));
    // dark nav text while the light hero is behind it
    if (nav) nav.classList.toggle("is-light", root.getBoundingClientRect().bottom > 60);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // ---- go to / open ----
  const scrollToIndex = (i) => {
    const total = root.offsetHeight - window.innerHeight;
    const y = root.offsetTop + (total * Math.max(0, Math.min(N - 1, i))) / (N - 1);
    window.scrollTo({ top: y + 1, behavior: reduce ? "auto" : "smooth" });
  };
  const open = (d) => {
    const href = d.dataset.href;
    const go = () => {
      if (href.startsWith("#")) { root.classList.remove("is-opening"); d.classList.remove("is-opening"); document.querySelector(href)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
      else window.location.href = href;
    };
    if (reduce) return go();
    root.classList.add("is-opening");
    d.classList.add("is-opening");
    setTimeout(go, 900);
  };
  discs.forEach((d, k) => {
    d.addEventListener("click", () => (k === current ? open(d) : scrollToIndex(k)));
    d.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(d); } });
  });
  root.querySelector("[data-prev]").addEventListener("click", () => scrollToIndex(current - 1));
  root.querySelector("[data-next]").addEventListener("click", () => scrollToIndex(current + 1));
  root.querySelector("[data-open]").addEventListener("click", () => open(discs[current]));
  window.addEventListener("keydown", (e) => {
    const r = root.getBoundingClientRect();
    if (r.top > 0 || r.bottom < window.innerHeight) return; // only while the hero is pinned
    if (e.key === "ArrowRight") { e.preventDefault(); scrollToIndex(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); scrollToIndex(current - 1); }
  });
  window.addEventListener("pageshow", (e) => { if (e.persisted) { root.classList.remove("is-opening"); discs.forEach((d) => d.classList.remove("is-opening")); } });
})();
