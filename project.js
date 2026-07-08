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
      <h1 class="project__title" data-reveal>${project.name}</h1>
      <p class="project__summary" data-reveal>${project.summary}</p>
    </section>

    <div class="project__cover" data-reveal>${cover}</div>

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

    ${gallery ? `<section class="project__gallery" data-reveal>${gallery}</section>` : ""}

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

/* -------- Scroll reveals (GSAP) --------------------------- */
if (window.gsap) {
  gsap.registerPlugin(ScrollTrigger);
  if (lenis) lenis.on("scroll", ScrollTrigger.update);

  /* Top-of-page elements animate in immediately; the rest on scroll. */
  gsap.to(".project__hero [data-reveal], .project__cover[data-reveal]", {
    opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.1,
  });
  gsap.utils.toArray(".project__info [data-reveal], .project__gallery[data-reveal]").forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%" },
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
