// One orchestrated moment: halo rays draw in, the name sharpens out of a motion blur.
// Everything else gets a quiet scroll reveal. Content is visible if GSAP never loads.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const splitName = (el) => {
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.innerHTML = [...text]
      .map((c) => `<span class="ch" aria-hidden="true">${c === " " ? "&nbsp;" : c}</span>`)
      .join("");
  };

  const buildRays = (svg) => {
    const count = 22;
    const cx = 500, cy = 500;
    let out = "";
    for (let i = 0; i < count; i++) {
      const a = (-170 + (160 / (count - 1)) * i) * (Math.PI / 180);
      const r1 = 70 + (i % 3) * 18;
      const r2 = 300 + ((i * 53) % 160);
      out += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2}"/>`;
    }
    svg.innerHTML = out;
  };

  const rays = document.querySelector(".rays");
  if (rays) buildRays(rays);

  const name = document.querySelector(".hero__name");
  if (name) splitName(name);

  if (reduce || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  if (name) {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (rays) {
      rays.querySelectorAll("line").forEach((l) => {
        const len = l.getTotalLength();
        gsap.set(l, { strokeDasharray: len, strokeDashoffset: len });
      });
      tl.to(".rays line", { strokeDashoffset: 0, duration: 1.4, stagger: { each: 0.03, from: "center" } }, 0);
    }
    tl.from(".figure", { xPercent: -40, opacity: 0, duration: 1.6 }, 0)
      .from(".hero__name .ch", {
        x: () => gsap.utils.random(-120, 120),
        opacity: 0,
        filter: "blur(16px)",
        duration: 1.2,
        stagger: { each: 0.05, from: "random" },
      }, 0.2)
      .from(".hero__row > *", { y: 16, opacity: 0, duration: 0.8, stagger: 0.12 }, 1.1);

    // the dancer keeps drifting as you scroll away
    gsap.to(".figure", { xPercent: 30, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".rays", { rotate: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
  });

  gsap.utils.toArray(".bar__fill").forEach((el) => {
    gsap.from(el, { scaleX: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  });

  // nav: mark the section in view
  const links = [...document.querySelectorAll(".nav__links a[href^='#']")];
  links.forEach((a) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    ScrollTrigger.create({
      trigger: target, start: "top 50%", end: "bottom 50%",
      onToggle: (self) => self.isActive && links.forEach((l) => l.setAttribute("aria-current", String(l === a))),
    });
  });
})();
