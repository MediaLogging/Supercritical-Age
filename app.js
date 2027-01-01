const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const filterButtons = document.querySelectorAll(".filter-btn");
const explorerCards = document.querySelectorAll(".explorer-card");
const zoomTargets = document.querySelectorAll("[data-zoom]");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox img");
const lightboxCaption = document.querySelector(".lightbox-caption");
const lightboxClose = document.querySelector(".lightbox-close");

let lastFocus = null;

function closeNav() {
  siteNav.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
}

navToggle.addEventListener("click", () => {
  const open = siteNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeNav);
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const pillar = button.dataset.filter;
    filterButtons.forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });
    explorerCards.forEach((card) => {
      const show = pillar === "all" || card.dataset.pillar === pillar;
      card.hidden = !show;
    });
  });
});

function openLightbox(trigger) {
  lastFocus = trigger;
  const image = trigger.matches("img") ? trigger : trigger.querySelector("img");
  lightboxImage.src = trigger.dataset.full || (image && (image.currentSrc || image.src)) || trigger.currentSrc || trigger.src || "";
  lightboxImage.alt = trigger.dataset.alt || (image && image.alt) || trigger.alt || "";
  lightboxCaption.textContent = trigger.dataset.caption || lightboxImage.alt || "";
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightbox.scrollTop = 0;
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.removeAttribute("src");
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}

zoomTargets.forEach((target) => {
  target.addEventListener("click", () => openLightbox(target));
  if (target.matches("img")) {
    target.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(target);
      }
    });
  }
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("open")) {
    closeLightbox();
  }
});

let hashScrollHeld = false;

function scrollToCurrentHash() {
  const id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  const header = document.querySelector(".site-header");
  const offset = (header ? header.getBoundingClientRect().height : 70) + 13;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, top);
  html.style.scrollBehavior = previous;
}

function releaseHashScroll() {
  hashScrollHeld = false;
}

function settleHashScroll() {
  if (!location.hash) return;
  hashScrollHeld = true;
  const imagesReady = Promise.all([...document.images].map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  }));
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.all([imagesReady, fontsReady]).then(() => {
    if (!hashScrollHeld) return;
    scrollToCurrentHash();
    const observer = new ResizeObserver(() => {
      if (hashScrollHeld) scrollToCurrentHash();
    });
    observer.observe(document.body);
    requestAnimationFrame(() => {
      if (hashScrollHeld) scrollToCurrentHash();
    });
    setTimeout(() => {
      if (hashScrollHeld) scrollToCurrentHash();
      observer.disconnect();
      hashScrollHeld = false;
    }, 1600);
  });
}

window.addEventListener("load", settleHashScroll);
window.addEventListener("hashchange", () => {
  hashScrollHeld = true;
  scrollToCurrentHash();
  setTimeout(() => {
    if (hashScrollHeld) scrollToCurrentHash();
    hashScrollHeld = false;
  }, 400);
});
window.addEventListener("wheel", releaseHashScroll, { passive: true });
window.addEventListener("touchstart", releaseHashScroll, { passive: true });
window.addEventListener("keydown", (event) => {
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
    releaseHashScroll();
  }
});
