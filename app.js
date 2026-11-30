(function (global) {
  "use strict";

  var PawHome = (global.PawHome = global.PawHome || {});

  var VALID_ROUTES = [
    "adopt",
    "applications",
    "quiz",
    "home",
    "browse",
    "fav",
    "care",
    "shelters",
    "events",
    "more",
    "login"
  ];

  function parseLocation() {
    var searchParams = new URLSearchParams(global.location.search || "");
    var rawHash = (global.location.hash || "").replace(/^#/, "");
    var hashParts = rawHash.split("?");
    var hashRoute = hashParts[0];
    var hashParams = new URLSearchParams(hashParts[1] || "");

    var route = hashRoute || searchParams.get("page") || "adopt";
    if (VALID_ROUTES.indexOf(route) === -1) {
      route = "adopt";
    }

    var pet = hashParams.get("pet") || searchParams.get("pet") || "";
    return {
      route: route,
      params: pet ? { pet: pet } : {}
    };
  }

  function buildHash(route, params) {
    var qs = new URLSearchParams(params || {}).toString();
    return "#" + route + (qs ? "?" + qs : "");
  }

  function renderCurrentRoute() {
    var parsed = parseLocation();
    var route = parsed.route;
    var params = parsed.params;

    PawHome.ui.renderHeader(route);

    if (route === "adopt") {
      PawHome.pages.adopt(params);
    } else if (route === "applications") {
      PawHome.pages.applications(params);
    } else if (route === "quiz") {
      PawHome.pages.quiz(params);
    } else {
      PawHome.ui.renderSecondaryPage(route);
    }

    global.scrollTo({ top: 0, behavior: "auto" });
  }

  function navigate(route, params) {
    if (VALID_ROUTES.indexOf(route) === -1) {
      route = "adopt";
    }
    var targetHash = buildHash(route, params);
    if (global.location.hash !== targetHash) {
      global.location.hash = targetHash;
    } else {
      renderCurrentRoute();
    }
  }

  function updateQuery(params) {
    var parsed = parseLocation();
    var merged = Object.assign({}, parsed.params, params || {});
    var targetHash = buildHash(parsed.route, merged);
    if (global.history && typeof global.history.replaceState === "function") {
      global.history.replaceState(null, "", targetHash);
    } else {
      global.location.hash = targetHash;
    }
  }

  PawHome.router = {
    navigate: navigate,
    updateQuery: updateQuery,
    renderCurrentRoute: renderCurrentRoute
  };

  document.addEventListener("DOMContentLoaded", function () {
    PawHome.ui.renderFooter();
    if (!global.location.hash) {
      var initial = parseLocation();
      if (global.history && typeof global.history.replaceState === "function") {
        global.history.replaceState(null, "", buildHash(initial.route, initial.params));
      }
    }
    renderCurrentRoute();
    global.addEventListener("hashchange", renderCurrentRoute);
  });
})(window);
