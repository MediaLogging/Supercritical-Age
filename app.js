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
  lightboxImage.src = trigger.dataset.full || trigger.currentSrc || trigger.src;
  lightboxImage.alt = trigger.alt || "";
  lightboxCaption.textContent = trigger.dataset.caption || trigger.alt || "";
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.removeAttribute("src");
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}

zoomTargets.forEach((image) => {
  image.addEventListener("click", () => openLightbox(image));
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(image);
    }
  });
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

function scrollToCurrentHash() {
  const id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  target.scrollIntoView({ block: "start" });
  html.style.scrollBehavior = previous;
}

function settleHashScroll() {
  const images = [...document.images];
  Promise.all(images.map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  })).then(() => {
    scrollToCurrentHash();
  });
}

window.addEventListener("load", settleHashScroll);
window.addEventListener("hashchange", scrollToCurrentHash);
