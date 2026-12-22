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

  /* The form is a plain HTML post to the form service. This script only checks
     the input before the browser submits it; it never intercepts or re-sends
     the submission, and it never needs to read a response. */
  var MIN_FILL_MS = 2000;
  var MIN_MESSAGE = 10;
  var MAX_MESSAGE = 4000;
  var NAME_MAX = 80;
  var RESEND_MS = 60000;
  var STORE_KEY = "fluxsuals-contact-sent";

  var RULES = {
    name: /^[A-Za-z][A-Za-z '\-]{1,79}$/,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    phone: /^\+?[0-9]{7,15}$/,
    controlChars: /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/,
    headerInjection: /(\r|\n)[ \t]*[A-Za-z][A-Za-z0-9-]{1,30}[ \t]*:/,
    link: /(https?:\/\/|www\.)/gi
  };
  var MAX_LINKS = 2;
  var EMAIL_MAX = 254;

  if (form) {
    var startedAt = Date.now();
    var timeField = form.querySelector('input[name="t"]');
    var nextField = form.querySelector('input[name="_next"]');
    var errorBox = form.querySelector(".form-error");
    var submitButton = form.querySelector(".submit-button");
    var nameField = form.querySelector('input[name="name"]');
    var emailField = form.querySelector('input[name="email"]');
    var phoneField = form.querySelector('input[name="phone"]');
    var messageField = form.querySelector('textarea[name="message"]');
    var trapField = form.querySelector('input[name="website"]');

    if (nextField) {
      try {
        nextField.value = new URL("thanks.html", window.location.href).href;
      } catch (err) {
        nextField.value = "";
      }
    }
    if (timeField) timeField.value = String(startedAt);

    function showError(text) {
      if (!errorBox) return;
      errorBox.textContent = text;
      errorBox.hidden = false;
      if (errorBox.scrollIntoView) errorBox.scrollIntoView({ block: "center" });
    }

    function clearError() {
      if (!errorBox) return;
      errorBox.textContent = "";
      errorBox.hidden = true;
    }

    function mark(field, bad) {
      if (field) field.classList.toggle("is-invalid", !!bad);
    }

    function normalisePhone(value) {
      return String(value).replace(/[\s\-()]/g, "");
    }

    function messageProblem(value) {
      if (!value) return "";
      if (RULES.controlChars.test(value)) return "Your message contains characters we cannot accept.";
      if (RULES.headerInjection.test(value)) return "Your message looks like it contains an email header. Please write it as plain text.";
      var links = value.match(RULES.link) || [];
      if (links.length > MAX_LINKS) return "Please keep links to " + MAX_LINKS + " or fewer.";
      return "";
    }

    function tooSoon() {
      try {
        var last = parseInt(window.localStorage.getItem(STORE_KEY) || "0", 10);
        return last && (Date.now() - last) < RESEND_MS;
      } catch (err) {
        return false;
      }
    }

    form.addEventListener("input", function (event) {
      if (event.target && event.target.classList) event.target.classList.remove("is-invalid");
      clearError();
    });

    form.addEventListener("submit", function (event) {
      clearError();

      var name = (nameField ? nameField.value : "").trim();
      var email = (emailField ? emailField.value : "").trim();
      var phone = (phoneField ? phoneField.value : "").trim();
      var message = (messageField ? messageField.value : "").trim();

      // honeypot and time trap: block silently, nothing is sent
      if (trapField && trapField.value.trim() !== "") {
        event.preventDefault();
        return;
      }
      if (Date.now() - startedAt < MIN_FILL_MS) {
        event.preventDefault();
        return;
      }

      if (name.length < 2 || name.length > NAME_MAX || !RULES.name.test(name)) {
        event.preventDefault();
        mark(nameField, true);
        showError(name.length < 2
          ? "Please enter your name."
          : "Please use letters, spaces, apostrophes and hyphens only in your name.");
        return;
      }
      if (email.length > EMAIL_MAX || email.split("@").length !== 2 || !RULES.email.test(email)) {
        event.preventDefault();
        mark(emailField, true);
        showError("Please enter a valid email address.");
        return;
      }
      if (phone && !RULES.phone.test(normalisePhone(phone))) {
        event.preventDefault();
        mark(phoneField, true);
        showError("Please enter a phone number with 7 to 15 digits and an optional leading +, or leave it empty.");
        return;
      }
      if (message && message.length < MIN_MESSAGE) {
        event.preventDefault();
        mark(messageField, true);
        showError("Please write a little more in your message, or leave it empty.");
        return;
      }
      if (message && message.length > MAX_MESSAGE) {
        event.preventDefault();
        mark(messageField, true);
        showError("That message is too long. Please keep it under " + MAX_MESSAGE + " characters.");
        return;
      }
      var issue = messageProblem(message);
      if (issue) {
        event.preventDefault();
        mark(messageField, true);
        showError(issue);
        return;
      }
      if (tooSoon()) {
        event.preventDefault();
        showError("You just sent a message. Please wait a minute before sending another.");
        return;
      }

      // everything checks out: let the browser do a normal form post
      if (phoneField) phoneField.value = normalisePhone(phone);
      if (messageField && !message) messageField.value = "No message provided";
      if (timeField) timeField.value = String(startedAt);
      try { window.localStorage.setItem(STORE_KEY, String(Date.now())); } catch (err) {}
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.classList.add("is-sending");
      }
    });
  }
})();
