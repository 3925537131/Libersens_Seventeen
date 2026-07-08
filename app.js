/* ============================================================
   SEVENTEEN — app.js  (homepage)
   1. Build the services list
   2. Build the filter bar + project grid
   3. Nav: turn solid after the hero
   4. Smooth scroll (Lenis) + scroll reveals (GSAP)
   5. Showreel modal
   6. Sound toggle
   7. Custom cursor
   Project data comes from data.js (window.SITE).
   ============================================================ */

const SITE = window.SITE;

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

/* "All" first, then every category from the data file */
["All", ...SITE.categories].forEach((cat) => {
  const btn = document.createElement("button");
  btn.className = "filter" + (cat === "All" ? " is-active" : "");
  btn.textContent = cat;
  btn.dataset.filter = cat;
  filterBar.appendChild(btn);
});

function renderGrid(activeCategory) {
  grid.innerHTML = "";
  const visible = SITE.projects.filter(
    (p) => activeCategory === "All" || p.categories.includes(activeCategory)
  );

  visible.forEach((p) => {
    /* Each card is a link to the shared project template, carrying
       the project's slug in the URL: project.html?id=slug */
    const card = document.createElement("a");
    card.className = "card" + (p.featured ? " card--featured" : "");
    card.href = `project.html?id=${p.slug}`;
    card.dataset.cursorLabel = "View project";

    /* The hover video is optional — only add the <video> if we have one */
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
    card.addEventListener("mouseenter", () => { vid.play().catch(() => {}); });
    card.addEventListener("mouseleave", () => { vid.pause(); vid.currentTime = 0; });
  });

  if (window.gsap) {
    gsap.from(grid.children, {
      opacity: 0, y: 18, duration: 0.5, ease: "power3.out", stagger: 0.06,
    });
  }
}

renderGrid("All");

filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  filterBar.querySelectorAll(".filter").forEach((f) => f.classList.remove("is-active"));
  btn.classList.add("is-active");
  renderGrid(btn.dataset.filter);
});

/* -------- 3. NAV: solid after the hero -------------------- */
const nav = document.getElementById("nav");
const hero = document.getElementById("top");
if (nav && hero && "IntersectionObserver" in window) {
  /* When the hero scrolls mostly out of view, switch the nav to solid */
  const navObserver = new IntersectionObserver(
    ([entry]) => nav.classList.toggle("is-solid", !entry.isIntersecting),
    { rootMargin: "-70% 0px 0px 0px" }
  );
  navObserver.observe(hero);
}

/* -------- 4. SMOOTH SCROLL + REVEALS ---------------------- */
/* Lenis loads from a CDN. If it's ever unreachable, fall back to
   normal browser scrolling instead of breaking the page. */
const lenis = typeof Lenis !== "undefined"
  ? new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  : null;

if (lenis) {
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

/* Smooth in-page anchor links */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: 0 });
    else target.scrollIntoView({ behavior: "smooth" });
  });
});

if (window.gsap) {
  gsap.registerPlugin(ScrollTrigger);
  if (lenis) lenis.on("scroll", ScrollTrigger.update);

  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%" },
    });
  });

  /* Hero reveals fire on load */
  gsap.to(".hero [data-reveal]", {
    opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.12, delay: 0.2,
  });
}

/* -------- 5. SHOWREEL MODAL ------------------------------- */
/* Plays assets/showreel.mp4 with sound + controls. */
const showreel = document.getElementById("showreel");
const showreelVideo = document.getElementById("showreelVideo");

function openShowreel() {
  showreel.classList.add("is-open");
  showreel.setAttribute("aria-hidden", "false");
  showreelVideo.currentTime = 0;
  showreelVideo.play().catch(() => {});   /* no-op if the file isn't added yet */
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

/* -------- 6. SOUND TOGGLE (controls the hero video) ------- */
/* The hero video autoplays muted (browsers require that). Clicking
   the button here actually unmutes/mutes it — a real control now. */
const soundBtn = document.getElementById("soundToggle");
const heroVideo = document.getElementById("heroVideo");
soundBtn.classList.add("is-muted");   /* starts muted, matching the video */
soundBtn.addEventListener("click", () => {
  const muted = soundBtn.classList.toggle("is-muted");
  if (heroVideo) {
    heroVideo.muted = muted;
    if (!muted) heroVideo.play().catch(() => {});
  }
});

/* -------- 7. CUSTOM CURSOR -------------------------------- */
initCursor();

/* Shared cursor logic (used by both pages). Only runs on real-mouse
   devices, matching the CSS media query. */
function initCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (!window.gsap) return;

  const cursor = document.getElementById("cursor");
  const label = document.getElementById("cursorLabel");
  const moveX = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3.out" });
  const moveY = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3.out" });

  window.addEventListener("mousemove", (e) => { moveX(e.clientX); moveY(e.clientY); });

  /* Grow over any clickable element */
  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
  });

  /* Over anything with data-cursor-label, show that word inside the dot */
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
