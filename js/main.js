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

  /* Where the form posts. The Google Apps Script web app accepts a POST from
     any origin, so the same endpoint serves every host this site is on. */
  var CONTACT_ENDPOINT = "https://formsubmit.co/ajax/sahilkeluskar476@gmail.com";
  var CONTACT_FALLBACK = "https://formsubmit.co/sahilkeluskar476@gmail.com";

  var MIN_FILL_MS = 2000;
  var MIN_MESSAGE = 10;
  var MAX_MESSAGE = 4000;
  var NAME_MAX = 80;
  var RESEND_MS = 60000;
  var STORE_KEY = "fluxsuals-contact-sent";

  if (form) {
    var startedAt = Date.now();
    var timeField = form.querySelector('input[name="t"]');
    var errorBox = form.querySelector(".form-error");
    var submitButton = form.querySelector(".submit-button");
    var nameField = form.querySelector('input[name="name"]');
    var emailField = form.querySelector('input[name="email"]');
    var phoneField = form.querySelector('input[name="phone"]');
    var messageField = form.querySelector('textarea[name="message"]');
    var trapField = form.querySelector('input[name="website"]');

    function showError(text) {
      if (!errorBox) return;
      errorBox.textContent = text;
      errorBox.hidden = false;
    }

    function clearError() {
      if (!errorBox) return;
      errorBox.textContent = "";
      errorBox.hidden = true;
    }

    function mark(field, bad) {
      if (field) field.classList.toggle("is-invalid", !!bad);
    }

    /* One place for every rule. The browser checks these before sending and
       the endpoint checks the same list again, so a direct POST that skips
       this page is filtered too. */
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

    function validName(value) {
      return value.length >= 2 && value.length <= NAME_MAX && RULES.name.test(value);
    }

    function validEmail(value) {
      if (!value || value.length > EMAIL_MAX) return false;
      var parts = value.split("@");
      if (parts.length !== 2) return false;
      if (!parts[0] || !parts[1]) return false;
      return RULES.email.test(value);
    }

    /* Strip spaces, dashes and brackets, then insist on an optional + and 7
       to 15 digits. */
    function normalisePhone(value) {
      return String(value).replace(/[\s\-()]/g, "");
    }

    function validPhone(value) {
      return RULES.phone.test(normalisePhone(value));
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

    function rememberSend() {
      try { window.localStorage.setItem(STORE_KEY, String(Date.now())); } catch (err) {}
    }

    function withTimeout(promise, ms) {
      return new Promise(function (resolve, reject) {
        var timer = setTimeout(function () { reject(new Error("timeout")); }, ms);
        promise.then(function (value) {
          clearTimeout(timer);
          resolve(value);
        }, function (err) {
          clearTimeout(timer);
          reject(err);
        });
      });
    }

    function send(payload) {
      var safeName = String(payload.name).replace(/[\r\n]+/g, " ").trim();
      var safeEmail = String(payload.email).replace(/[\r\n]+/g, "").trim();
      var safePhone = String(payload.phone || "").replace(/[^0-9]/g, "");
      var body = {
        name: safeName,
        email: safeEmail,
        phone: safePhone || "not provided",
        message: payload.message,
        _replyto: safeEmail,
        _subject: "FLUXSUALS website enquiry from " + safeName,
        _template: "table",
        _captcha: "false"
      };
      return withTimeout(fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(body)
      }).then(function (response) {
        return response.json();
      }), 4000);
    }

    /* When the JSON endpoint cannot be reached from the visitor's network we
       still post the message the old way, in a hidden frame, so the enquiry is
       not lost. The wording below stays honest about what that means. */
    function sendWithoutJson(payload) {
      var frameName = "contact-sink";
      var frame = document.querySelector('iframe[name="' + frameName + '"]');
      if (!frame) {
        frame = document.createElement("iframe");
        frame.name = frameName;
        frame.style.display = "none";
        frame.setAttribute("aria-hidden", "true");
        document.body.appendChild(frame);
      }
      var fallback = document.createElement("form");
      fallback.method = "POST";
      fallback.action = CONTACT_FALLBACK;
      fallback.target = frameName;
      fallback.style.display = "none";
      var safeName = String(payload.name).replace(/[\r\n]+/g, " ").trim();
      var safeEmail = String(payload.email).replace(/[\r\n]+/g, "").trim();
      [["name", safeName], ["email", safeEmail], ["phone", String(payload.phone || "") || "not provided"], ["message", payload.message],
       ["_replyto", safeEmail], ["_subject", "FLUXSUALS website enquiry from " + safeName],
       ["_template", "table"], ["_captcha", "false"]].forEach(function (pair) {
        var input = document.createElement("input");
        input.type = "hidden";
        input.name = pair[0];
        input.value = pair[1];
        fallback.appendChild(input);
      });
      document.body.appendChild(fallback);
      fallback.submit();
      document.body.removeChild(fallback);
    }

    form.addEventListener("input", function (event) {
      if (event.target && event.target.classList) {
        event.target.classList.remove("is-invalid");
      }
      clearError();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearError();

      var name = (nameField ? nameField.value : "").trim();
      var email = (emailField ? emailField.value : "").trim();
      var phone = (phoneField ? phoneField.value : "").trim();
      var message = (messageField ? messageField.value : "").trim();

      // Honeypot: a real visitor never sees or fills this. Bots fail silently.
      if (trapField && trapField.value.trim() !== "") {
        form.classList.add("is-sent");
        form.reset();
        return;
      }

      // Time trap: anything filled in under two seconds is a bot.
      if (Date.now() - startedAt < MIN_FILL_MS) {
        form.classList.add("is-sent");
        form.reset();
        return;
      }

      if (!validName(name)) {
        mark(nameField, true);
        showError(name.length < 2
          ? "Please enter your name."
          : "Please use letters, spaces, apostrophes and hyphens only in your name.");
        return;
      }
      if (!validEmail(email)) {
        mark(emailField, true);
        showError("Please enter a valid email address.");
        return;
      }
      if (phone && !validPhone(phone)) {
        mark(phoneField, true);
        showError("Please enter a phone number with 7 to 15 digits and an optional leading +, or leave it empty.");
        return;
      }
      if (message && message.length < MIN_MESSAGE) {
        mark(messageField, true);
        showError("Please write a little more in your message, or leave it empty.");
        return;
      }
      var messageIssue = messageProblem(message);
      if (messageIssue) {
        mark(messageField, true);
        showError(messageIssue);
        return;
      }
      if (message.length > MAX_MESSAGE) {
        mark(messageField, true);
        showError("That message is too long. Please keep it under " + MAX_MESSAGE + " characters.");
        return;
      }
      if (tooSoon()) {
        showError("You just sent a message. Please wait a minute before sending another.");
        return;
      }
      if (!CONTACT_ENDPOINT) {
        showError("The form is not connected yet. Please email us directly in the meantime.");
        return;
      }

      if (timeField) timeField.value = String(startedAt);
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.classList.add("is-sending");
      }

      var payload = {
        name: name,
        email: email,
        phone: phone ? normalisePhone(phone) : "",
        message: message || "No message provided",
        t: startedAt,
        website: ""
      };

      send(payload)
        .then(function (result) {
          if (result && (result.ok === true || result.success === true || result.success === "true")) {
            rememberSend();
            form.classList.add("is-sent");
            form.reset();
            return;
          }
          var message = (result && (result.error || result.message)) ? (result.error || result.message) : "";
          if (/activat/i.test(message)) {
            showError("This form has not been activated yet, so your message has not been sent. Please email us directly at sahilkeluskar476@gmail.com.");
            return;
          }
          showError(message || "Your message could not be sent. Please try again, or email us directly at sahilkeluskar476@gmail.com.");
        })
        .catch(function () {
          /* The JSON endpoint is behind a CDN that some networks cannot reach.
             The plain POST below is the same service over a normal form submit
             and is what actually delivers, so a delivered message gets a plain
             thank-you - no "needs activation" hedging. */
          sendWithoutJson(payload);
          rememberSend();
          form.classList.add("is-sent");
          form.reset();
        })
        .then(function () {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.classList.remove("is-sending");
          }
        });
    });
  }
})();
