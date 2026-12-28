// Animates the work grid filters (All work / Graphics / Writing).
// Cards that stay glide to their new places, cards that drop out fade away,
// and cards that come back fade in.
// Without this script the filters still work, just without animation
// (see "Work grid" in css/style.css). To turn the animation off, delete the
// <script src="js/filter.js"> line in index.html.
(function () {
  var grid = document.querySelector(".work");
  if (!grid) return;
  document.documentElement.classList.add("js");

  var DURATION = 450;                        // milliseconds
  var EASE = "cubic-bezier(.2, .7, .2, 1)";  // fast start, gentle stop

  var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
  var links = Array.prototype.slice.call(document.querySelectorAll('a[href="#all"], a[href="#graphics"], a[href="#writing"], a[href="#reporting"]'));
  var types = { "#graphics": "graphic", "#writing": "writing", "#reporting":"reporting" };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var current = null;
  var runs = 0;

  function visible(card) { return card.getClientRects().length > 0; }
  function matches(card, type) { return !type || (" " + card.getAttribute("data-type") + " ").indexOf(" " + type + " ") !== -1; }

  // Shows the cards for a filter and highlights its button and menu link
  function setState(hash) {
    var type = types[hash] || "";
    current = type;
    if (type) document.body.setAttribute("data-show", type);
    else document.body.removeAttribute("data-show");
    var active = type ? hash : "#all";
    links.forEach(function (a) {
      if (a.getAttribute("href") === active) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  function unleave(card) {
    card.classList.remove("leaving");
    card.style.left = card.style.top = card.style.width = "";
  }

  function filter(hash, animate) {
    var type = types[hash] || "";
    if (type === current) return;
    if (!animate || reduce.matches || !grid.animate) {
      grid.querySelectorAll(".leaving").forEach(unleave);
      setState(hash);
      return;
    }

    // 1. Note where every card is on screen right now, mid-animation included
    var box = grid.getBoundingClientRect();
    var before = new Map();
    cards.forEach(function (c) { if (visible(c)) before.set(c, c.getBoundingClientRect()); });

    // 2. Stop any animation still running, then switch the filter
    grid.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    grid.querySelectorAll(".leaving").forEach(unleave);
    setState(hash);

    // 3. Cards dropping out stay put on top of the grid while they fade
    var leaving = cards.filter(function (c) { return before.has(c) && !matches(c, type); });
    leaving.forEach(function (c) {
      var r = before.get(c);
      c.classList.add("leaving");
      c.style.left = (r.left - box.left) + "px";
      c.style.top = (r.top - box.top) + "px";
      c.style.width = r.width + "px";
    });

    // 4. Move each remaining card from its old spot to its new one
    cards.forEach(function (c) {
      if (!matches(c, type)) return;
      var first = before.get(c);
      if (first) {
        var last = c.getBoundingClientRect();
        var dx = first.left - last.left, dy = first.top - last.top;
        if (dx || dy) {
          c.animate([{ transform: "translate(" + dx + "px, " + dy + "px)" }, { transform: "none" }],
            { duration: DURATION, easing: EASE });
        }
      } else {
        c.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }],
          { duration: DURATION, easing: EASE, delay: DURATION * 0.3, fill: "backwards" });
      }
    });

    var fades = leaving.map(function (c) {
      return c.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.94)" }],
        { duration: DURATION * 0.6, easing: "ease-out", fill: "forwards" });
    });
    // Once faded, take them out (unless another filter click has already)
    var run = ++runs;
    setTimeout(function () {
      if (run !== runs) return;
      fades.forEach(function (a) { a.cancel(); });
      leaving.forEach(unleave);
    }, DURATION * 0.6 + 50);

    // 5. Let the page below grow or shrink smoothly instead of jumping
    var endHeight = grid.getBoundingClientRect().height;
    if (Math.abs(endHeight - box.height) > 1) {
      grid.animate([{ height: box.height + "px" }, { height: endHeight + "px" }],
        { duration: DURATION, easing: EASE });
    }
  }

  // If the grid is off screen (e.g. Graphics clicked in the top menu), bring it into view
  function reveal() {
    var top = document.querySelector(".filters").getBoundingClientRect().top;
    var header = document.querySelector(".site-header").getBoundingClientRect().bottom;
    if (top < header || top > window.innerHeight * 0.6) {
      document.getElementById("work").scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" });
    }
  }

  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      var hash = a.getAttribute("href");
      if (hash !== location.hash) history.pushState(null, "", hash);
      filter(hash, true);
      reveal();
    });
  });

  // Back and forward buttons step through filters too
  window.addEventListener("popstate", function () { filter(location.hash, true); });

  setState(location.hash);
})();
