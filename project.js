/* ============================================================
   SEVENTEEN — project.js  (the reusable project detail page)
   ------------------------------------------------------------
   Reads the project id from the URL (project.html?id=SLUG),
   finds that project in data.js, and builds the page from it.
   One template, every project — no per-project HTML.
   ============================================================ */

const SITE = window.SITE;
const root = document.getElementById("projectRoot");

/* Which project? Read ?id= from the address bar. */
const params = new URLSearchParams(window.location.search);
const slug = params.get("id");
const index = SITE.projects.findIndex((p) => p.slug === slug);
const project = SITE.projects[index];

if (!project) {
  /* Unknown / missing id — show a friendly fallback instead of a blank page. */
  root.innerHTML = `
    <div class="project__missing">
      <h1 class="project__title">Not found</h1>
      <p class="project__summary">That project doesn't exist. <a href="index.html#work">Back to the work →</a></p>
    </div>`;
} else {
  document.title = `${project.name} — Seventeen`;

  /* The "next" project loops back to the first once you reach the end. */
  const next = SITE.projects[(index + 1) % SITE.projects.length];

  /* Cover shows the hover clip if there is one, otherwise the still. */
  const cover = project.video
    ? `<video src="${project.video}" autoplay muted loop playsinline poster="${project.poster}"></video>`
    : `<img src="${project.poster}" alt="${project.name}" />`;

  const services = project.services.map((s) => `<span>${s}</span>`).join("");
  const gallery = (project.gallery || [])
    .map((src) => `<img src="${src}" alt="${project.name}" loading="lazy" />`)
    .join("");

  root.innerHTML = `
    <section class="project__hero">
      <p class="project__eyebrow" data-reveal>${project.client} — ${project.year}</p>
      <h1 class="project__title">${project.name}</h1>
      <p class="project__summary" data-reveal>${project.summary}</p>
    </section>

    <div class="project__cover">${cover}</div>

    <section class="project__info">
      <div class="project__body" data-reveal>
        ${project.body.split("\n").map((para) => `<p>${para}</p>`).join("")}
      </div>
      <dl class="project__specs" data-reveal>
        <div class="project__spec"><dt>Client</dt><dd>${project.client}</dd></div>
        <div class="project__spec"><dt>Year</dt><dd>${project.year}</dd></div>
        <div class="project__spec"><dt>Services</dt><dd>${services}</dd></div>
      </dl>
    </section>

    ${gallery ? `<section class="project__gallery">${gallery}</section>` : ""}

    <a class="project__next" href="project.html?id=${next.slug}" data-cursor-label="Next project">
      <span>
        <span class="project__next-label">Next project</span><br />
        <span class="project__next-name">${next.name}</span>
      </span>
      <span class="project__next-arrow">→</span>
    </a>
  `;
}

/* -------- Smooth scroll (Lenis, with graceful fallback) ---- */
const lenis = typeof Lenis !== "undefined"
  ? new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  : null;
if (lenis) {
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

/* -------- Animations (same toolkit as the homepage) ------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGSAP = typeof gsap !== "undefined";
const hasSplit = hasGSAP && typeof SplitText !== "undefined";

if (hasGSAP && !reduceMotion) {
  gsap.registerPlugin(ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(SplitText);
  if (lenis) lenis.on("scroll", ScrollTrigger.update);

  /* Title reveals line by line on load; eyebrow + summary fade up. */
  revealLinesNow(document.querySelector(".project__title"), 0.15);
  gsap.utils.toArray(".project__hero [data-reveal]").forEach((el, i) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay: 0.15 + i * 0.15 });
  });

  /* Cover + gallery images curtain-reveal. */
  revealMedia(document.querySelectorAll(".project__cover, .project__gallery img"));

  /* Body copy + specs fade up on scroll. */
  gsap.utils.toArray(".project__info [data-reveal]").forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" } });
  });

  /* Next-project title reveals line by line. */
  revealLinesOnScroll(document.querySelector(".project__next-name"));
}

/* Line reveal now (on load) — falls back to a fade if SplitText is missing. */
function revealLinesNow(el, delay = 0) {
  if (!el || !hasGSAP) return null;
  if (!hasSplit) {
    gsap.set(el, { opacity: 0, y: 28 });
    return gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay });
  }
  const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
  return gsap.from(split.lines, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.12, delay });
}

/* Line reveal on scroll. */
function revealLinesOnScroll(el) {
  if (!el || !hasGSAP) return;
  if (!hasSplit) {
    gsap.set(el, { opacity: 0, y: 28 });
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" } });
    return;
  }
  SplitText.create(el, {
    type: "lines", mask: "lines", linesClass: "split-line", autoSplit: true,
    onSplit(self) {
      return gsap.from(self.lines, { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 85%" } });
    },
  });
}

/* Curtain-reveal images: unmask upward while the picture scales down. */
function revealMedia(list) {
  list.forEach((el) => {
    const inner = el.querySelector("img, video") || el;
    gsap.set(el, { clipPath: "inset(0 0 100% 0)" });
    gsap.set(inner, { scale: 1.2 });
    ScrollTrigger.create({
      trigger: el, start: "top 88%", once: true,
      onEnter() {
        gsap.to(el, { clipPath: "inset(0% 0 0% 0)", duration: 1.1, ease: "power4.out" });
        gsap.to(inner, { scale: 1, duration: 1.3, ease: "power4.out" });
      },
    });
  });
}

/* -------- Custom cursor (same behaviour as the homepage) -- */
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && window.gsap) {
  const cursor = document.getElementById("cursor");
  const label = document.getElementById("cursorLabel");
  const moveX = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3.out" });
  const moveY = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3.out" });

  window.addEventListener("mousemove", (e) => { moveX(e.clientX); moveY(e.clientY); });

  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
  });
  document.addEventListener("mouseover", (e) => {
    const el = e.target.closest("[data-cursor-label]");
    if (el) { label.textContent = el.dataset.cursorLabel; cursor.classList.add("is-label"); }
  });
  document.addEventListener("mouseout", (e) => {
    const el = e.target.closest("[data-cursor-label]");
    const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-cursor-label]");
    if (el && !to) cursor.classList.remove("is-label");
  });
  document.addEventListener("mouseleave", () => (cursor.style.opacity = "0"));
  document.addEventListener("mouseenter", () => (cursor.style.opacity = "1"));
}
