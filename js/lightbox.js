(function () {
  "use strict";

  var gallery = document.getElementById("gallery");
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var btnClose = document.getElementById("lightbox-close");
  var btnPrev = document.getElementById("lightbox-prev");
  var btnNext = document.getElementById("lightbox-next");

  if (!gallery || !lightbox || !lightboxImg) return;

  var items = Array.prototype.slice.call(gallery.querySelectorAll("[data-gallery-src]"));
  var sources = items.map(function (item) {
    return item.getAttribute("data-gallery-src");
  });
  var current = 0;
  var lastFocus = null;
  var pointer = { x: 0, y: 0, moved: false };

  function open(index) {
    current = index;
    lastFocus = document.activeElement;
    lightboxImg.src = sources[current];
    lightboxImg.alt = items[current].querySelector("img")
      ? items[current].querySelector("img").alt
      : "Imagem ampliada";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    btnClose.focus();
  }

  function close() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(function () {
      if (!lightbox.classList.contains("is-open")) {
        lightboxImg.removeAttribute("src");
      }
    }, 350);
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function show(delta) {
    current = (current + delta + sources.length) % sources.length;
    lightboxImg.src = sources[current];
    lightboxImg.alt = items[current].querySelector("img")
      ? items[current].querySelector("img").alt
      : "Imagem ampliada";
  }

  items.forEach(function (item, index) {
    item.addEventListener(
      "pointerdown",
      function (e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.moved = false;
      },
      { passive: true }
    );

    item.addEventListener(
      "pointermove",
      function (e) {
        if (
          Math.abs(e.clientX - pointer.x) > 10 ||
          Math.abs(e.clientY - pointer.y) > 10
        ) {
          pointer.moved = true;
        }
      },
      { passive: true }
    );

    item.addEventListener("click", function (e) {
      if (pointer.moved) {
        e.preventDefault();
        return;
      }
      open(index);
    });
  });

  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", function () {
    show(-1);
  });
  btnNext.addEventListener("click", function () {
    show(1);
  });

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) close();
  });

  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(-1);
    if (e.key === "ArrowRight") show(1);
  });
})();
