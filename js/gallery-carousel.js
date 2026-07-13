(function () {
  "use strict";

  var track = document.getElementById("gallery");
  var btnPrev = document.getElementById("gallery-prev");
  var btnNext = document.getElementById("gallery-next");
  var dotsWrap = document.getElementById("gallery-dots");
  var currentEl = document.getElementById("gallery-current");
  var totalEl = document.getElementById("gallery-total");
  var controls = document.querySelector(".gallery__controls");

  if (!track || !btnPrev || !btnNext || !dotsWrap) return;

  var items = Array.prototype.slice.call(track.querySelectorAll(".gallery__item"));
  var total = items.length;
  var index = 0;
  var mq = window.matchMedia("(max-width: 860px)");
  var scrollTimer = null;
  var autoTimer = null;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MAX_DOTS = 8;

  if (totalEl) totalEl.textContent = String(total);

  function isCarousel() {
    return mq.matches;
  }

  function buildDots() {
    dotsWrap.innerHTML = "";
    if (!isCarousel()) return;

    var count = Math.min(total, MAX_DOTS);
    for (var i = 0; i < count; i++) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "gallery__dot";
      dot.setAttribute("aria-label", "Ir para grupo de fotos " + (i + 1));
      (function (dotIndex) {
        dot.addEventListener("click", function () {
          var mapped = Math.round((dotIndex / Math.max(count - 1, 1)) * (total - 1));
          goTo(mapped);
          restartAutoplay();
        });
      })(i);
      dotsWrap.appendChild(dot);
    }
    updateUI();
  }

  function goTo(i) {
    index = ((i % total) + total) % total;
    var item = items[index];
    if (!item) return;

    var left =
      item.offsetLeft - (track.clientWidth - item.clientWidth) / 2;

    track.scrollTo({
      left: Math.max(0, left),
      behavior: reducedMotion ? "auto" : "smooth",
    });
    updateUI();
  }

  function getClosestIndex() {
    var center = track.scrollLeft + track.clientWidth / 2;
    var closest = 0;
    var minDist = Infinity;

    items.forEach(function (item, i) {
      var itemCenter = item.offsetLeft + item.clientWidth / 2;
      var dist = Math.abs(itemCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    });

    return closest;
  }

  function updateUI() {
    if (currentEl) currentEl.textContent = String(index + 1);

    var dots = dotsWrap.querySelectorAll(".gallery__dot");
    if (dots.length) {
      var active =
        total <= 1
          ? 0
          : Math.round((index / (total - 1)) * (dots.length - 1));
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === active);
      });
    }
  }

  function onScroll() {
    if (!isCarousel()) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      index = getClosestIndex();
      updateUI();
    }, 60);
  }

  function next() {
    goTo(index + 1);
  }

  function prev() {
    goTo(index - 1);
  }

  function stopAutoplay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function startAutoplay() {
    stopAutoplay();
    if (!isCarousel() || reducedMotion || total < 2) return;
    autoTimer = setInterval(function () {
      if (document.hidden) return;
      next();
    }, 4200);
  }

  function restartAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  function syncMode() {
    if (controls) {
      controls.setAttribute("aria-hidden", isCarousel() ? "false" : "true");
    }
    buildDots();
    if (isCarousel()) {
      index = getClosestIndex();
      updateUI();
      startAutoplay();
    } else {
      stopAutoplay();
      track.scrollLeft = 0;
    }
  }

  btnNext.addEventListener("click", function () {
    next();
    restartAutoplay();
  });

  btnPrev.addEventListener("click", function () {
    prev();
    restartAutoplay();
  });

  track.addEventListener("scroll", onScroll, { passive: true });

  track.addEventListener(
    "touchstart",
    function () {
      stopAutoplay();
    },
    { passive: true }
  );

  track.addEventListener(
    "touchend",
    function () {
      restartAutoplay();
    },
    { passive: true }
  );

  track.addEventListener("keydown", function (e) {
    if (!isCarousel()) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
      restartAutoplay();
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
      restartAutoplay();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });

  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", syncMode);
  } else if (typeof mq.addListener === "function") {
    mq.addListener(syncMode);
  }

  syncMode();
})();
