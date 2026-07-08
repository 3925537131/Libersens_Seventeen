/* ============================================================
   LIBERSENS — about.js  (the About page)
   ------------------------------------------------------------
   Light editorial page. Uses the same motion toolkit as the
   project pages: Lenis smooth scroll, GSAP + SplitText reveals,
   and the custom cursor. Everything is guarded so the page
   still reads fine with no GSAP or with reduced motion.
   ============================================================ */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGSAP = typeof gsap !== "undefined";
const hasSplit = hasGSAP && typeof SplitText !== "undefined";

/* -------- Smooth scroll (Lenis, with graceful fallback) ---- */
const lenis = typeof Lenis !== "undefined"
  ? new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  : null;
if (lenis) {
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

/* Fallback: if we can't animate, make sure nothing stays hidden. */
function showAll() {
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    el.style.opacity = "1";
    el.style.transform = "none";
  });
}

if (!hasGSAP || reduceMotion) {
  showAll();
} else {
  gsap.registerPlugin(ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(SplitText);
  if (lenis) lenis.on("scroll", ScrollTrigger.update);

  /* Hero statement reveals line by line on load. */
  revealLinesNow(document.querySelector(".about__statement"), 0.12);

  /* Everything tagged data-reveal fades up: hero items right away,
     everything below as it scrolls into view. */
  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    if (el.closest(".about__hero")) {
      gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay: 0.2 });
    } else {
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" } });
    }
  });

  /* Team names stagger in when the roster scrolls into view. */
  const team = gsap.utils.toArray(".about__team-item");
  if (team.length) {
    gsap.set(team, { opacity: 0, y: 18 });
    gsap.to(team, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.04,
      scrollTrigger: { trigger: ".about__team", start: "top 85%" } });
  }
}

/* Line-by-line reveal (falls back to a simple fade if SplitText
   isn't available). Mirrors the helper on the project pages. */
function revealLinesNow(el, delay = 0) {
  if (!el || !hasGSAP) return;
  if (!hasSplit) {
    gsap.set(el, { opacity: 0, y: 28 });
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay });
    return;
  }
  const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
  gsap.from(split.lines, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.12, delay });
}

/* -------- Custom cursor (same behaviour as the other pages) -- */
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && hasGSAP) {
  const cursor = document.getElementById("cursor");
  const moveX = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3.out" });
  const moveY = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3.out" });
  window.addEventListener("mousemove", (e) => { moveX(e.clientX); moveY(e.clientY); });
  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
  });
}
