let sliderIndex = 0;
let sliderInterval;

function showSlide(index) {
  const cards = document.querySelectorAll(".testimonial-card");
  if (!cards.length) return;
  sliderIndex = (index + cards.length) % cards.length;
  cards.forEach((card, idx) => {
    card.classList.toggle("active", idx === sliderIndex);
  });
  const track = document.querySelector(".slider-track");
  if (track) {
    track.style.transform = `translateX(-${sliderIndex * 100}%)`;
  }
}

function initTestimonialSlider() {
  const prevButton = document.querySelector(".slider-btn.prev");
  const nextButton = document.querySelector(".slider-btn.next");
  const cards = document.querySelectorAll(".testimonial-card");
  if (!cards.length) return;

  showSlide(0);
  sliderInterval = setInterval(() => {
    showSlide(sliderIndex + 1);
  }, 6500);

  prevButton?.addEventListener("click", () => {
    showSlide(sliderIndex - 1);
    resetSliderInterval();
  });

  nextButton?.addEventListener("click", () => {
    showSlide(sliderIndex + 1);
    resetSliderInterval();
  });
}

function resetSliderInterval() {
  clearInterval(sliderInterval);
  sliderInterval = setInterval(() => {
    showSlide(sliderIndex + 1);
  }, 6500);
}

export { initTestimonialSlider };