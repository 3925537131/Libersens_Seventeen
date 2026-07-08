/* ============================================================
   SEVENTEEN — app.js  (homepage: the colour-block stream)
   1. Build the category list (left)
   2. Build the looping block column
   3. Infinite scroll (wheel + touch, seamless loop)
   4. Block hover — title label + lengthen the block & its neighbours
   5. Category hover — lengthen the blocks in that category
   6. Eye toggle — solid colours <-> product images
   7. Custom cursor
   Product data comes from data.js (window.SITE).
   ============================================================ */

const SITE = window.SITE;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGSAP = typeof gsap !== "undefined";

const products = SITE.projects;
const N = products.length;

/* Height of one block. MUST match the height set in style.css (.block). */
const BLOCK_H = 116;
const setHeight = N * BLOCK_H;   /* height of one full run of products */

/* -------- 1. CATEGORY LIST -------------------------------- */
const cats = document.getElementById("cats");
SITE.categories.forEach((cat) => {
  const b = document.createElement("button");
  b.className = "cat";
  b.textContent = cat;
  b.dataset.cat = cat;
  cats.appendChild(b);
});

/* -------- 2. BUILD THE LOOPING COLUMN --------------------- */
const stream = document.getElementById("stream");
const track = document.getElementById("track");

function makeBlock(p) {
  const a = document.createElement("a");
  a.className = "block";
  a.href = `project.html?id=${p.slug}`;
  a.dataset.cats = p.categories.join(",");
  a.dataset.name = p.name;
  a.dataset.tag = p.summary;
  a.style.setProperty("--c", p.color || "#111");
  a.style.setProperty("--img", `url(${p.poster})`);
  a.setAttribute("aria-label", p.name);
  return a;
}

/* Render enough copies of the product run to fill the viewport with
   room to spare, so the loop never shows a gap. (Floor the height so a
   0 reading at load can't under-render.) */
const vh = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0, 800);
const copies = Math.max(3, Math.ceil(vh / setHeight) + 2);
for (let c = 0; c < copies; c++) {
  products.forEach((p) => track.appendChild(makeBlock(p)));
}

/* -------- 3. INFINITE SCROLL ------------------------------ */
/* We drive our own scroll: wheel/touch nudge a target, we ease toward
   it each frame, and wrap the position by one product-run height so it
   loops forever with no visible seam. */
let target = 0;
let current = 0;
const wrap = (v) => ((v % setHeight) + setHeight) % setHeight;

window.addEventListener("wheel", (e) => {
  e.preventDefault();
  target += e.deltaY;
}, { passive: false });

let touchY = null;
window.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
window.addEventListener("touchmove", (e) => {
  if (touchY === null) return;
  const y = e.touches[0].clientY;
  target += touchY - y;
  touchY = y;
}, { passive: true });
window.addEventListener("touchend", () => { touchY = null; });

/* Arrow keys / space / page keys for accessibility. */
window.addEventListener("keydown", (e) => {
  const step = { ArrowDown: 80, ArrowUp: -80, PageDown: 500, PageUp: -500, " ": 500 };
  if (e.key in step) { target += step[e.key]; e.preventDefault(); }
});

