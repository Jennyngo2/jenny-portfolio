// JN Records: the home-page catalogue.
// A ring of disc cases stands on a slowly turning platter. Browse with drag, the arrow keys or the
// buttons; opening a release slides the disc out of its case and dives through its centre hole
// into that release's page. Sound is off until the visitor turns it on.
import * as THREE from "three";

const RELEASES = [
  { cat: "JN-001", title: "Artist Card", type: "Prototype · A/B tested", year: "2026", line: "Fair discovery for A&R. Scouts found 4.5× more new artists per minute.", href: "/prototypes/artist-card", hue: 152, motif: "rings" },
  { cat: "JN-002", title: "Market Research AI", type: "Prototype · in development", year: "2026", line: "Artist + country in, a public-data projection of viral potential, fit and risk out.", href: "/prototypes/market-tool", hue: 205, motif: "bars" },
  { cat: "JN-003", title: "Tempo", type: "Concept · in research", year: "2026", line: "A music game for focus: small tasks become beats, finished tasks become a song.", href: "/prototypes/adhd-game", hue: 268, motif: "dots" },
  { cat: "JN-004", title: "AABT", type: "Founder & Curator", year: "2026", line: "Asian Artists Break Through: interviews, research and the Sound Map.", href: "#aabt", hue: 18, motif: "map" },
  { cat: "JN-005", title: "Ears & Eats", type: "Operations Director", year: "2026", line: "Events that showcase Southeast Asian artists, including live work with UMG.", href: "#experience", hue: 340, motif: "waves" },
  { cat: "JN-006", title: "PRGX", type: "Financial Analyst", year: "2025–26", line: "Recovery audit for UK retail clients. £1.6M+ recovered, Operational Excellence award.", href: "#experience", hue: 48, motif: "grid" },
  { cat: "JN-007", title: "KPMG Vietnam", type: "Risk Consulting Intern", year: "2024", line: "Forensic team: AML guidance and a sanctions screening database.", href: "#experience", hue: 190, motif: "lines" },
  { cat: "JN-008", title: "Dance", type: "Project Pac · B-Wild", year: "2021–25", line: "World of Dance and UDO. Dance was my first language.", href: "#dance", hue: 300, motif: "figure" },
];

const stage = document.querySelector("[data-label-stage]");
if (stage) init(stage);

