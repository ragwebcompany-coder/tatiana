// Elite Physiotherapy by Tatiana Gkouwir — shared UI behaviour
(function () {
  // Current year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Sticky header shadow
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Photo lightbox — .zoom links open the large image in a <dialog>
  var zooms = document.querySelectorAll("a.zoom");
  if (zooms.length && typeof HTMLDialogElement !== "undefined") {
    var box = document.createElement("dialog");
    box.className = "lightbox";
    box.innerHTML = '<button class="lightbox-close" aria-label="Κλείσιμο">×</button><img alt="" />';
    document.body.appendChild(box);
    var boxImg = box.querySelector("img");
    box.addEventListener("click", function () { box.close(); });
    zooms.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var thumb = a.querySelector("img");
        boxImg.src = a.href;
        boxImg.alt = thumb ? thumb.alt : "";
        box.showModal();
      });
    });
  }

  // Calendly: load the widget script only when the booking section comes near
  var cal = document.querySelector(".calendly-inline-widget");
  if (cal) {
    var loadCal = function () {
      if (loadCal.done) return;
      loadCal.done = true;
      var sc = document.createElement("script");
      sc.src = "https://assets.calendly.com/assets/external/widget.js";
      sc.async = true;
      document.body.appendChild(sc);
    };
    if (location.hash === "#booking" || !("IntersectionObserver" in window)) {
      loadCal();
    } else {
      var calIo = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { loadCal(); calIo.disconnect(); }
      }, { rootMargin: "600px 0px" });
      calIo.observe(cal);
    }
  }

  // Contact form (Formspree, sent with fetch so the visitor stays on the page)
  var form = document.getElementById("form");
  if (form && window.fetch && window.FormData) {
    var status = form.querySelector(".cform-status");
    var btn = form.querySelector("button[type=submit]");
    var say = function (msg, cls) { status.textContent = msg; status.className = "cform-status " + cls; };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      form.querySelectorAll("[required]").forEach(function (el) {
        var ok = el.type === "checkbox" ? el.checked : el.value.trim() !== "";
        var target = el.type === "checkbox" ? el.closest(".cform-check") : el;
        target.classList.toggle("is-invalid", !ok);
        if (!ok && !bad) bad = el;
      });
      var email = form.elements.email;
      if (email && email.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
        email.classList.add("is-invalid");
        bad = bad || email;
      } else if (email) { email.classList.remove("is-invalid"); }
      if (bad) {
        say("Συμπληρώστε τα πεδία με αστερίσκο και αποδεχτείτε τη χρήση των στοιχείων.", "err");
        bad.focus();
        return;
      }
      btn.disabled = true;
      say("Αποστολή…", "");
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.reset();
          say("Ευχαριστούμε! Λάβαμε το μήνυμά σας και θα επικοινωνήσουμε μαζί σας σύντομα.", "ok");
        })
        .catch(function () {
          say("Κάτι πήγε στραβά. Δοκιμάστε ξανά ή καλέστε μας στο 210 962 9171.", "err");
        })
        .then(function () { btn.disabled = false; });
    });
    form.addEventListener("input", function (e) { e.target.classList.remove("is-invalid"); });
    form.addEventListener("change", function (e) {
      var c = e.target.closest(".cform-check");
      if (c) c.classList.remove("is-invalid");
    });
  }

  // Reveal on scroll
  var revealEls = document.querySelectorAll(".reveal");
  // Dev aid / safety: reveal everything at once
  if (location.hash === "#showall") {
    document.body.classList.add("showall");
    revealEls.forEach(function (el) { el.classList.add("in"); });
    return;
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el, i) {
      el.style.setProperty("--d", (i % 6) * 55 + "ms");
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
})();
