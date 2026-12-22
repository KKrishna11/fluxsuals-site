/* FLUXSUALS — main.js
   Mobile navigation, cover details on touch, back to top, image lightbox,
   contact form state. No dependencies. */

(function () {
  "use strict";

  /* ---------------------------------------------------------------- mobile nav */
  var navPanel = document.querySelector(".responsive-nav");
  var navToggle = document.querySelector(".js-hamburger");
  var navClose = document.querySelector(".js-close-nav");

  function openNav() {
    if (!navPanel) return;
    navPanel.classList.add("is-open");
    document.body.classList.add("nav-open");
    if (navClose) navClose.focus();
  }

  function closeNav() {
    if (!navPanel) return;
    navPanel.classList.remove("is-open");
    document.body.classList.remove("nav-open");
  }

  if (navToggle) navToggle.addEventListener("click", openNav);
  if (navClose) navClose.addEventListener("click", closeNav);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeNav();
      closeLightbox();
    }
  });

  /* ------------------------------------------- cover details on touch devices */
  var covers = document.querySelectorAll(".project-cover");
  var isTouch = window.matchMedia("(hover: none)").matches;

  if (isTouch) {
    Array.prototype.forEach.call(covers, function (cover) {
      cover.addEventListener("click", function (event) {
        if (!cover.classList.contains("touch-hover")) {
          event.preventDefault();
          Array.prototype.forEach.call(covers, function (other) {
            other.classList.remove("touch-hover");
          });
          cover.classList.add("touch-hover");
        }
      });
    });
  }

  /* ------------------------------------------------------------ back to top */
  var backToTop = document.querySelector(".js-back-to-top");

  if (backToTop) {
    backToTop.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* -------------------------------------------------------------- lightbox */
  var triggers = Array.prototype.slice.call(
    document.querySelectorAll(".js-lightbox")
  );
  var lightbox = document.querySelector(".lightbox");
  var lightboxImage = lightbox ? lightbox.querySelector("img") : null;
  var lightboxPrev = lightbox ? lightbox.querySelector(".lightbox-prev") : null;
  var lightboxNext = lightbox ? lightbox.querySelector(".lightbox-next") : null;
  var lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;
  var current = 0;

  function showSlide(index) {
    if (!lightboxImage || !triggers.length) return;
    current = (index + triggers.length) % triggers.length;
    var trigger = triggers[current];
    lightboxImage.src = trigger.getAttribute("data-full") || trigger.href;
    lightboxImage.alt = trigger.getAttribute("data-alt") || "";
  }

  function openLightbox(index) {
    if (!lightbox) return;
    showSlide(index);
    lightbox.classList.add("is-open");
    document.body.classList.add("nav-open");
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("nav-open");
  }

  triggers.forEach(function (trigger, index) {
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      openLightbox(index);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", function () {
      showSlide(current - 1);
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener("click", function () {
      showSlide(current + 1);
    });
  }
  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (event.key === "ArrowLeft") showSlide(current - 1);
    if (event.key === "ArrowRight") showSlide(current + 1);
  });

  /* ---------------------------------------------------------- contact form */
  var form = document.querySelector(".contact-form");

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var valid = true;
      var fields = form.querySelectorAll("input[required], textarea[required]");

      Array.prototype.forEach.call(fields, function (field) {
        field.style.borderColor = "";
        if (!field.value.trim()) {
          field.style.borderColor = "#c0392b";
          valid = false;
        }
        if (field.type === "email" && field.value.trim()) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
            field.style.borderColor = "#c0392b";
            valid = false;
          }
        }
      });

      if (!valid) return;

      /* No backend is wired yet. Point this at your own endpoint
         (for example contact.php) and post the form there, then show the
         thank-you state once the request succeeds. Until then the form
         shows the confirmation locally and sends nothing. */
      form.classList.add("is-sent");
      form.reset();
    });
  }
})();
