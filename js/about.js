/* ==========================================================================
   Paw Home - About Us Page Script
   ==========================================================================
   Renders the impact statistics row from the STATS array using map(), and
   animates each number counting up once the stats section scrolls into view.
   ========================================================================== */

(function () {
  // Impact statistics data array (edit or add entries here without changing HTML)
  var STATS = [
    { label: "Pets Rehomed", value: 185, suffix: "+" },
    { label: "Partner Shelters", value: 7, suffix: "" },
    { label: "Cities Covered", value: 3, suffix: "" },
    { label: "Active Volunteers", value: 42, suffix: "+" }
  ];

  var hasAnimated = false;

  /**
   * Renders the stat cards into #stats using Array.prototype.map().
   * Shows a fallback message if STATS is missing or empty.
   */
  function renderStats() {
    var container = document.getElementById("stats");
    if (!container) {
      return;
    }

    // Edge case: if STATS failed to load or is empty, show a clear fallback message
    if (!Array.isArray(STATS) || STATS.length === 0) {
      container.innerHTML =
        '<div class="col-12">' +
        '<p class="text-center text-light mb-0">' +
        "Impact statistics are currently unavailable. Please check back soon." +
        "</p>" +
        "</div>";
      return;
    }

    container.innerHTML = STATS.map(function (stat, index) {
      var suffix = stat.suffix ? stat.suffix : "";
      return (
        '<div class="col-6 col-md-3">' +
        '<div class="about-stat-card">' +
        '<div class="about-stat-number" data-target="' +
        stat.value +
        '" data-suffix="' +
        suffix +
        '" id="stat-num-' +
        index +
        '">0' +
        suffix +
        "</div>" +
        '<p class="about-stat-label">' +
        stat.label +
        "</p>" +
        "</div>" +
        "</div>"
      );
    }).join("");
  }

  /**
   * Animates all rendered stat numbers from 0 up to their target value.
   */
  function animateStats() {
    if (hasAnimated) {
      return;
    }
    hasAnimated = true;

    var numbers = document.querySelectorAll("#stats .about-stat-number");
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    numbers.forEach(function (el) {
      var target = Number(el.getAttribute("data-target")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";

      // Respect users who prefer reduced motion by jumping straight to final number
      if (prefersReducedMotion || target <= 0) {
        el.textContent = target + suffix;
        return;
      }

      var duration = 900;
      var startTime = null;

      function step(timestamp) {
        if (!startTime) {
          startTime = timestamp;
        }
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var current = Math.round(progress * target);
        el.textContent = current + suffix;

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = target + suffix;
        }
      }

      window.requestAnimationFrame(step);
    });
  }

  /**
   * Triggers count-up when #stats becomes visible in the viewport.
   */
  function setupScrollTrigger() {
    var container = document.getElementById("stats");
    if (!container || !Array.isArray(STATS) || STATS.length === 0) {
      return;
    }

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateStats();
              observer.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      observer.observe(container);
    } else {
      // Fallback for older browsers without IntersectionObserver
      animateStats();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderStats();
    setupScrollTrigger();
  });
})();
