(function (global) {
  "use strict";

  var PawHome = (global.PawHome = global.PawHome || {});

  var STAGES = ["Submitted", "Review", "Visit", "Decision"];

  function getActiveStageIndex(status) {
    if (status === "Submitted") return 0;
    if (status === "Under Review") return 1;
    if (status === "Visit Scheduled") return 2;
    if (status === "Approved" || status === "Decision") return 3;
    return -1;
  }

  function renderMilestoneTracker(status) {
    var activeIndex = getActiveStageIndex(status);
    var isCancelled = status === "Cancelled";

    return (
      '<div class="milestone-tracker" aria-label="Application progress">' +
      STAGES.map(function (stage, index) {
        var cls = "milestone-step";
        var dotText = String(index + 1);

        if (isCancelled) {
          if (index === 0) {
            cls += " is-cancelled-step";
            dotText = "!";
          }
        } else if (index < activeIndex) {
          cls += " is-done";
          dotText = "&#10003;";
        } else if (index === activeIndex) {
          cls += " is-active";
        }

        return (
          '<div class="' +
          cls +
          '">' +
          '<span class="milestone-dot">' +
          dotText +
          "</span>" +
          '<span class="milestone-label">' +
          stage +
          "</span>" +
          "</div>"
        );
      }).join("") +
      "</div>"
    );
  }

  function getStatusBadgeClass(status) {
    if (status === "Cancelled") return "status-badge status-cancelled";
    if (status === "Under Review") return "status-badge status-review";
    return "status-badge status-submitted";
  }

  function renderApplicationsPage() {
    var main = document.getElementById("main-content");
    var esc = PawHome.ui.escapeHtml;

    function paint() {
      var apps = PawHome.store.getApplications();
      var activeCount = apps.filter(function (a) {
        return a.status !== "Cancelled";
      }).length;
      var cancelledCount = apps.length - activeCount;

      main.innerHTML =
        '<div class="container">' +
        PawHome.ui.renderHussainPagesStrip("applications") +
        '<div class="page-hero">' +
        '<span class="page-eyebrow">Application Tracker</span>' +
        '<h1 class="page-title" id="my-applications-heading">My Applications (' +
        activeCount +
        ")</h1>" +
        '<p class="page-subtitle">Track each adoption request from initial submission through shelter review, home visit, and final decision.</p>' +
        "</div>" +
        '<div class="applications-toolbar">' +
        '<div class="applications-summary-pills">' +
        '<span class="summary-chip">Active: ' +
        activeCount +
        "</span>" +
        (cancelledCount > 0
          ? '<span class="summary-chip" style="color:var(--color-red);border-color:rgba(217,4,41,0.3);">Cancelled: ' +
            cancelledCount +
            "</span>"
          : "") +
        "</div>" +
        '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;">' +
        '<button type="button" id="new-app-from-list-btn" class="btn btn-primary btn-sm">+ New Application</button>' +
        '<button type="button" id="reset-demo-apps-btn" class="btn btn-secondary btn-sm">Reset Demo Data</button>' +
        "</div>" +
        "</div>" +
        '<div class="applications-list">' +
        apps
          .map(function (app) {
            var pet = PawHome.data.getPetById(app.petId);
            var isCancelled = app.status === "Cancelled";
            return (
              '<article class="card application-card' +
              (isCancelled ? " is-cancelled" : "") +
              '" data-app-id="' +
              esc(app.id) +
              '">' +
              '<div class="application-top">' +
              '<div class="application-pet-info">' +
              '<div class="application-thumb">' +
              pet.svg +
              "</div>" +
              "<div>" +
              '<span class="app-ref-code">' +
              esc(app.id) +
              "</span>" +
              '<h2 class="app-pet-title">' +
              esc(app.petName) +
              ' <span style="font-weight:600;color:var(--color-navy-muted);font-size:0.95rem;">(' +
              esc(app.petBreed) +
              ")</span></h2>" +
              '<p class="app-subline">Submitted: ' +
              esc(app.submittedDate) +
              " &bull; Fee: " +
              esc(app.petFee || pet.fee) +
              "</p>" +
              "</div>" +
              "</div>" +
              '<div class="application-right">' +
              '<span class="' +
              getStatusBadgeClass(app.status) +
              '">' +
              esc(app.status) +
              "</span>" +
              (!isCancelled
                ? '<button type="button" class="btn btn-outline-danger btn-sm" data-cancel-app="' +
                  esc(app.id) +
                  '">Cancel</button>'
                : "") +
              "</div>" +
              "</div>" +
              renderMilestoneTracker(app.status) +
              "</article>"
            );
          })
          .join("") +
        "</div>" +
        "</div>";

      PawHome.ui.bindStripEvents(main);
      PawHome.ui.renderHeader("applications");

      document.getElementById("new-app-from-list-btn").addEventListener("click", function () {
        PawHome.router.navigate("adopt");
      });

      document.getElementById("reset-demo-apps-btn").addEventListener("click", function () {
        PawHome.store.resetDemoApplications();
        PawHome.ui.showToast("Demo applications restored.");
        paint();
      });

      main.querySelectorAll("[data-cancel-app]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var appId = btn.getAttribute("data-cancel-app");
          var targetApp = apps.find(function (a) {
            return a.id === appId;
          });
          var label = targetApp ? targetApp.id + " (" + targetApp.petName + ")" : appId;

          PawHome.ui.showModal({
            title: "Cancel application?",
            message:
              "Are you sure you want to cancel application " +
              label +
              "? Your active application count will be updated immediately.",
            confirmLabel: "Yes, Cancel",
            cancelLabel: "No",
            confirmClass: "btn-danger",
            onConfirm: function () {
              PawHome.store.cancelApplication(appId);
              PawHome.ui.showToast("Application " + appId + " marked as Cancelled.");
              paint();
            }
          });
        });
      });
    }

    paint();
  }

  PawHome.pages = PawHome.pages || {};
  PawHome.pages.applications = renderApplicationsPage;
})(window);
