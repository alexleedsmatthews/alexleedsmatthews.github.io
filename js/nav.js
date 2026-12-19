// Highlights the menu link for the section currently on screen.
// A section counts as "current" once its top has scrolled into the top third of the screen.
// To turn this off, delete the <script src="js/nav.js"> line in index.html.
(function () {
  document.documentElement.classList.add("js");

  var header = document.querySelector(".site-header");
  var links = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });

  function update() {
    var line = Math.max(header.getBoundingClientRect().bottom + 24, window.innerHeight * 0.33);
    var current = -1;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top <= line) current = i;
    });
    // At the very bottom of the page, the last section is current even if it's short
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = sections.length - 1;
    }
    links.forEach(function (a, i) {
      if (i === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