function init(stage) {
  const canvas = stage.querySelector("canvas");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    stage.classList.add("is-fallback");
    return;
  }
  stage.classList.add("is-3d");
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0c1824, 9, 20);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 60);
  const CAM_HOME = new THREE.Vector3(0, 2.1, 9.6);
  const LOOK_HOME = new THREE.Vector3(0, 0.9, 0);
  camera.position.copy(CAM_HOME);
  const look = LOOK_HOME.clone();

  // light: a cool key from above-front, a warm rim, soft fill
  scene.add(new THREE.HemisphereLight(0xdde8f2, 0x0c1824, 0.9));
  const key = new THREE.SpotLight(0xffffff, 60, 30, Math.PI / 6, 0.6, 1.4);
  key.position.set(0, 9, 6);
  key.target.position.set(0, 0.6, 3);
  scene.add(key, key.target);
  const rim = new THREE.PointLight(0x8fb4d8, 18, 14);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  // ---------- platter ----------
  const R = 3.5;
  const platter = new THREE.Group();
  scene.add(platter);
  const grooves = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d");
    g.fillStyle = "#0f1d2b";
    g.fillRect(0, 0, 1024, 1024);
    for (let r = 40; r < 512; r += 3) {
      g.strokeStyle = `rgba(175,192,207,${0.03 + 0.05 * Math.random()})`;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(512, 512, r, 0, Math.PI * 2);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  })();
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.9, R + 1.0, 0.14, 128),
    [
      new THREE.MeshStandardMaterial({ color: 0x132433, roughness: 0.6, metalness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: grooves, roughness: 0.35, metalness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x0a141e }),
    ]
  );
  deck.position.y = -0.07;
  platter.add(deck);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 24), new THREE.MeshStandardMaterial({ color: 0xc9d6e2, metalness: 0.9, roughness: 0.2 }));
  spindle.position.y = 0.2;
  platter.add(spindle);

  // ---------- disc cases ----------
  const ring = new THREE.Group();
  platter.add(ring);
  const STEP = (Math.PI * 2) / RELEASES.length;
  const CASE = 1.42;

  const coverTexture = (r) => {
    const c = document.createElement("canvas");
    c.width = c.height = 768;
    const g = c.getContext("2d");
    const h = r.hue;
    const bg = g.createLinearGradient(0, 0, 768, 768);
    bg.addColorStop(0, `hsl(${h} 45% 70%)`);
    bg.addColorStop(0.55, `hsl(${h + 25} 40% 38%)`);
    bg.addColorStop(1, `hsl(${h + 40} 45% 14%)`);
    g.fillStyle = bg;
    g.fillRect(0, 0, 768, 768);
    g.save();
    g.globalAlpha = 0.5;
    g.strokeStyle = "rgba(247,250,252,.85)";
    g.fillStyle = "rgba(247,250,252,.85)";
    g.lineWidth = 3;
    const cx = 470, cy = 300;
    if (r.motif === "rings") for (let i = 1; i < 9; i++) { g.beginPath(); g.arc(cx, cy, i * 34, 0, Math.PI * 2); g.stroke(); }
    if (r.motif === "bars") for (let i = 0; i < 14; i++) g.fillRect(300 + i * 26, 470 - (40 + ((i * 53) % 230)), 14, 40 + ((i * 53) % 230));
    if (r.motif === "dots") for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(330 + x * 46, 100 + y * 46, 4 + ((x + y) % 4) * 4, 0, Math.PI * 2); g.fill(); }
    if (r.motif === "map") { for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(300 + ((i * 97) % 380), 90 + ((i * 61) % 360), 3 + (i % 3) * 2, 0, Math.PI * 2); g.fill(); } g.beginPath(); g.moveTo(320, 380); g.bezierCurveTo(420, 120, 560, 420, 690, 140); g.stroke(); }
    if (r.motif === "waves") for (let i = 0; i < 10; i++) { g.beginPath(); for (let x = 260; x <= 768; x += 8) g.lineTo(x, 120 + i * 32 + Math.sin(x / 40 + i) * 14); g.stroke(); }
    if (r.motif === "grid") { for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(300 + i * 46, 60); g.lineTo(300 + i * 46, 480); g.stroke(); g.beginPath(); g.moveTo(300, 60 + i * 46); g.lineTo(714, 60 + i * 46); g.stroke(); } }
    if (r.motif === "lines") for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(260 + i * 22, 40); g.lineTo(200 + i * 22 + 160, 520); g.stroke(); }
    if (r.motif === "figure") { g.filter = "blur(10px)"; g.globalAlpha = 0.8; g.fillStyle = "rgba(12,24,36,.9)"; g.beginPath(); g.ellipse(500, 150, 36, 42, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(500, 300, 70, 120, -0.3, 0, Math.PI * 2); g.fill(); g.fillRect(320, 220, 360, 22); g.filter = "none"; }
    g.restore();
    // label typography
    g.fillStyle = "rgba(247,250,252,.92)";
    g.font = '500 28px "Instrument Sans", system-ui, sans-serif';
    g.fillText(r.cat, 48, 70);
    g.textAlign = "right";
    g.fillText("JN RECORDS", 720, 70);
    g.textAlign = "left";
    g.font = '200 88px "Unbounded", system-ui, sans-serif';
    const words = r.title.split(" ");
    let line = "", y = 600;
    const lines = [];
    for (const w of words) { const t = line ? line + " " + w : w; if (g.measureText(t).width > 660 && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line);
    y = 690 - (lines.length - 1) * 92;
    lines.forEach((l, i) => g.fillText(l, 46, y + i * 92));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  const discTexture = (r) => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d");
    const grad = g.createConicGradient(0, 256, 256);
    [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].forEach((s, i) => grad.addColorStop(s, `hsl(${(r.hue + i * 55) % 360} 55% ${i % 2 ? 82 : 66}%)`));
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(255,255,255,.35)";
    for (let rr = 70; rr < 256; rr += 4) { g.globalAlpha = 0.08; g.beginPath(); g.arc(256, 256, rr, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 1;
    g.fillStyle = `hsl(${r.hue} 30% 92%)`;
    g.beginPath(); g.arc(256, 256, 70, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0c1824";
    g.font = '600 20px "Instrument Sans", system-ui';
    g.textAlign = "center";
    g.fillText(r.cat, 256, 220);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const plastic = new THREE.MeshPhysicalMaterial({ color: 0xdfe8f0, roughness: 0.08, metalness: 0, transmission: 0.0, transparent: true, opacity: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 });
  const spineMat = new THREE.MeshStandardMaterial({ color: 0x1b2d40, roughness: 0.4 });
  const cases = [];

  const buildCases = () => {
    RELEASES.forEach((r, i) => {
      const holder = new THREE.Group(); // positioned on the ring
      const a = i * STEP;
      holder.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
      holder.rotation.y = a;
      ring.add(holder);

      const unit = new THREE.Group(); // lifts and pops when selected
      unit.position.y = CASE / 2 + 0.02;
      holder.add(unit);

      const coverMat = new THREE.MeshStandardMaterial({ map: coverTexture(r), roughness: 0.45 });
      const backMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(`hsl(${r.hue}, 25%, 16%)`), roughness: 0.6 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(CASE, CASE, 0.1), [spineMat, spineMat, spineMat, spineMat, coverMat, backMat]);
      unit.add(box);
      const shell = new THREE.Mesh(new THREE.BoxGeometry(CASE + 0.04, CASE + 0.04, 0.14), plastic);
      unit.add(shell);

      const disc = new THREE.Mesh(
        new THREE.RingGeometry(0.09, 0.62, 96),
        new THREE.MeshPhysicalMaterial({ map: discTexture(r), side: THREE.DoubleSide, metalness: 0.65, roughness: 0.18, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1 })
      );
      disc.position.set(0, 0, -0.01); // inside the case, behind the cover
      unit.add(disc);

      box.userData.index = i;
      shell.userData.index = i;
      cases.push({ r, holder, unit, box, disc, coverMat });
    });
  };

  // canvases need the webfonts before they draw text
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(() => {
    buildCases();
    select(0, true);
    stage.classList.add("is-ready");
  });

  // ---------- UI ----------
  const ui = {
    cat: stage.querySelector("[data-cat]"),
    title: stage.querySelector("[data-title]"),
    type: stage.querySelector("[data-type]"),
    line: stage.querySelector("[data-line]"),
    count: stage.querySelector("[data-count]"),
    open: stage.querySelector("[data-open]"),
    prev: stage.querySelector("[data-prev]"),
    next: stage.querySelector("[data-next]"),
    sound: stage.querySelector("[data-sound]"),
    veil: stage.querySelector("[data-veil]"),
  };
  let index = 0;
  let targetRot = 0;
  let busy = false;

  const select = (i, silent) => {
    const n = RELEASES.length;
    index = ((i % n) + n) % n;
    // turn the shortest way round
    const want = -index * STEP;
    const k = Math.round((targetRot - want) / (Math.PI * 2));
    targetRot = want + k * Math.PI * 2;
    const r = RELEASES[index];
    ui.cat.textContent = r.cat;
    ui.title.textContent = r.title;
    ui.type.textContent = `${r.type} · ${r.year}`;
    ui.line.textContent = r.line;
    ui.count.textContent = `${index + 1} / ${n}`;
    ui.open.setAttribute("href", r.href);
    ui.open.setAttribute("aria-label", `Open release ${r.cat}: ${r.title}`);
    if (!silent) audio.tick(index);
  };
  ui.prev.addEventListener("click", () => select(index - 1));
  ui.next.addEventListener("click", () => select(index + 1));
  ui.open.addEventListener("click", (e) => { e.preventDefault(); openRelease(); });
  stage.addEventListener("keydown", (e) => {
    if (busy) return;
    if (e.key === "ArrowRight") { e.preventDefault(); select(index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); select(index - 1); }
  });

  // drag to browse; a tap on a case selects it, a tap on the front case opens it
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (busy) return;
    drag = { x: e.clientX, start: targetRot, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) {
      hoverAt(e);
      return;
    }
    const dx = e.clientX - drag.x;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    targetRot = drag.start + dx * 0.006;
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!drag) return;
    const wasTap = drag.moved < 6;
    drag = null;
    if (wasTap) {
      const hit = pick(e);
      if (hit == null) return;
      if (hit === index) openRelease();
      else select(hit);
    } else {
      // settle on the nearest case
      select(Math.round(-targetRot / STEP));
    }
  });
  canvas.addEventListener("wheel", (e) => {
    // only sideways scrolling browses, so the page still scrolls normally
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12 && !busy) {
      e.preventDefault();
      clearTimeout(canvas._w);
      canvas._w = setTimeout(() => select(index + (e.deltaX > 0 ? 1 : -1)), 40);
    }
  }, { passive: false });
  const pick = (e) => {
    const b = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(cases.map((c) => c.box), false)[0];
    return hit ? hit.object.userData.index : null;
  };
  let hovered = null;
  const hoverAt = (e) => {
    hovered = pick(e);
    canvas.style.cursor = hovered == null ? "grab" : "pointer";
  };

  // ---------- open: disc out of the sleeve, dive through the hole ----------
  const openRelease = () => {
    if (busy || !cases.length) return;
    const c = cases[index];
    const r = c.r;
    const go = () => {
      if (r.href.startsWith("#")) {
        const el = document.querySelector(r.href);
        resetAfterOpen(c);
        if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      } else {
        window.location.href = r.href;
      }
    };
    if (reduce || !window.gsap) { go(); return; }
    busy = true;
    stage.classList.add("is-opening");
    audio.open();
    const gs = window.gsap;
    const disc = c.disc;
    // the disc's world position once it has risen out of the case
    const tl = gs.timeline({ defaults: { ease: "power3.inOut" }, onComplete: go });
    tl.to(c.unit.position, { z: 0.6, duration: 0.5 }, 0)
      .to(disc.position, { y: 1.05, duration: 0.8 }, 0.2)
      .to(disc.rotation, { z: Math.PI * 2, duration: 1.6, ease: "power1.in" }, 0.2)
      .add(() => {
        // fly the camera to the centre hole of the disc and through it
        disc.updateWorldMatrix(true, false);
        const p = new THREE.Vector3();
        disc.getWorldPosition(p);
        const n = new THREE.Vector3(0, 0, 1).applyQuaternion(disc.getWorldQuaternion(new THREE.Quaternion()));
        const front = p.clone().add(n.clone().multiplyScalar(1.6));
        const through = p.clone().add(n.clone().multiplyScalar(-0.6));
        gs.to(look, { x: p.x, y: p.y, z: p.z, duration: 0.7, ease: "power2.inOut" });
        gs.timeline()
          .to(camera.position, { x: front.x, y: front.y, z: front.z, duration: 0.7, ease: "power2.inOut" })
          .to(camera.position, { x: through.x, y: through.y, z: through.z, duration: 0.6, ease: "power3.in" })
          .to(camera, { fov: 70, duration: 0.6, ease: "power3.in", onUpdate: () => camera.updateProjectionMatrix() }, "<");
      }, 0.95)
      .to(ui.veil, { opacity: 1, duration: 0.35, ease: "power1.in" }, 2.05);
  };
  const resetAfterOpen = (c) => {
    const gs = window.gsap;
    camera.position.copy(CAM_HOME);
    look.copy(LOOK_HOME);
    camera.fov = 34;
    camera.updateProjectionMatrix();
    c.unit.position.z = 0;
    c.disc.position.y = 0;
    c.disc.rotation.z = 0;
    gs.to(ui.veil, { opacity: 0, duration: 0.6, delay: 0.3 });
    stage.classList.remove("is-opening");
    busy = false;
  };
  // coming back with the browser's back button restores the page
  window.addEventListener("pageshow", (e) => { if (e.persisted && cases[index]) resetAfterOpen(cases[index]); });

  // ---------- sound (Web Audio, off until asked) ----------
  const audio = (() => {
    let ctx = null;
    let on = false;
    try { on = localStorage.getItem("jn:sound") === "on"; } catch {}
    const setUI = () => { ui.sound.setAttribute("aria-pressed", String(on)); ui.sound.textContent = on ? "Sound on" : "Sound off"; };
    setUI();
    const ensure = () => { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; };
    const scale = [0, 3, 5, 7, 10, 12, 15, 17];
    ui.sound.addEventListener("click", () => { on = !on; try { localStorage.setItem("jn:sound", on ? "on" : "off"); } catch {} setUI(); if (on) { ensure(); tick(index); } });
    function tick(i) {
      if (!on) return;
      const a = ensure(), t = a.currentTime;
      const o = a.createOscillator(), g = a.createGain();
      o.type = "sine";
      o.frequency.value = 220 * Math.pow(2, scale[i % scale.length] / 12);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(a.destination);
      o.start(t); o.stop(t + 0.4);
    }
    function open() {
      if (!on) return;
      const a = ensure(), t = a.currentTime;
      // a rising tone plus a little vinyl noise
      const o = a.createOscillator(), g = a.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(880, t + 2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      o.connect(g).connect(a.destination);
      o.start(t); o.stop(t + 2.3);
      const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let k = 0; k < d.length; k++) d[k] = Math.random() < 0.002 ? (Math.random() * 2 - 1) * 0.6 : (Math.random() * 2 - 1) * 0.02;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), ng = a.createGain();
      s.buffer = buf; f.type = "highpass"; f.frequency.value = 1200; ng.gain.value = 0.5;
      s.connect(f).connect(ng).connect(a.destination);
      s.start(t);
    }
    return { tick, open };
  })();

  // ---------- render loop ----------
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // pull back on narrow screens so the front case still fits
    const narrow = w / h < 0.9;
    CAM_HOME.set(0, narrow ? 2.6 : 2.1, narrow ? 13.5 : 9.6);
    if (!busy) camera.position.copy(CAM_HOME);
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(stage);

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(stage);
  const clock = new THREE.Clock();
  let rot = 0;
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    rot += (targetRot - rot) * (1 - Math.pow(0.0015, dt));
    ring.rotation.y = rot;
    if (!reduce) deck.rotation.y += dt * 0.12;
    cases.forEach((c, i) => {
      const front = i === index;
      const lift = front ? 0.18 : 0;
      const out = front && !busy ? 0.35 : busy && front ? c.unit.position.z : 0;
      c.unit.position.y += (CASE / 2 + 0.02 + lift - c.unit.position.y) * 0.12;
      if (!busy) c.unit.position.z += (out - c.unit.position.z) * 0.12;
      const s = front ? 1.12 : hovered === i ? 1.04 : 1;
      c.unit.scale.setScalar(c.unit.scale.x + (s - c.unit.scale.x) * 0.12);
      c.coverMat.color.setScalar(front ? 1 : 0.55);
    });
    camera.lookAt(look);
    renderer.render(scene, camera);
  });
}
