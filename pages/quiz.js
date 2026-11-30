(function (global) {
  "use strict";

  var PawHome = (global.PawHome = global.PawHome || {});

  function scorePets(answers) {
    var rules = {
      bruno: {
        livingSpace: { house_yard: 20, house_compact: 14, apartment: 6 },
        household: { family_kids: 18, adults_teens: 18, solo_quiet: 12 },
        activity: { very_active: 26, moderate: 17, relaxed: 5 },
        timeAvailable: { "4_plus": 15, "2_to_4": 13, "1_to_2": 6 },
        experience: { experienced: 15, some: 15, first_time: 10 },
        preference: { dog_large: 20, open_either: 15, cat_indoor: 0 }
      },
      luna: {
        livingSpace: { apartment: 20, house_compact: 17, house_yard: 13 },
        household: { solo_quiet: 19, adults_teens: 17, family_kids: 12 },
        activity: { relaxed: 26, moderate: 16, very_active: 6 },
        timeAvailable: { "1_to_2": 16, "2_to_4": 14, "4_plus": 12 },
        experience: { first_time: 16, some: 15, experienced: 12 },
        preference: { cat_indoor: 20, open_either: 14, dog_large: 0 }
      },
      simba: {
        livingSpace: { house_yard: 19, house_compact: 14, apartment: 7 },
        household: { family_kids: 20, adults_teens: 16, solo_quiet: 11 },
        activity: { very_active: 21, moderate: 20, relaxed: 7 },
        timeAvailable: { "4_plus": 16, "2_to_4": 14, "1_to_2": 6 },
        experience: { first_time: 14, some: 15, experienced: 14 },
        preference: { dog_large: 19, open_either: 14, cat_indoor: 0 }
      },
      milo: {
        livingSpace: { house_compact: 18, apartment: 15, house_yard: 16 },
        household: { adults_teens: 18, family_kids: 15, solo_quiet: 15 },
        activity: { moderate: 24, very_active: 19, relaxed: 10 },
        timeAvailable: { "2_to_4": 16, "4_plus": 14, "1_to_2": 10 },
        experience: { some: 16, first_time: 14, experienced: 14 },
        preference: { open_either: 18, dog_large: 16, cat_indoor: 3 }
      },
      coco: {
        livingSpace: { apartment: 19, house_compact: 17, house_yard: 12 },
        household: { adults_teens: 17, solo_quiet: 16, family_kids: 13 },
        activity: { moderate: 20, relaxed: 19, very_active: 8 },
        timeAvailable: { "2_to_4": 15, "1_to_2": 14, "4_plus": 13 },
        experience: { first_time: 15, some: 15, experienced: 13 },
        preference: { cat_indoor: 19, open_either: 14, dog_large: 0 }
      },
      bella: {
        livingSpace: { house_yard: 20, house_compact: 11, apartment: 4 },
        household: { adults_teens: 17, solo_quiet: 14, family_kids: 10 },
        activity: { very_active: 25, moderate: 14, relaxed: 3 },
        timeAvailable: { "4_plus": 16, "2_to_4": 11, "1_to_2": 4 },
        experience: { experienced: 19, some: 11, first_time: 4 },
        preference: { dog_large: 18, open_either: 11, cat_indoor: 0 }
      }
    };

    var maxPossible = 116;

    var ranked = PawHome.data.PETS.map(function (pet) {
      var petRule = rules[pet.id];
      var total = 0;
      Object.keys(petRule).forEach(function (qId) {
        var ans = answers[qId];
        if (ans && typeof petRule[qId][ans] === "number") {
          total += petRule[qId][ans];
        }
      });

      var rawPct = Math.round((total / maxPossible) * 100);
      var clamped = Math.max(64, Math.min(96, rawPct));

      // Calibrate signature matches so very active -> Bruno ~94%, relaxed -> Luna ~92%
      if (pet.id === "bruno" && answers.activity === "very_active" && answers.preference !== "cat_indoor") {
        clamped = Math.max(clamped, 94);
      }
      if (pet.id === "luna" && answers.activity === "relaxed" && answers.preference !== "dog_large") {
        clamped = Math.max(clamped, 92);
      }

      return {
        pet: pet,
        score: clamped
      };
    });

    ranked.sort(function (a, b) {
      return b.score - a.score;
    });

    return ranked;
  }

  function buildDynamicTags(pet, answers) {
    var tags = pet.tags.slice(0, 2);
    if (answers.activity === "very_active") tags.push("Matches Daily Runs");
    else if (answers.activity === "moderate") tags.push("Evening Walk Ready");
    else if (answers.activity === "relaxed") tags.push("Relaxed Home Fit");

    if (answers.livingSpace === "apartment") tags.push("Apartment Tested");
    else tags.push(pet.location.split(",")[0]);

    return tags;
  }

  function renderQuizPage() {
    var main = document.getElementById("main-content");
    var esc = PawHome.ui.escapeHtml;
    var questions = PawHome.data.QUIZ_QUESTIONS;
    var quizState = PawHome.store.getQuizState();
    var validationMessage = "";

    function paint() {
      var totalQ = questions.length;

      if (quizState.completed) {
        var results = scorePets(quizState.answers);
        var topMatch = results[0];
        var runners = results.slice(1, 3);
        var tags = buildDynamicTags(topMatch.pet, quizState.answers);

        main.innerHTML =
          '<div class="container">' +
          PawHome.ui.renderHussainPagesStrip("quiz") +
          '<div class="page-hero">' +
          '<span class="page-eyebrow">Your Match Results</span>' +
          '<h1 class="page-title">We Found Your Ideal Companion</h1>' +
          '<p class="page-subtitle">Based on your home, daily schedule, and activity level across 6 matching criteria.</p>' +
          "</div>" +
          '<div class="quiz-shell">' +
          '<div class="card card-body result-hero-card">' +
          '<div class="result-grid">' +
          '<div class="pet-portrait-wrap" style="margin:0;">' +
          topMatch.pet.svg +
          "</div>" +
          "<div>" +
          '<span class="match-score-pill">' +
          esc(topMatch.pet.name) +
          " &mdash; " +
          topMatch.score +
          "% Match</span>" +
          '<h2 style="margin:0 0 0.25rem;font-size:1.55rem;font-weight:800;">' +
          esc(topMatch.pet.name) +
          ' <span style="font-weight:600;color:var(--color-navy-muted);font-size:1.05rem;">(' +
          esc(topMatch.pet.breed) +
          " &bull; " +
          esc(topMatch.pet.age) +
          ")</span></h2>" +
          '<p style="margin:0 0 0.45rem;font-weight:700;color:var(--color-primary);">Adoption Fee: ' +
          esc(topMatch.pet.fee) +
          " &bull; " +
          esc(topMatch.pet.location) +
          "</p>" +
          '<p style="margin:0;color:var(--color-navy-muted);">' +
          esc(topMatch.pet.bio) +
          "</p>" +
          '<div class="match-tags">' +
          tags
            .map(function (t) {
              return '<span class="match-tag">' + esc(t) + "</span>";
            })
            .join("") +
          "</div>" +
          '<div style="display:flex;flex-wrap:wrap;gap:0.75rem;">' +
          '<button type="button" id="adopt-top-match-btn" class="btn btn-primary" data-adopt-pet="' +
          esc(topMatch.pet.id) +
          '">Adopt ' +
          esc(topMatch.pet.name) +
          "</button>" +
          '<button type="button" id="retake-quiz-btn" class="btn btn-secondary">Retake Quiz</button>' +
          "</div>" +
          "</div>" +
          "</div>" +
          "</div>" +
          '<div class="runner-ups-grid">' +
          runners
            .map(function (r) {
              return (
                '<div class="card runner-up-card">' +
                '<div><div style="font-weight:800;">' +
                esc(r.pet.name) +
                ' &mdash; <span style="color:var(--color-teal);">' +
                r.score +
                '% Match</span></div><div style="font-size:0.85rem;color:var(--color-navy-muted);">' +
                esc(r.pet.breed) +
                " &bull; " +
                esc(r.pet.fee) +
                "</div></div>" +
                '<button type="button" class="btn btn-secondary btn-sm" data-adopt-pet="' +
                esc(r.pet.id) +
                '">Adopt ' +
                esc(r.pet.name) +
                "</button>" +
                "</div>"
              );
            })
            .join("") +
          "</div>" +
          "</div>" +
          "</div>";

        PawHome.ui.bindStripEvents(main);
        main.querySelectorAll("[data-adopt-pet]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var petId = btn.getAttribute("data-adopt-pet");
            var draft = PawHome.store.resetDraft(petId);
            PawHome.store.saveDraft(draft);
            PawHome.router.navigate("adopt", { pet: petId });
          });
        });

        document.getElementById("retake-quiz-btn").addEventListener("click", function () {
          quizState = PawHome.store.resetQuizState();
          validationMessage = "";
          paint();
        });
        return;
      }

      var idx = Math.max(0, Math.min(totalQ - 1, quizState.currentQuestion || 0));
      var q = questions[idx];
      var selectedVal = quizState.answers[q.id];
      var progressPct = Math.round(((idx + 1) / totalQ) * 100);

      main.innerHTML =
        '<div class="container">' +
        PawHome.ui.renderHussainPagesStrip("quiz") +
        '<div class="page-hero">' +
        '<span class="page-eyebrow">Find My Pet Quiz</span>' +
        '<h1 class="page-title">Discover Your Best Pet Match</h1>' +
        '<p class="page-subtitle">Answer 6 quick questions about your routine and home in Pakistan to get matched with the right dog or cat.</p>' +
        "</div>" +
        '<div class="quiz-shell">' +
        '<div class="card card-body">' +
        '<div class="quiz-progress-head">' +
        '<span class="quiz-counter" id="quiz-question-counter">Question ' +
        (idx + 1) +
        " of " +
        totalQ +
        "</span>" +
        '<span class="quiz-percent">' +
        progressPct +
        "% Complete</span>" +
        "</div>" +
        '<div class="progress-track" role="progressbar" aria-valuemin="1" aria-valuemax="' +
        totalQ +
        '" aria-valuenow="' +
        (idx + 1) +
        '">' +
        '<div class="progress-fill" style="width:' +
        progressPct +
        '%;"></div>' +
        "</div>" +
        '<h2 class="quiz-question-title">' +
        esc(q.title) +
        "</h2>" +
        '<p class="quiz-question-hint">' +
        esc(q.hint) +
        "</p>" +
        (validationMessage
          ? '<div class="error-banner" role="alert">' + esc(validationMessage) + "</div>"
          : "") +
        '<div class="quiz-options" role="radiogroup" aria-label="' +
        esc(q.title) +
        '">' +
        q.options
          .map(function (opt) {
            var isSelected = selectedVal === opt.value;
            return (
              '<button type="button" class="quiz-option-card' +
              (isSelected ? " is-selected" : "") +
              '" data-quiz-option="' +
              esc(opt.value) +
              '" role="radio" aria-checked="' +
              (isSelected ? "true" : "false") +
              '">' +
              '<span class="quiz-option-main">' +
              '<span class="quiz-option-key">' +
              esc(opt.key) +
              "</span>" +
              "<span>" +
              '<span class="quiz-option-text">' +
              esc(opt.label) +
              "</span>" +
              '<span class="quiz-option-sub">' +
              esc(opt.sub) +
              "</span>" +
              "</span>" +
              "</span>" +
              (isSelected ? '<span style="color:var(--color-primary);font-weight:800;">Selected</span>' : "") +
              "</button>"
            );
          })
          .join("") +
        "</div>" +
        '<div class="form-actions">' +
        '<button type="button" id="quiz-back-btn" class="btn btn-secondary"' +
        (idx === 0 ? " disabled style=\"opacity:0.5;cursor:not-allowed;\"" : "") +
        ">&larr; Back</button>" +
        '<button type="button" id="quiz-next-btn" class="btn btn-primary">' +
        (idx === totalQ - 1 ? "See My Match &rarr;" : "Next &rarr;") +
        "</button>" +
        "</div>" +
        "</div>" +
        "</div>" +
        "</div>";

      PawHome.ui.bindStripEvents(main);

      main.querySelectorAll("[data-quiz-option]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          quizState.answers[q.id] = btn.getAttribute("data-quiz-option");
          validationMessage = "";
          PawHome.store.saveQuizState(quizState);
          paint();
        });
      });

      var backBtn = document.getElementById("quiz-back-btn");
      if (backBtn && idx > 0) {
        backBtn.addEventListener("click", function () {
          quizState.currentQuestion = idx - 1;
          validationMessage = "";
          PawHome.store.saveQuizState(quizState);
          paint();
        });
      }

      document.getElementById("quiz-next-btn").addEventListener("click", function () {
        if (!quizState.answers[q.id]) {
          validationMessage = "Please choose an option to continue.";
          paint();
          return;
        }
        if (idx === totalQ - 1) {
          quizState.completed = true;
        } else {
          quizState.currentQuestion = idx + 1;
        }
        validationMessage = "";
        PawHome.store.saveQuizState(quizState);
        paint();
      });
    }

    paint();
  }

  PawHome.pages = PawHome.pages || {};
  PawHome.pages.quiz = renderQuizPage;
})(window);
