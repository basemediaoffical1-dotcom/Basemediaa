/* BaseMediaa shared script: page transitions, reveal animations, video posters, glow pausing, mobile menu (standalone pages) */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  doc.classList.add("bm-js");

  /* page transitions: none (links navigate directly, no overlay) */

  function markMobileCurrent() {
    var cur = document.querySelector(".nav-link[aria-current]");
    if (!cur) return;
    document.querySelectorAll(".mobile-menu-link").forEach(function (a) {
      if (a.getAttribute("href") === cur.getAttribute("href")) a.setAttribute("aria-current", "page");
    });
  }
  function ready() {
    markMobileCurrent();
    /* fade-in sections on the older pages */
    if (doc.hasAttribute("data-bm-auto")) {
      document.querySelectorAll("main > section:not(.hero) > .container > *").forEach(function (el) {
        if (!el.hasAttribute("data-bm") && !el.querySelector("[data-bm]")) el.setAttribute("data-bm", "");
      });
    }
    var items = document.querySelectorAll("[data-bm]");
    /* once an element has faded in, drop the reveal rules so its own hover/transition styles work normally */
    function done(el) {
      el.classList.add("bm-in");
      setTimeout(function () { el.removeAttribute("data-bm"); el.style.removeProperty("--bm-d"); }, 1500);
    }
    if (!("IntersectionObserver" in window)) {
      items.forEach(done);
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { done(en.target); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
      items.forEach(function (el) { io.observe(el); });
    }

    /* pause the hero glow while the hero is off screen */
    var hero = document.querySelector(".hero");
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        hero.classList.toggle("bm-glow-paused", !entries[0].isIntersecting);
      }).observe(hero);
    }

    /* click a poster to load the YouTube video in its frame */
    document.querySelectorAll(".video-poster").forEach(function (button) {
      button.addEventListener("click", function () {
        var embed = button.getAttribute("data-embed");
        if (!embed) return;
        var iframe = document.createElement("iframe");
        iframe.className = "video-frame";
        iframe.src = embed;
        iframe.title = "YouTube video";
        iframe.loading = "lazy";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        var frame = button.closest(".bm-frame");
        if (frame) frame.classList.add("is-playing");
        button.replaceWith(iframe);
      }, { once: true });
    });

    /* mobile menu on standalone pages (older pages bring their own handler) */
    if (doc.hasAttribute("data-bm-standalone")) {
      var nav = document.querySelector(".minimal-nav");
      var toggle = nav && nav.querySelector(".mobile-fab-toggle");
      if (toggle) {
        toggle.addEventListener("click", function () {
          var open = nav.classList.toggle("menu-open");
          document.body.classList.toggle("menu-locked", open);
          toggle.setAttribute("aria-expanded", String(open));
        });
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
