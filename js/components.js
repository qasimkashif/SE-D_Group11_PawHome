(function (global) {
  "use strict";

  var PawHome = (global.PawHome = global.PawHome || {});

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getBasePath() {
    var attr = document.body ? document.body.getAttribute("data-base-path") : "";
    if (attr === ".." || attr === ".") return attr;
    return global.location.pathname.indexOf("/pages/") !== -1 ? ".." : ".";
  }

  function getRouteUrl(route, params) {
    var base = getBasePath();
    var rootPrefix = base === ".." ? "../" : "";
    var pagesPrefix = base === ".." ? "" : "pages/";
    var query = new URLSearchParams(params || {});

    var target = "";
    switch (route) {
      case "adopt":
        target = pagesPrefix + "adoption-application.html";
        break;
      case "applications":
        target = pagesPrefix + "my-applications.html";
        break;
      case "quiz":
        target = pagesPrefix + "find-my-pet-quiz.html";
        break;
      case "home":
        target = rootPrefix + "index.html";
        break;
      case "browse":
      case "fav":
      case "care":
      case "shelters":
      case "events":
      case "more":
      case "login":
        target = rootPrefix + "index.html";
        query.set("view", route);
        break;
      default:
        target = rootPrefix + "index.html";
        break;
    }

    var qs = query.toString();
    return target + (qs ? "?" + qs : "");
  }

  var NAV_ITEMS = [
    { id: "home", label: "Home" },
    { id: "browse", label: "Browse" },
    { id: "adopt", label: "Adopt" },
    { id: "applications", label: "My Applications", hasBadge: true },
    { id: "quiz", label: "Find My Pet Quiz" },
    { id: "fav", label: "Fav" },
    { id: "care", label: "Care" },
    { id: "shelters", label: "Shelters" },
    { id: "events", label: "Events" },
    { id: "more", label: "More" },
    { id: "login", label: "Login", isLogin: true }
  ];

  function getLogoSvg() {
    return (
      '<svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
      '<path d="M5 19L20 6L35 19V34C35 35.1046 34.1046 36 33 36H7C5.89543 36 5 35.1046 5 34V19Z" fill="#FFF6EC" stroke="#2B2D42" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M3 20L20 5L37 20" stroke="#E8743B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<ellipse cx="20" cy="26.5" rx="4.6" ry="3.8" fill="#E8743B"/>' +
      '<circle cx="14.3" cy="21" r="2" fill="#2B2D42"/>' +
      '<circle cx="18" cy="18.6" r="2" fill="#2B2D42"/>' +
      '<circle cx="22.1" cy="18.6" r="2" fill="#2B2D42"/>' +
      '<circle cx="25.7" cy="21" r="2" fill="#2B2D42"/>' +
      "</svg>"
    );
  }

  function renderNavLinksHtml(activeRoute, activeAppCount) {
    return NAV_ITEMS.map(function (item) {
      var classes = ["nav-link"];
      if (item.id === activeRoute) classes.push("is-active");
      if (item.isLogin) classes.push("nav-login");
      var badge = item.hasBadge
        ? '<span class="nav-badge" aria-label="' + activeAppCount + ' active applications">' + activeAppCount + "</span>"
        : "";
      return (
        '<a href="' +
        escapeHtml(getRouteUrl(item.id)) +
        '" class="' +
        classes.join(" ") +
        '" data-nav-route="' +
        item.id +
        '"' +
        (item.id === activeRoute ? ' aria-current="page"' : "") +
        ">" +
        escapeHtml(item.label) +
        badge +
        "</a>"
      );
    }).join("");
  }

  function renderHeader(activeRoute) {
    var header = document.getElementById("site-header");
    var drawer = document.getElementById("mobile-drawer");
    var activeCount = PawHome.store.getActiveApplicationsCount();
    var linksHtml = renderNavLinksHtml(activeRoute, activeCount);
    var homeHref = escapeHtml(getRouteUrl("home"));

    header.innerHTML =
      '<div class="container header-inner">' +
      '<a href="' +
      homeHref +
      '" class="brand-logo" data-nav-route="home" aria-label="Paw Home">' +
      getLogoSvg() +
      '<span class="brand-wordmark">Paw <span>Home</span></span>' +
      "</a>" +
      '<nav class="desktop-nav" aria-label="Primary Navigation">' +
      linksHtml +
      "</nav>" +
      '<button type="button" id="open-mobile-menu" class="hamburger-btn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">' +
      '<line x1="3" y1="6" x2="21" y2="6"></line>' +
      '<line x1="3" y1="12" x2="21" y2="12"></line>' +
      '<line x1="3" y1="18" x2="21" y2="18"></line>' +
      "</svg>" +
      "</button>" +
      "</div>";

    drawer.innerHTML =
      '<div class="drawer-header">' +
      '<a href="' +
      homeHref +
      '" class="brand-logo" data-nav-route="home">' +
      getLogoSvg() +
      '<span class="brand-wordmark">Paw <span>Home</span></span>' +
      "</a>" +
      '<button type="button" id="close-mobile-menu" class="drawer-close-btn" aria-label="Close navigation menu">&times;</button>' +
      "</div>" +
      '<nav class="drawer-nav" aria-label="Mobile Navigation Links">' +
      linksHtml +
      "</nav>";

    bindHeaderEvents();
  }

  function setDrawerOpen(isOpen) {
    var drawer = document.getElementById("mobile-drawer");
    var backdrop = document.getElementById("mobile-drawer-backdrop");
    var trigger = document.getElementById("open-mobile-menu");

    if (isOpen) {
      drawer.hidden = false;
      backdrop.hidden = false;
      drawer.setAttribute("aria-hidden", "false");
      if (trigger) trigger.setAttribute("aria-expanded", "true");
      var firstLink = drawer.querySelector("a, button");
      if (firstLink) firstLink.focus();
    } else {
      drawer.hidden = true;
      backdrop.hidden = true;
      drawer.setAttribute("aria-hidden", "true");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    }
  }

  function bindHeaderEvents() {
    var openBtn = document.getElementById("open-mobile-menu");
    var closeBtn = document.getElementById("close-mobile-menu");
    var backdrop = document.getElementById("mobile-drawer-backdrop");

    if (openBtn) {
      openBtn.addEventListener("click", function () {
        setDrawerOpen(true);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    }
    if (backdrop) {
      backdrop.onclick = function () {
        setDrawerOpen(false);
      };
    }

    document.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });
  }

  function renderFooter() {
    var footer = document.getElementById("site-footer");
    footer.innerHTML =
      '<div class="container">' +
      '<div class="footer-grid">' +
      "<div>" +
      '<div style="display:flex;align-items:center;gap:0.55rem;margin-bottom:0.75rem;">' +
      getLogoSvg() +
      '<span style="font-weight:800;font-size:1.2rem;color:#fff;">Paw <span style="color:#E8743B;">Home</span></span>' +
      "</div>" +
      '<p style="margin:0 0 1rem;color:rgba(255,255,255,0.78);font-size:0.92rem;max-width:32ch;">Connecting rescued dogs and cats in Islamabad and Rawalpindi with caring forever homes.</p>' +
      '<ul class="footer-links">' +
      '<li><a class="footer-link-btn" href="' + escapeHtml(getRouteUrl("adopt")) + '">Adoption Application</a></li>' +
      '<li><a class="footer-link-btn" href="' + escapeHtml(getRouteUrl("applications")) + '">My Applications</a></li>' +
      '<li><a class="footer-link-btn" href="' + escapeHtml(getRouteUrl("quiz")) + '">Find My Pet Quiz</a></li>' +
      '<li><a class="footer-link-btn" href="' + escapeHtml(getRouteUrl("browse")) + '">Browse Available Pets</a></li>' +
      "</ul>" +
      "</div>" +
      "<div>" +
      '<h3 class="footer-heading">Contact Islamabad Hub</h3>' +
      '<ul class="footer-contact-list">' +
      "<li>House 14, Street 7, Sector F-7/2, Islamabad, Pakistan</li>" +
      "<li>Phone: +92 51 2654321 / 0300-5551234</li>" +
      "<li>Email: hello@pawhome.pk</li>" +
      "<li>Visiting Hours: Tue &ndash; Sun, 10:00 AM &ndash; 6:00 PM</li>" +
      "</ul>" +
      "</div>" +
      "<div>" +
      '<h3 class="footer-heading">Community &amp; Social</h3>' +
      '<p style="margin:0;color:rgba(255,255,255,0.78);font-size:0.92rem;">Follow twin-city rescue updates, weekend adoption camps at F-9 Park, and vaccination drives.</p>' +
      '<div class="social-row">' +
      '<a href="' + escapeHtml(getRouteUrl("events")) + '" class="social-icon-link" aria-label="Paw Home Instagram">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>' +
      "</a>" +
      '<a href="' + escapeHtml(getRouteUrl("events")) + '" class="social-icon-link" aria-label="Paw Home Facebook">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>' +
      "</a>" +
      '<a href="' + escapeHtml(getRouteUrl("shelters")) + '" class="social-icon-link" aria-label="Paw Home X">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg>' +
      "</a>" +
      '<a href="' + escapeHtml(getRouteUrl("shelters")) + '" class="social-icon-link" aria-label="Paw Home WhatsApp">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
      "</a>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="footer-bottom">' +
      "<span>&copy; 2026 Paw Home Pakistan. All rights reserved.</span>" +
      "<span>Islamabad &bull; Rawalpindi Pet Adoption Portal</span>" +
      "</div>" +
      "</div>";
  }

  function renderHussainPagesStrip(activeRoute) {
    var tabs = [
      { id: "adopt", label: "1. Adoption Application" },
      { id: "applications", label: "2. My Applications" },
      { id: "quiz", label: "3. Find My Pet Quiz" }
    ];

    return (
      '<div class="hussain-pages-strip" role="region" aria-label="Assigned Core Pages">' +
      '<span class="strip-label">Paw Home Adoption Flows:</span>' +
      '<div class="strip-tabs">' +
      tabs
        .map(function (t) {
          return (
            '<a class="strip-tab' +
            (t.id === activeRoute ? " is-active" : "") +
            '" href="' +
            escapeHtml(getRouteUrl(t.id)) +
            '">' +
            escapeHtml(t.label) +
            "</a>"
          );
        })
        .join("") +
      "</div>" +
      "</div>"
    );
  }

  function bindStripEvents() {
    // Strip tabs are real relative <a> links that resolve cleanly across / and /pages/
  }

  function showModal(options) {
    var root = document.getElementById("modal-root");
    var prevFocus = document.activeElement;

    root.innerHTML =
      '<div class="modal-backdrop" id="active-modal-backdrop">' +
      '<div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title-text" aria-describedby="modal-desc-text">' +
      '<h2 id="modal-title-text" class="modal-title">' +
      escapeHtml(options.title) +
      "</h2>" +
      '<p id="modal-desc-text" class="modal-body">' +
      escapeHtml(options.message) +
      "</p>" +
      '<div class="modal-actions">' +
      '<button type="button" id="modal-cancel-btn" class="btn btn-secondary">' +
      escapeHtml(options.cancelLabel || "No") +
      "</button>" +
      '<button type="button" id="modal-confirm-btn" class="btn ' +
      (options.confirmClass || "btn-danger") +
      '">' +
      escapeHtml(options.confirmLabel || "Confirm") +
      "</button>" +
      "</div>" +
      "</div>" +
      "</div>";

    var cancelBtn = document.getElementById("modal-cancel-btn");
    var confirmBtn = document.getElementById("modal-confirm-btn");
    var backdrop = document.getElementById("active-modal-backdrop");

    function close() {
      root.innerHTML = "";
      document.removeEventListener("keydown", onKeyDown);
      if (prevFocus && typeof prevFocus.focus === "function") {
        prevFocus.focus();
      }
    }

    function onKeyDown(e) {
      if (e.key === "Escape") {
        close();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    cancelBtn.addEventListener("click", close);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) close();
    });
    confirmBtn.addEventListener("click", function () {
      close();
      if (typeof options.onConfirm === "function") {
        options.onConfirm();
      }
    });

    cancelBtn.focus();
  }

  function showToast(message) {
    var root = document.getElementById("toast-root");
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    root.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3200);
  }

  function renderSecondaryPage(route) {
    var main = document.getElementById("main-content");
    var favorites = PawHome.store.getFavorites();

    if (route === "home" || route === "browse" || route === "fav") {
      var pets =
        route === "fav"
          ? PawHome.data.PETS.filter(function (p) {
              return favorites.indexOf(p.id) >= 0;
            })
          : PawHome.data.PETS;

      var title =
        route === "fav"
          ? "Saved Favourite Pets"
          : route === "home"
            ? "Welcome to Paw Home Islamabad"
            : "Browse Rescued Pets";
      var subtitle =
        route === "fav"
          ? "Pets you bookmarked while browsing our Islamabad and Rawalpindi shelters."
          : "Every pet is health-checked, vaccinated, and ready to meet loving families in the twin cities.";

      var homeHeroCta =
        route === "home"
          ? '<div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1.1rem;">' +
            '<a class="btn btn-primary" href="' + escapeHtml(getRouteUrl("adopt", { pet: "bruno" })) + '">Apply to Adopt</a>' +
            '<a class="btn btn-teal" href="' + escapeHtml(getRouteUrl("quiz")) + '">Find My Pet Quiz</a>' +
            '<a class="btn btn-secondary" href="' + escapeHtml(getRouteUrl("applications")) + '">My Applications</a>' +
            "</div>"
          : "";

      main.innerHTML =
        '<div class="container">' +
        renderHussainPagesStrip(route) +
        '<div class="page-hero">' +
        '<span class="page-eyebrow">Islamabad &amp; Rawalpindi</span>' +
        '<h1 class="page-title">' +
        escapeHtml(title) +
        "</h1>" +
        '<p class="page-subtitle">' +
        escapeHtml(subtitle) +
        "</p>" +
        homeHeroCta +
        "</div>" +
        (pets.length === 0
          ? '<div class="card card-body"><p style="margin:0 0 1rem;">No favourite pets saved yet. Browse available companions to bookmark your favourites.</p><a class="btn btn-primary" href="' +
            escapeHtml(getRouteUrl("browse")) +
            '">Browse Pets</a></div>'
          : '<div class="pets-grid">' +
            pets
              .map(function (pet) {
                var isFav = favorites.indexOf(pet.id) >= 0;
                return (
                  '<article class="card browse-pet-card">' +
                  '<div class="pet-portrait-wrap" style="margin:0;border:none;border-bottom:1px solid var(--color-border);border-radius:0;">' +
                  pet.svg +
                  "</div>" +
                  '<div class="browse-pet-body">' +
                  '<div class="pet-summary-header" style="margin-bottom:0.2rem;">' +
                  '<div><h2 class="pet-name" style="font-size:1.15rem;">' +
                  escapeHtml(pet.name) +
                  '</h2><p class="pet-breed">' +
                  escapeHtml(pet.breed) +
                  " &bull; " +
                  escapeHtml(pet.age) +
                  "</p></div>" +
                  '<span class="pet-fee-pill">' +
                  escapeHtml(pet.fee) +
                  "</span>" +
                  "</div>" +
                  '<p style="margin:0;font-size:0.88rem;color:var(--color-navy-muted);">' +
                  escapeHtml(pet.location) +
                  "</p>" +
                  '<p style="margin:0;font-size:0.88rem;">' +
                  escapeHtml(pet.bio) +
                  "</p>" +
                  '<div class="browse-pet-actions">' +
                  '<a class="btn btn-primary btn-sm" href="' +
                  escapeHtml(getRouteUrl("adopt", { pet: pet.id })) +
                  '">Apply to Adopt</a>' +
                  '<button type="button" class="fav-icon-btn' +
                  (isFav ? " is-fav" : "") +
                  '" data-toggle-fav="' +
                  pet.id +
                  '" aria-label="' +
                  (isFav ? "Remove " : "Save ") +
                  escapeHtml(pet.name) +
                  ' to favourites">' +
                  (isFav ? "&hearts;" : "&#9825;") +
                  "</button>" +
                  "</div>" +
                  "</div>" +
                  "</article>"
                );
              })
              .join("") +
            "</div>") +
        "</div>";

      main.querySelectorAll("[data-toggle-fav]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          PawHome.store.toggleFavorite(btn.getAttribute("data-toggle-fav"));
          renderSecondaryPage(route);
        });
      });
      return;
    }

    if (route === "care" || route === "shelters" || route === "events" || route === "more") {
      var cardsHtml = "";
      var heading = "Pet Care Guides";
      var desc = "Practical guidance for pet parents across Islamabad and Rawalpindi.";

      if (route === "care") {
        cardsHtml = PawHome.data.CARE_GUIDES.map(function (g) {
          return (
            '<div class="card card-body"><h2 style="margin:0 0 0.5rem;font-size:1.1rem;">' +
            escapeHtml(g.title) +
            '</h2><p style="margin:0;color:var(--color-navy-muted);font-size:0.94rem;">' +
            escapeHtml(g.summary) +
            "</p></div>"
          );
        }).join("");
      } else if (route === "shelters") {
        heading = "Partner Shelters & Foster Hubs";
        desc = "Visit our verified rescue centers in Islamabad and Rawalpindi by appointment or during weekend hours.";
        cardsHtml = PawHome.data.SHELTERS.map(function (s) {
          return (
            '<div class="card card-body"><span class="page-eyebrow" style="margin-bottom:0.4rem;">' +
            escapeHtml(s.city) +
            '</span><h2 style="margin:0 0 0.45rem;font-size:1.1rem;">' +
            escapeHtml(s.name) +
            '</h2><p style="margin:0 0 0.35rem;font-size:0.92rem;">' +
            escapeHtml(s.address) +
            '</p><p style="margin:0 0 0.35rem;color:var(--color-navy-muted);font-size:0.88rem;">' +
            escapeHtml(s.hours) +
            '</p><p style="margin:0;font-weight:700;font-size:0.9rem;">Tel: ' +
            escapeHtml(s.phone) +
            "</p></div>"
          );
        }).join("");
      } else if (route === "events") {
        heading = "Upcoming Adoption & Wellness Events";
        desc = "Meet adoptable pets in person and connect with Islamabad veterinary volunteers.";
        cardsHtml = PawHome.data.EVENTS.map(function (ev) {
          return (
            '<div class="card card-body"><h2 style="margin:0 0 0.45rem;font-size:1.1rem;">' +
            escapeHtml(ev.title) +
            '</h2><p style="margin:0 0 0.35rem;color:var(--color-primary);font-weight:700;font-size:0.9rem;">' +
            escapeHtml(ev.date) +
            '</p><p style="margin:0;color:var(--color-navy-muted);font-size:0.92rem;">' +
            escapeHtml(ev.location) +
            "</p></div>"
          );
        }).join("");
      } else {
        heading = "More Resources & Volunteer Support";
        desc = "Learn about our home-visit verification process, adoption fees, and foster volunteering.";
        cardsHtml =
          '<div class="card card-body"><h2 style="margin:0 0 0.45rem;font-size:1.1rem;">What Does the Adoption Fee Cover?</h2><p style="margin:0;color:var(--color-navy-muted);font-size:0.92rem;">Fees between Rs. 1,500 and Rs. 4,000 directly fund initial vaccinations, deworming, and rescue care.</p></div>' +
          '<div class="card card-body"><h2 style="margin:0 0 0.45rem;font-size:1.1rem;">4-Stage Application Process</h2><p style="margin:0;color:var(--color-navy-muted);font-size:0.92rem;">Every application moves transparently from Submitted &rarr; Review &rarr; Visit &rarr; Decision.</p></div>' +
          '<div class="card card-body"><h2 style="margin:0 0 0.45rem;font-size:1.1rem;">Need Help Choosing?</h2><p style="margin:0 0 0.85rem;color:var(--color-navy-muted);font-size:0.92rem;">Take our 6-question Find My Pet Quiz for an instant match score.</p><a class="btn btn-primary btn-sm" href="' +
          escapeHtml(getRouteUrl("quiz")) +
          '">Take the Quiz</a></div>';
      }

      main.innerHTML =
        '<div class="container">' +
        renderHussainPagesStrip(route) +
        '<div class="page-hero">' +
        '<span class="page-eyebrow">Paw Home Community</span>' +
        '<h1 class="page-title">' +
        escapeHtml(heading) +
        "</h1>" +
        '<p class="page-subtitle">' +
        escapeHtml(desc) +
        "</p>" +
        "</div>" +
        '<div class="info-cards-grid">' +
        cardsHtml +
        "</div>" +
        "</div>";
      return;
    }

    main.innerHTML =
      '<div class="container">' +
      renderHussainPagesStrip(route) +
      '<div class="quiz-shell" style="max-width:480px;">' +
      '<div class="card card-body">' +
      '<span class="page-eyebrow">Adopter Portal</span>' +
      '<h1 class="page-title" style="font-size:1.65rem;">Adopter Sign In</h1>' +
      '<p class="page-subtitle" style="margin-bottom:1.25rem;">Access your saved Islamabad adoption applications and home-visit schedule.</p>' +
      '<form id="login-demo-form" class="form-grid">' +
      '<div class="form-field"><label class="form-label" for="login-email">Email</label><input id="login-email" class="form-input" type="email" value="ali.raza@example.pk" required /></div>' +
      '<div class="form-field"><label class="form-label" for="login-phone">Registered Phone</label><input id="login-phone" class="form-input" type="tel" value="0300-1234567" required /></div>' +
      '<button type="submit" class="btn btn-primary">Continue as Ali Raza</button>' +
      "</form>" +
      "</div>" +
      "</div>" +
      "</div>";

    document.getElementById("login-demo-form").addEventListener("submit", function (e) {
      e.preventDefault();
      showToast("Signed in as Ali Raza (Islamabad)");
      PawHome.router.navigate("applications");
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var drawer = document.getElementById("mobile-drawer");
      if (drawer && !drawer.hidden) {
        setDrawerOpen(false);
      }
    }
  });

  PawHome.ui = {
    escapeHtml: escapeHtml,
    getRouteUrl: getRouteUrl,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    renderHussainPagesStrip: renderHussainPagesStrip,
    bindStripEvents: bindStripEvents,
    showModal: showModal,
    showToast: showToast,
    renderSecondaryPage: renderSecondaryPage
  };
})(window);
