(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Button ripple */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".btn");
    if (!btn) return;

    var rect = btn.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    var ripple = document.createElement("span");
    ripple.className = "btn__ripple";
    ripple.style.width = size + "px";
    ripple.style.height = size + "px";
    ripple.style.left = e.clientX - rect.left - size / 2 + "px";
    ripple.style.top = e.clientY - rect.top - size / 2 + "px";
    btn.appendChild(ripple);
    setTimeout(function () {
      ripple.remove();
    }, 600);
  });

  /* Hero parallax (lightweight, rAF throttled) */
  var heroImg = document.getElementById("hero-parallax");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (heroImg && !reducedMotion) {
    var rafId = null;

    function updateParallax() {
      var y = window.scrollY;
      if (y < window.innerHeight) {
        heroImg.style.transform = "scale(1.05) translate3d(0, " + y * 0.28 + "px, 0)";
      }
      rafId = null;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (rafId === null) {
          rafId = requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
  }

  /* Smooth anchor offset for fixed header */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var header = document.getElementById("header");
      var offset = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
  });
})();
