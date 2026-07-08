/* ============================================================
   SEVENTEEN — app.js  (homepage)
   1. Build the services list
   2. Build the filter bar + project grid
   3. Nav: turn solid after the hero
   4. Smooth scroll (Lenis)
   5. Animations (intro, line reveals, image reveals, skew)
   6. Showreel modal
   7. Sound toggle
   8. Custom cursor
   Project data comes from data.js (window.SITE).
   ============================================================ */

const SITE = window.SITE;

/* Visitors who prefer reduced motion get a still, instant page. */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Register GSAP plugins once (guarding for CDN hiccups). */
const hasGSAP = typeof gsap !== "undefined";
const hasSplit = hasGSAP && typeof SplitText !== "undefined";
if (hasGSAP) {
  gsap.registerPlugin(ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(SplitText);
}

/* -------- 1. SERVICES LIST -------------------------------- */
const servicesList = document.getElementById("servicesList");
SITE.categories.forEach((name, i) => {
  const li = document.createElement("li");
  li.className = "services__row";
  li.innerHTML = `<span>${name}</span><span class="services__num">0${i + 1}</span>`;
  servicesList.appendChild(li);
});

/* -------- 2. FILTER BAR + PROJECT GRID --------------------- */
const grid = document.getElementById("workGrid");
const filterBar = document.getElementById("workFilters");

["All", ...SITE.categories].forEach((cat) => {
  const btn = document.createElement("button");
  btn.className = "filter" + (cat === "All" ? " is-active" : "");
  btn.textContent = cat;
  btn.dataset.filter = cat;
  filterBar.appendChild(btn);
});

/* Builds the cards. Animation is handled separately (see section 5). */
function renderGrid(activeCategory) {
  grid.innerHTML = "";
  const visible = SITE.projects.filter(
    (p) => activeCategory === "All" || p.categories.includes(activeCategory)
  );

  visible.forEach((p) => {
    const card = document.createElement("a");
    card.className = "card" + (p.featured ? " card--featured" : "");
    card.href = `project.html?id=${p.slug}`;
    card.dataset.cursorLabel = "View project";

    const videoTag = p.video
      ? `<video src="${p.video}" muted loop playsinline preload="none"></video>`
      : "";

    card.innerHTML = `
      <div class="card__media">
        <img src="${p.poster}" alt="${p.name}" loading="lazy" />
        ${videoTag}
        ${p.isNew ? `<span class="card__badge">New</span>` : ""}
      </div>
      <div class="card__foot">
        <span class="card__name">${p.name}</span>
        <span class="card__tag">${p.tag}</span>
      </div>
    `;
    grid.appendChild(card);
  });

  /* Play/pause the hover clips so they don't all run at once */
  grid.querySelectorAll(".card").forEach((card) => {
    const vid = card.querySelector("video");
    if (!vid) return;
    card.addEventListener("mouseenter", () => vid.play().catch(() => {}));
    card.addEventListener("mouseleave", () => { vid.pause(); vid.currentTime = 0; });
  });
}

renderGrid("All");

filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  filterBar.querySelectorAll(".filter").forEach((f) => f.classList.remove("is-active"));
  btn.classList.add("is-active");
  renderGrid(btn.dataset.filter);
  /* Quick fade-in for the filtered set (curtain reveal is for first load) */
  if (hasGSAP && !reduceMotion) {
    gsap.from(grid.children, { opacity: 0, y: 16, duration: 0.5, ease: "power3.out", stagger: 0.05 });
  }
});

/* -------- 3. NAV: solid after the hero -------------------- */
const nav = document.getElementById("nav");
const hero = document.getElementById("top");
if (nav && hero && "IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(
    ([entry]) => nav.classList.toggle("is-solid", !entry.isIntersecting),
    { rootMargin: "-70% 0px 0px 0px" }
  );
  navObserver.observe(hero);
}

/* -------- 4. SMOOTH SCROLL -------------------------------- */
const lenis = typeof Lenis !== "undefined"
  ? new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  : null;

if (lenis) {
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  if (hasGSAP) lenis.on("scroll", ScrollTrigger.update);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: 0 });
    else target.scrollIntoView({ behavior: "smooth" });
  });
});

/* -------- 5. ANIMATIONS ----------------------------------- */
/* Reveal one element's text one line at a time, triggered on scroll. */
function revealLinesOnScroll(el) {
  if (!el) return;
  if (!hasSplit) {                    /* fallback: simple fade-up */
    gsap.set(el, { opacity: 0, y: 28 });
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" } });
    return;
  }
  SplitText.create(el, {
    type: "lines", mask: "lines", linesClass: "split-line", autoSplit: true,
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 85%" },
      });
    },
  });
}

