import { initDarkMode } from "./darkmode.js";
import { initTestimonialSlider } from "./slider.js";
import { initScrollAnimations } from "./animations.js";

document.addEventListener("DOMContentLoaded", () => {
  initDarkMode();
  initTestimonialSlider();
  initScrollAnimations();
  initNavigation();
  initCounters();
  initCourseFiltering();
  initJobFiltering();
  initContactForm();
  initBackToTop();
});

function initNavigation() {
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  navToggle?.addEventListener("click", () => {
    header?.classList.toggle("nav-open");
  });

  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => header?.classList.remove("nav-open"));
  });
}

function initCounters() {
  const counters = document.querySelectorAll(".count");
  if (!counters.length) return;

  counters.forEach((counter) => {
    const target = Number(counter.dataset.target) || 0;
    let start = 0;
    const duration = 1600;
    const stepTime = Math.max(Math.floor(duration / target), 20);
    const updateCount = () => {
      start += 1;
      counter.textContent = start;
      if (start < target) {
        window.setTimeout(updateCount, stepTime);
      }
    };

    const onScroll = () => {
      const rect = counter.getBoundingClientRect();
      if (rect.top < window.innerHeight - 80) {
        updateCount();
        window.removeEventListener("scroll", onScroll);
      }
    };

    window.addEventListener("scroll", onScroll);
    onScroll();
  });
}

function initCourseFiltering() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const courseCards = document.querySelectorAll(".course-card");
  if (!filterButtons.length || !courseCards.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      const category = button.dataset.category;
      courseCards.forEach((card) => {
        const matches = category === "all" || card.dataset.category === category;
        card.style.display = matches ? "grid" : "none";
      });
    });
  });
}

function initJobFiltering() {
  const searchInput = document.querySelector("#job-search-input");
  const filterSelect = document.querySelector("#job-filter-select");
  const jobCards = document.querySelectorAll(".job-card");
  if (!jobCards.length) return;

  const applyFilter = () => {
    const query = searchInput?.value.toLowerCase() || "";
    const selected = filterSelect?.value || "all";

    jobCards.forEach((card) => {
      const title = card.dataset.title.toLowerCase();
      const company = card.dataset.company.toLowerCase();
      const track = card.dataset.track.toLowerCase();
      const matchesSearch = title.includes(query) || company.includes(query);
      const matchesTrack = selected === "all" || track === selected;
      card.style.display = matchesSearch && matchesTrack ? "grid" : "none";
    });
  };

  searchInput?.addEventListener("input", applyFilter);
  filterSelect?.addEventListener("change", applyFilter);
}

function initContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const feedback = form.querySelector(".form-feedback");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.querySelector("#name").value.trim();
    const email = form.querySelector("#email").value.trim();
    const message = form.querySelector("#message").value.trim();

    if (!name || !email || !message) {
      feedback.textContent = "Please complete all fields before sending.";
      return;
    }

    if (!validateEmail(email)) {
      feedback.textContent = "Enter a valid email address.";
      return;
    }

    feedback.textContent = "Thanks! Your message has been sent.";
    form.reset();
  });
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function initBackToTop() {
  const button = document.querySelector(".back-to-top");
  if (!button) return;

  window.addEventListener("scroll", () => {
    button.classList.toggle("visible", window.scrollY > 500);
  });

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}