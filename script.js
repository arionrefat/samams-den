const REVEAL_SELECTOR = ".section-head, .story-copy, .story-media img, .case, .service-list li, .brand-list li,.byline-list li, .about-copy, .about-photo, .post-cover, .mockup";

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

function setUpScrollReveal() {
  if (!("IntersectionObserver" in window)) return;

  const targets = document.querySelectorAll(REVEAL_SELECTOR);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );

  document.documentElement.classList.add("has-reveal");
  targets.forEach((target) => {
    target.classList.add("reveal");
    observer.observe(target);
  });
}

setUpNavigation();
setUpScrollReveal();