/* Reveal lines immediately (used for the hero after the intro). */
function revealLinesNow(el, delay = 0) {
  if (!el) return null;
  if (!hasSplit) {
    gsap.set(el, { opacity: 0, y: 28 });
    return gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay });
  }
  const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
  return gsap.from(split.lines, {
    yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.12, delay,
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

/* Subtly skew the work grid based on how fast you're scrolling. */
function initSkew() {
  const g = document.querySelector(".work__grid");
  if (!g) return;
  const setSkew = gsap.quickTo(g, "skewY", { duration: 0.5, ease: "power3" });
  const clamp = gsap.utils.clamp(-3.5, 3.5);
  ScrollTrigger.create({ onUpdate: (self) => setSkew(clamp(self.getVelocity() / -450)) });
}

/* The page-load intro: count up, then wipe away to reveal the hero. */
function playIntro() {
  const intro = document.getElementById("intro");
  const count = document.getElementById("introCount");
  document.body.classList.add("intro-lock");

  if (reduceMotion || !hasGSAP) {
    if (intro) intro.remove();
    document.body.classList.remove("intro-lock");
    if (hasGSAP) gsap.set(".hero [data-reveal]", { opacity: 1, y: 0 });
    return;
  }

  if (lenis) lenis.stop();
  const tl = gsap.timeline({
    onComplete() {
      if (lenis) lenis.start();
      document.body.classList.remove("intro-lock");
      if (intro) intro.remove();
    },
  });
  const c = { v: 0 };
  tl.to(c, { v: 100, duration: 1.1, ease: "power2.inOut",
        onUpdate() { if (count) count.textContent = Math.round(c.v); } }, 0)
    .to(".intro__logo", { yPercent: -30, opacity: 0, duration: 0.6, ease: "power3.in" }, 0.95)
    .to(".intro__count", { opacity: 0, duration: 0.4 }, 0.95)
    .to(intro, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, 1.15)
    .add(revealHero, "-=0.55");
}

function revealHero() {
  revealLinesNow(document.querySelector(".hero__title"), 0);
  gsap.to(".hero [data-reveal]", {
    opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.2,
  });
}

if (hasGSAP && !reduceMotion) {
  /* Simple fade-ups for smaller bits (labels, filters, names, hero meta). */
  gsap.utils.toArray("[data-reveal]")
    .filter((el) => !el.closest(".hero"))
    .forEach((el) => {
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%" } });
    });

  /* Line reveals for the big headings. */
  revealLinesOnScroll(document.querySelector(".work__heading"));
  revealLinesOnScroll(document.querySelector(".about__statement"));
  revealLinesOnScroll(document.querySelector(".contact__email"));

  /* Services rows stagger up as the list scrolls in. */
  gsap.from(".services__row", {
    opacity: 0, yPercent: 40, duration: 0.9, ease: "power3.out", stagger: 0.08,
    scrollTrigger: { trigger: "#servicesList", start: "top 80%" },
  });

  /* Image curtain reveals + scroll skew. */
  revealMedia(grid.querySelectorAll(".card__media"));
  initSkew();

  playIntro();
} else if (hasGSAP) {
  playIntro();   /* reduced-motion branch just clears the intro */
}

/* -------- 6. SHOWREEL MODAL ------------------------------- */
const showreel = document.getElementById("showreel");
const showreelVideo = document.getElementById("showreelVideo");

function openShowreel() {
  showreel.classList.add("is-open");
  showreel.setAttribute("aria-hidden", "false");
  showreelVideo.currentTime = 0;
  showreelVideo.play().catch(() => {});
}
function closeShowreel() {
  showreel.classList.remove("is-open");
  showreel.setAttribute("aria-hidden", "true");
  showreelVideo.pause();
}

document.getElementById("openShowreel").addEventListener("click", openShowreel);
document.getElementById("openShowreel2").addEventListener("click", openShowreel);
document.getElementById("closeShowreel").addEventListener("click", closeShowreel);
showreel.addEventListener("click", (e) => { if (e.target === showreel) closeShowreel(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeShowreel(); });

/* -------- 7. SOUND TOGGLE (controls the hero video) ------- */
const soundBtn = document.getElementById("soundToggle");
const heroVideo = document.getElementById("heroVideo");
soundBtn.classList.add("is-muted");
soundBtn.addEventListener("click", () => {
  const muted = soundBtn.classList.toggle("is-muted");
  if (heroVideo) {
    heroVideo.muted = muted;
    if (!muted) heroVideo.play().catch(() => {});
  }
});

/* -------- 8. CUSTOM CURSOR -------------------------------- */
initCursor();

function initCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (!hasGSAP) return;

  const cursor = document.getElementById("cursor");
  const label = document.getElementById("cursorLabel");
  const moveX = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3.out" });
  const moveY = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3.out" });

  window.addEventListener("mousemove", (e) => { moveX(e.clientX); moveY(e.clientY); });

  document.addEventListener("mouseover", (e) => {
    if (e.target.closest("a, button")) cursor.classList.add("is-hover");
    const labelled = e.target.closest("[data-cursor-label]");
    if (labelled) { label.textContent = labelled.dataset.cursorLabel; cursor.classList.add("is-label"); }
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest("a, button") &&
        !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("a, button"))) {
      cursor.classList.remove("is-hover");
    }
    const labelled = e.target.closest("[data-cursor-label]");
    const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-cursor-label]");
    if (labelled && !to) cursor.classList.remove("is-label");
  });

  document.addEventListener("mouseleave", () => (cursor.style.opacity = "0"));
  document.addEventListener("mouseenter", () => (cursor.style.opacity = "1"));
}
