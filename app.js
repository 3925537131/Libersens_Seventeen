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
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1600&q=80",
  },
  {
    name: "Tissot × NBA",
    tag: "Campaign",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1000&q=80",
  },
  {
    name: "Michael Kors",
    tag: "Live Action",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=80",
  },
  {
    name: "Coca-Cola — Dreamworld",
    tag: "Experience",
    image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=1000&q=80",
  },
  {
    name: "Elemis",
    tag: "Design · Strategy",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1000&q=80",
  },
];

/* -------- 2. BUILD THE GRID -------------------------- */
const grid = document.getElementById("workGrid");
projects.forEach((p, i) => {
  const card = document.createElement("article");
  card.className = "card";
  card.setAttribute("data-reveal", "");
  card.innerHTML = `
    <div class="card__media">
      <img src="${p.image}" alt="${p.name}" loading="lazy" />
    </div>
    <div class="card__meta">
      <span class="card__name">${p.name}</span>
      <span class="card__tag">${p.tag}</span>
      <span class="card__index">(0${i + 1})</span>
    </div>
  `;
  grid.appendChild(card);
});

/* -------- 3. SMOOTH SCROLL (Lenis) ------------------- */
const lenis = new Lenis({
  duration: 1.1,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
});
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

/* Make in-page nav links scroll smoothly */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) {
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0 });
    }
  });
});

/* -------- 4. SCROLL REVEALS (GSAP) ------------------- */
gsap.registerPlugin(ScrollTrigger);

/* Keep GSAP + Lenis in sync */
lenis.on("scroll", ScrollTrigger.update);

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