function frame() {
  current += (target - current) * (reduceMotion ? 1 : 0.12);
  track.style.transform = `translateY(${-wrap(current)}px)`;
  if (hoveredBlock) positionLabel();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* -------- 4. BLOCK HOVER ---------------------------------- */
const label = document.getElementById("blockLabel");
const labelName = document.getElementById("labelName");
const labelTag = document.getElementById("labelTag");
let hoveredBlock = null;

function clearBlockHover() {
  if (hoveredBlock) {
    hoveredBlock.classList.remove("is-hover");
    const p = hoveredBlock.previousElementSibling;
    const n = hoveredBlock.nextElementSibling;
    if (p) p.classList.remove("is-near");
    if (n) n.classList.remove("is-near");
  }
  hoveredBlock = null;
  label.classList.remove("is-visible");
}

function positionLabel() {
  const r = hoveredBlock.getBoundingClientRect();
  label.style.top = r.top + r.height / 2 + "px";
}

track.addEventListener("mouseover", (e) => {
  const b = e.target.closest(".block");
  if (!b || b === hoveredBlock) return;
  clearBlockHover();
  hoveredBlock = b;
  b.classList.add("is-hover");
  const p = b.previousElementSibling;
  const n = b.nextElementSibling;
  if (p) p.classList.add("is-near");
  if (n) n.classList.add("is-near");
  labelName.textContent = b.dataset.name;
  labelTag.textContent = b.dataset.tag;
  label.classList.add("is-visible");
  positionLabel();
});

track.addEventListener("mouseout", (e) => {
  const b = e.target.closest(".block");
  if (!b) return;
  const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".block");
  if (to) return;   /* moving to another block — its mouseover handles it */
  clearBlockHover();
});

/* -------- 5. CATEGORY HOVER ------------------------------- */
const allBlocks = () => track.querySelectorAll(".block");

cats.addEventListener("mouseover", (e) => {
  const c = e.target.closest(".cat");
  if (!c) return;
  const cat = c.dataset.cat;
  cats.querySelectorAll(".cat").forEach((x) => x.classList.toggle("is-active", x === c));
  allBlocks().forEach((b) => {
    b.classList.toggle("is-cat", b.dataset.cats.split(",").includes(cat));
  });
});

cats.addEventListener("mouseleave", () => {
  cats.querySelectorAll(".cat").forEach((x) => x.classList.remove("is-active"));
  allBlocks().forEach((b) => b.classList.remove("is-cat"));
});

/* -------- 6. EYE TOGGLE (colours <-> images) -------------- */
const eye = document.getElementById("eyeToggle");
eye.addEventListener("click", () => {
  const on = stream.classList.toggle("show-images");
  eye.classList.toggle("is-open", on);
  eye.setAttribute("aria-pressed", String(on));
});

/* -------- 7. CUSTOM CURSOR -------------------------------- */
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && hasGSAP) {
  const cursor = document.getElementById("cursor");
  const moveX = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3.out" });
  const moveY = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3.out" });
  window.addEventListener("mousemove", (e) => { moveX(e.clientX); moveY(e.clientY); });
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest("a, button")) cursor.classList.add("is-hover");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest("a, button") &&
        !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("a, button"))) {
      cursor.classList.remove("is-hover");
    }
  });
}

/* -------- 8. INTRO LOGO ANIMATION ------------------------
   Plays the Seventeen wordmark (a Lottie file) once on load,
   then fades the white overlay away. Fails safe: if Lottie
   can't load, or the user prefers reduced motion, the overlay
   is dismissed immediately so the site is never blocked. */
(function intro() {
  const intro = document.getElementById("intro");
  if (!intro) return;

  let dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    intro.classList.add("is-done");                 /* fade out (CSS) */
    intro.addEventListener("transitionend", () => intro.remove(), { once: true });
    setTimeout(() => intro.remove(), 900);           /* fallback removal */
  }

  /* No animation for reduced-motion users, or if Lottie didn't load. */
  if (reduceMotion || typeof lottie === "undefined") { dismiss(); return; }

  const anim = lottie.loadAnimation({
    container: document.getElementById("introLogo"),
    renderer: "svg",
    loop: false,
    autoplay: true,
    path: "assets/logo-intro.json",
  });

  /* When the wordmark finishes drawing, hold a beat, then fade. */
  anim.addEventListener("complete", () => setTimeout(dismiss, 450));
  /* If the JSON fails to load, don't trap the user behind the overlay. */
  anim.addEventListener("data_failed", dismiss);
  /* Absolute safety net in case neither event fires. */
  setTimeout(dismiss, 3500);
})();
