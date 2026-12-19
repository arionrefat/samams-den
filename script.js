const REVEAL_SELECTOR = ".section-head, .story-copy, .story-media img, .case, .service-list li, .byline-list li, .about-copy, .about-photo, .post-cover, .mockup";
const STAGGER_GROUPS = [".chart-bars rect", ".mockup-news li", ".mockup-table tbody tr", ".mockup-flow li", ".mockup-calendar .chip"];
const THUMB_STAGGER_OFFSET = 3;
const COUNT_DURATION_MS = 1400;
const COUNT_DELAY_MS = 300;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setUpNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  });
}

function setStaggerIndexes(mockup) {
  STAGGER_GROUPS.forEach((selector) => {
    mockup.querySelectorAll(selector).forEach((element, index) => {
      element.style.setProperty("--i", index);
    });
  });
  mockup.querySelectorAll(".news-thumb").forEach((thumb) => {
    Array.from(thumb.children).forEach((element, index) => {
      element.style.setProperty("--i", index + THUMB_STAGGER_OFFSET);
    });
  });
}

// Counts a figure such as "12,480" or "4.2%" up from zero, ending on the exact text it started with.
function countUp(element) {
  const finalText = element.textContent.trim();
  const match = finalText.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return;

  const target = Number(match[1].replace(/,/g, ""));
  const decimals = (match[1].split(".")[1] || "").length;
  const suffix = match[2];
  const format = new Intl.NumberFormat("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const start = performance.now() + COUNT_DELAY_MS;

  function tick(now) {
    const progress = Math.min(Math.max((now - start) / COUNT_DURATION_MS, 0), 1);
    const eased = 1 - (1 - progress) ** 3;
    element.textContent = progress < 1 ? format.format(target * eased) + suffix : finalText;
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function animateMockup(mockup) {
  if (prefersReducedMotion) return;
  mockup.querySelectorAll(".mockup-kpis dd").forEach(countUp);
}

function setUpScrollReveal() {
  if (!("IntersectionObserver" in window)) return;

  const targets = document.querySelectorAll(REVEAL_SELECTOR);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
        if (entry.target.matches(".mockup")) animateMockup(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );

  document.querySelectorAll(".mockup").forEach(setStaggerIndexes);
  document.documentElement.classList.add("has-reveal");
  targets.forEach((target) => {
    target.classList.add("reveal");
    observer.observe(target);
  });
}

setUpNavigation();
setUpScrollReveal();
