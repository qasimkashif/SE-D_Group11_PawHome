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

    var bodyPage = document.body ? document.body.getAttribute("data-page") : "";
    var route = hashRoute || searchParams.get("view") || searchParams.get("page") || bodyPage || "home";
    if (VALID_ROUTES.indexOf(route) === -1) {
      route = bodyPage || "home";
    }

    var pet = hashParams.get("pet") || searchParams.get("pet") || "";
    return {
      route: route,
      params: pet ? { pet: pet } : {}
    };
  }

  function renderCurrentRoute() {
    var parsed = parseLocation();
    var route = parsed.route;
    var params = parsed.params;
    var bodyPage = document.body ? document.body.getAttribute("data-page") : "";

    if (route === "adopt" && (!PawHome.pages || typeof PawHome.pages.adopt !== "function")) {
      if (bodyPage !== "adopt") {
        navigate("adopt", params);
        return;
      }
    }
    if (route === "applications" && (!PawHome.pages || typeof PawHome.pages.applications !== "function")) {
      if (bodyPage !== "applications") {
        navigate("applications", params);
        return;
      }
    }
    if (route === "quiz" && (!PawHome.pages || typeof PawHome.pages.quiz !== "function")) {
      if (bodyPage !== "quiz") {
        navigate("quiz", params);
        return;
      }
    }

    PawHome.ui.renderHeader(route);

    if (route === "adopt" && PawHome.pages && typeof PawHome.pages.adopt === "function") {
      PawHome.pages.adopt(params);
    } else if (route === "applications" && PawHome.pages && typeof PawHome.pages.applications === "function") {
      PawHome.pages.applications(params);
    } else if (route === "quiz" && PawHome.pages && typeof PawHome.pages.quiz === "function") {
      PawHome.pages.quiz(params);
    } else {
      PawHome.ui.renderSecondaryPage(route);
    }

    global.scrollTo({ top: 0, behavior: "auto" });
  }

  function navigate(route, params) {
    if (VALID_ROUTES.indexOf(route) === -1) {
      route = "home";
    }
    var targetUrl = PawHome.ui.getRouteUrl(route, params);
    global.location.href = targetUrl;
  }

  function updateQuery(params) {
    var url = new URL(global.location.href);
    Object.keys(params || {}).forEach(function (key) {
      if (params[key] == null || params[key] === "") {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, params[key]);
      }
    });
    if (global.history && typeof global.history.replaceState === "function") {
      global.history.replaceState(null, "", url.toString());
    }
  }

  PawHome.router = {
    navigate: navigate,
    updateQuery: updateQuery,
    renderCurrentRoute: renderCurrentRoute
  };

  document.addEventListener("DOMContentLoaded", function () {
    PawHome.ui.renderFooter();
    renderCurrentRoute();
    global.addEventListener("hashchange", renderCurrentRoute);
  });
})(window);
