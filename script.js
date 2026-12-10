(function () {
  "use strict";

  // Mobile nav toggle
  var toggle = document.getElementById("navToggle");
  var panel = document.getElementById("navMobile");
  var toggleIconUse = document.getElementById("navToggleIcon");

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      var isOpen = panel.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggleIconUse.setAttribute("href", isOpen ? "#icon-x" : "#icon-list");
    });

    panel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        panel.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggleIconUse.setAttribute("href", "#icon-list");
      });
    });
  }

  // Scroll reveal
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Keep the testimonial loop readable and pause work outside the viewport.
  var testimonials = document.querySelector(".testimonials-wall");
  if (testimonials) {
    testimonials.removeAttribute("tabindex");
    testimonials.setAttribute("aria-label", "Comentários de clientes");
    var testimonialsVisible = true;
    function updateTestimonialsPlayback() {
      testimonials.classList.toggle("is-offscreen", !testimonialsVisible || document.hidden);
    }
    if ("IntersectionObserver" in window) {
      var testimonialsObserver = new IntersectionObserver(function (entries) {
        testimonialsVisible = entries[0].isIntersecting;
        updateTestimonialsPlayback();
      });
      testimonialsObserver.observe(testimonials);
    }
    document.addEventListener("visibilitychange", updateTestimonialsPlayback);
    updateTestimonialsPlayback();
  }
  // Story previews loop: pause while offscreen or the tab is hidden.
  var storyMarquee = document.querySelector(".story-marquee");
  if (storyMarquee) {
    var storyVisible = true;
    function updateStoryPlayback() {
      storyMarquee.classList.toggle("is-offscreen", !storyVisible || document.hidden);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        storyVisible = entries[0].isIntersecting;
        updateStoryPlayback();
      }).observe(storyMarquee);
    }
    document.addEventListener("visibilitychange", updateStoryPlayback);
  }
  var revealEls = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }
  // Preview carousel: native swipe/scroll plus keyboard and arrow navigation.
  var track = document.getElementById("preview-track");
  if (track) {
    var previous = document.querySelector(".preview-prev");
    var next = document.querySelector(".preview-next");
    function updatePreviewControls() {
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    }
    function movePreview(direction) {
      var slides = track.children;
      var step = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
      track.scrollBy({ left: direction * step, behavior: reduceMotion ? "instant" : "smooth" });
    }
    previous.addEventListener("click", function () { movePreview(-1); });
    next.addEventListener("click", function () { movePreview(1); });
    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        movePreview(event.key === "ArrowLeft" ? -1 : 1);
      }
    });
    track.addEventListener("scroll", updatePreviewControls, { passive: true });
    window.addEventListener("resize", updatePreviewControls);
    track.querySelectorAll("img").forEach(function (img) { img.addEventListener("load", updatePreviewControls); });
    updatePreviewControls();
  }
})();

// Capa e prévias são opcionais: o espaço reservado permanece até a imagem existir.
document.querySelectorAll("[data-package-image]").forEach(function (img) {
  function showImage() {
    if (!img.naturalWidth) return;
    img.hidden = false;
    var placeholder = img.nextElementSibling;
    if (placeholder) placeholder.hidden = true;
  }
  img.addEventListener("load", showImage);
  img.addEventListener("error", function () { img.hidden = true; });
  if (img.complete) showImage();
});
