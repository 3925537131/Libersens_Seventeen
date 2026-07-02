/* ============================================
   ODD STUDIO — app.js
   1. Project data (your "CMS")
   2. Build the work grid
   3. Smooth scroll (Lenis)
   4. Scroll-reveal animations (GSAP)
   5. Sound toggle
   ============================================ */

/* -------- 1. YOUR PROJECTS ----------------------------
   This array is your mini content system. Add, remove,
   or edit entries here and the grid rebuilds itself.
   Replace the image URLs with your own project images.
------------------------------------------------------- */
const projects = [
  {
    name: "Viasat — Kino",
    tag: "Brand · Motion",
    categories: ["Brand", "Motion"],
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1600&q=80",
    featured: true,
  },
  {
    name: "Tissot × NBA",
    tag: "Campaign",
    categories: ["Campaign"],
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1000&q=80",
  },
  {
    name: "Michael Kors",
    tag: "Live Action",
    categories: ["Motion"],
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=80",
  },
  {
    name: "Coca-Cola — Dreamworld",
    tag: "Experience",
    categories: ["Experience"],
    image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=1000&q=80",
  },
  {
    name: "Elemis",
    tag: "Design · Strategy",
    categories: ["Design", "Strategy"],
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1000&q=80",
  },
];

/* The filter bar shows these categories in this order. Every
   category used in the `categories` field above should appear
   here, or it won't be filterable. */
const CATEGORIES = ["All", "Brand", "Motion", "Campaign", "Strategy", "Design", "Experience"];

/* -------- 2. BUILD THE FILTER BAR + GRID -------------- */
const grid = document.getElementById("workGrid");
const filterBar = document.getElementById("workFilters");

CATEGORIES.forEach((cat) => {
  const btn = document.createElement("button");
  btn.className = "filter" + (cat === "All" ? " is-active" : "");
  btn.textContent = cat;
  btn.setAttribute("data-filter", cat);
  filterBar.appendChild(btn);
});

function renderGrid(activeCategory) {
  grid.innerHTML = "";
  const visible = projects.filter(
    (p) => activeCategory === "All" || p.categories.includes(activeCategory)
  );
  visible.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "card" + (p.featured ? " card--featured" : "");
    card.setAttribute("data-cursor-img", p.image);
    card.innerHTML = `
      <div class="card__media">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <span class="card__index">(0${i + 1})</span>
        <div class="card__caption">
          <span class="card__name">${p.name}</span>
          <span class="card__tag">${p.tag}</span>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
  gsap.from(grid.children, {
    opacity: 0,
    y: 16,
    duration: 0.5,
    ease: "power3.out",
    stagger: 0.06,
  });
}

renderGrid("All");

filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  filterBar.querySelectorAll(".filter").forEach((f) => f.classList.remove("is-active"));
  btn.classList.add("is-active");
  renderGrid(btn.dataset.filter);
});

/* -------- 3. SMOOTH SCROLL (Lenis) -------------------
   Lenis loads from a CDN. If that CDN is ever unreachable
   (blocked network, ad-blocker, outage), fall back to normal
   browser scrolling instead of breaking the whole page. */
const lenis = typeof Lenis !== "undefined"
  ? new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })
  : null;

if (lenis) {
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

/* Make in-page nav links scroll smoothly */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) {
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: 0 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});

/* -------- 4. SCROLL REVEALS (GSAP) ------------------- */
gsap.registerPlugin(ScrollTrigger);

/* Keep GSAP + Lenis in sync */
if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
}

/* Animate every [data-reveal] element as it enters view */
gsap.utils.toArray("[data-reveal]").forEach((el) => {
  gsap.to(el, {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: el,
      start: "top 88%",
    },
  });
});

/* Hero reveals fire on load with a slight stagger */
gsap.to(".hero [data-reveal]", {
  opacity: 1,
  y: 0,
  duration: 1.1,
  ease: "power3.out",
  stagger: 0.12,
  delay: 0.2,
});

/* -------- 5. SOUND TOGGLE (demo) --------------------- */
/* The hero video is muted for autoplay. This button is a
   visual demo — real audio needs the Vimeo Player SDK.   */
const soundBtn = document.getElementById("soundToggle");
soundBtn.addEventListener("click", () => {
  soundBtn.classList.toggle("is-muted");
});

/* -------- 6. CUSTOM CURSOR ---------------------------
   Only runs on devices with a real mouse (matches the CSS
   media query). On touch devices this whole block is skipped
   so the browser's normal tap behaviour is untouched. */
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const cursor = document.getElementById("cursor");
  const cursorImg = document.getElementById("cursorPreviewImg");

  const moveX = gsap.quickTo(cursor, "x", { duration: 0.5, ease: "power3.out" });
  const moveY = gsap.quickTo(cursor, "y", { duration: 0.5, ease: "power3.out" });

  window.addEventListener("mousemove", (e) => {
    moveX(e.clientX);
    moveY(e.clientY);
  });

  /* Ring grows over any clickable element */
  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
  });

  /* Over a project card, swap the ring for a live preview of that project's image */
  document.addEventListener("mouseover", (e) => {
    const card = e.target.closest("[data-cursor-img]");
    if (card) {
      cursorImg.src = card.getAttribute("data-cursor-img");
      cursor.classList.add("is-preview");
    }
  });
  document.addEventListener("mouseout", (e) => {
    const card = e.target.closest("[data-cursor-img]");
    const goingTo = e.relatedTarget && e.relatedTarget.closest("[data-cursor-img]");
    if (card && !goingTo) {
      cursor.classList.remove("is-preview");
    }
  });

  document.addEventListener("mouseleave", () => cursor.style.opacity = "0");
  document.addEventListener("mouseenter", () => cursor.style.opacity = "1");
}
