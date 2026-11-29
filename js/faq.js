/* ==========================================================================
   Paw Home - FAQ Page Script
   ==========================================================================
   - Renders 12 realistic FAQs from the FAQS array using map().
   - Combines search text and category chip filtering inside one filter() call.
   - Saves 'Helpful' / 'Not helpful' votes in localStorage ('ph_faq_votes').
   - Validates the 'Ask a question' form with inline error messages.
   ========================================================================== */

(function () {
  var VOTE_STORAGE_KEY = "ph_faq_votes";

  // 12 realistic FAQ items across Adoption, Costs, Care, and Home Visit
  var FAQS = [
    {
      id: 1,
      category: "Adoption",
      q: "Who can adopt a pet through Paw Home?",
      a: "Any adult aged 18 or older living in Islamabad, Rawalpindi, or Lahore can apply. Students living in shared accommodation or hostels are asked to confirm landlord and roommate approval before applying.",
      helpfulBase: 14,
      notHelpfulBase: 1
    },
    {
      id: 2,
      category: "Adoption",
      q: "How long does the adoption approval process take?",
      a: "Most applications are reviewed within 24 to 48 hours. Including the home visit and shelter meet-and-greet, adoptions typically wrap up within 4 to 7 days.",
      helpfulBase: 11,
      notHelpfulBase: 0
    },
    {
      id: 3,
      category: "Adoption",
      q: "Can I adopt if I live in an apartment in Islamabad?",
      a: "Yes! Many cats, rabbits, birds, and calm small-to-medium dogs thrive in apartments in Sectors F-10, G-11, or DHA as long as balconies are netted and dogs get daily leash walks.",
      helpfulBase: 18,
      notHelpfulBase: 2
    },
    {
      id: 4,
      category: "Costs",
      q: "Why do some pets have an adoption fee while others are Rs. 0?",
      a: "Partner shelters set modest adoption fees (typically Rs. 2,000 to Rs. 15,000) to recover vaccination, deworming, and shelter care costs. Rescued street dogs and cats like Sheru and Coco often have waived fees.",
      helpfulBase: 16,
      notHelpfulBase: 1
    },
    {
      id: 5,
      category: "Costs",
      q: "How much should I budget each month for food and vet care?",
      a: "In Islamabad, monthly care averages Rs. 5,700 for a small cat, Rs. 7,000 to Rs. 14,500 for dogs depending on size, and Rs. 1,900 to Rs. 3,300 for rabbits or birds. Try our Cost Estimator on the How It Works page for a full breakdown.",
      helpfulBase: 12,
      notHelpfulBase: 0
    },
    {
      id: 6,
      category: "Costs",
      q: "Are vaccinations included before I bring my pet home?",
      a: "Most adult pets on Paw Home are already vaccinated (marked on their profile). Younger rescues or new intakes may still need a booster shot, which you can factor into the Cost Estimator.",
      helpfulBase: 9,
      notHelpfulBase: 1
    },
    {
      id: 7,
      category: "Care",
      q: "What should I feed my newly adopted dog or cat in the first week?",
      a: "Ask the shelter which kibble or fresh diet your pet already eats and keep the same menu for the first 5 to 7 days. Sudden food changes can upset a pet's stomach while adjusting to a new home.",
      helpfulBase: 15,
      notHelpfulBase: 0
    },
    {
      id: 8,
      category: "Care",
      q: "Where can I find trusted veterinarians in Islamabad and Rawalpindi?",
      a: "Your partner shelter provides a list of verified vets in F-6, F-7, G-9, and Chaklala along with your pet's vaccination booklet on adoption day. You can also read our Care Guides for emergency clinic tips.",
      helpfulBase: 13,
      notHelpfulBase: 1
    },
    {
      id: 9,
      category: "Care",
      q: "What if my pet is shy or hides during the first few days?",
      a: "That is completely normal. Give your pet a quiet corner with fresh water, litter or bedding, and avoid crowding them with visitors until they start exploring comfortably on their own.",
      helpfulBase: 17,
      notHelpfulBase: 0
    },
    {
      id: 10,
      category: "Home Visit",
      q: "What do volunteers check during a Home Visit?",
      a: "Coordinators check basic safety: secure boundary gates for dogs, netted balconies or screened windows for cats, shade from Islamabad summer heat, and a clean indoor sleeping space.",
      helpfulBase: 19,
      notHelpfulBase: 2
    },
    {
      id: 11,
      category: "Home Visit",
      q: "Can the Home Visit be done over a live video call?",
      a: "In most cases, a volunteer prefers a brief 15-minute in-person visit, but for outer sectors or busy family schedules, shelters can arrange a live video walkthrough of your home.",
      helpfulBase: 10,
      notHelpfulBase: 1
    },
    {
      id: 12,
      category: "Home Visit",
      q: "What happens if an adoption does not work out after handover?",
      a: "Our partner shelters always welcome the pet back safely rather than seeing an animal abandoned. Reach out to your shelter coordinator immediately so they can arrange re-homing.",
      helpfulBase: 21,
      notHelpfulBase: 0
    }
  ];

  var activeCategory = "All";
  var searchQuery = "";

  /**
   * Reads saved FAQ votes safely from localStorage key 'ph_faq_votes'.
   * Guarantees a plain object even if storage contains corrupted data.
   * @returns {Object}
   */
  function loadVotes() {
    var stored = typeof getItem === "function" ? getItem(VOTE_STORAGE_KEY, {}) : {};
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
      return {};
    }
    return stored;
  }

  /**
   * Saves the votes map back to localStorage under 'ph_faq_votes'.
   * @param {Object} votes
   */
  function saveVotes(votes) {
    if (typeof setItem === "function") {
      setItem(VOTE_STORAGE_KEY, votes);
    }
  }

  /**
   * Records or switches a user's vote for one FAQ item without double counting.
   * @param {number} faqId
   * @param {"helpful"|"not_helpful"} choice
   */
  function recordVote(faqId, choice) {
    var votes = loadVotes();
    var key = String(faqId);

    // If user clicks the exact same choice again, keep single vote (no double count)
    if (votes[key] === choice) {
      return;
    }

    votes[key] = choice;
    saveVotes(votes);
    renderFaqList();
  }

  /**
   * Filters FAQS by both active category and search query inside one filter() call,
   * then renders Bootstrap accordion items into #faq-list using map().
   */
  function renderFaqList() {
    var listEl = document.getElementById("faq-list");
    var countEl = document.getElementById("faq-count");
    if (!listEl) {
      return;
    }

    var normalizedQuery = searchQuery.trim().toLowerCase();
    var votes = loadVotes();

    // Combined filter: both category and text search inside one filter() callback
    var filtered = FAQS.filter(function (item) {
      var matchesCategory = activeCategory === "All" || item.category === activeCategory;
      var matchesSearch =
        normalizedQuery === "" ||
        item.q.toLowerCase().indexOf(normalizedQuery) !== -1 ||
        item.a.toLowerCase().indexOf(normalizedQuery) !== -1;

      return matchesCategory && matchesSearch;
    });

    if (countEl) {
      countEl.textContent = "Showing " + filtered.length + " of " + FAQS.length + " questions";
    }

    // Edge case: no matching questions -> show friendly message + clear filters button
    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="paw-card">' +
        '<div class="paw-card-body text-center py-4">' +
        '<h3 class="paw-card-title">No matching questions found</h3>' +
        '<p class="paw-card-meta mb-3">' +
        "Try a different keyword or reset your category filter." +
        "</p>" +
        '<div><button type="button" id="clear-faq-filters" class="btn-paw-outline">Clear Filters</button></div>' +
        "</div>" +
        "</div>";

      var clearBtn = document.getElementById("clear-faq-filters");
      if (clearBtn) {
        clearBtn.addEventListener("click", resetFilters);
      }
      return;
    }

    listEl.innerHTML = filtered
      .map(function (faq, idx) {
        var userVote = votes[String(faq.id)] || null;
        var helpfulTotal = faq.helpfulBase + (userVote === "helpful" ? 1 : 0);
        var notHelpfulTotal = faq.notHelpfulBase + (userVote === "not_helpful" ? 1 : 0);
        var collapseId = "faq-collapse-" + faq.id;
        var headingId = "faq-heading-" + faq.id;
        var isFirst = idx === 0;

        return (
          '<div class="accordion-item">' +
          '<h3 class="accordion-header" id="' +
          headingId +
          '">' +
          '<button class="accordion-button' +
          (isFirst ? "" : " collapsed") +
          '" type="button" data-bs-toggle="collapse" data-bs-target="#' +
          collapseId +
          '" aria-expanded="' +
          isFirst +
          '" aria-controls="' +
          collapseId +
          '">' +
          '<span class="paw-badge paw-badge-orange">' +
          faq.category +
          "</span>" +
          "<span>" +
          faq.q +
          "</span>" +
          "</button>" +
          "</h3>" +
          '<div id="' +
          collapseId +
          '" class="accordion-collapse collapse' +
          (isFirst ? " show" : "") +
          '" aria-labelledby="' +
          headingId +
          '" data-bs-parent="#faq-list">' +
          '<div class="accordion-body">' +
          '<p class="mb-0">' +
          faq.a +
          "</p>" +
          '<div class="faq-vote-bar">' +
          '<span class="small text-muted fw-semibold me-1">Was this helpful?</span>' +
          '<button type="button" class="faq-vote-btn' +
          (userVote === "helpful" ? " is-voted-helpful" : "") +
          '" data-faq-id="' +
          faq.id +
          '" data-vote="helpful" aria-pressed="' +
          (userVote === "helpful") +
          '">' +
          "Helpful (" +
          helpfulTotal +
          ")" +
          "</button>" +
          '<button type="button" class="faq-vote-btn' +
          (userVote === "not_helpful" ? " is-voted-not-helpful" : "") +
          '" data-faq-id="' +
          faq.id +
          '" data-vote="not_helpful" aria-pressed="' +
          (userVote === "not_helpful") +
          '">' +
          "Not helpful (" +
          notHelpfulTotal +
          ")" +
          "</button>" +
          (userVote ? '<span class="small success-text ms-1">Thanks for your feedback!</span>' : "") +
          "</div>" +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    // Bind vote button clicks after rendering
    var voteButtons = listEl.querySelectorAll(".faq-vote-btn");
    voteButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = Number(btn.getAttribute("data-faq-id"));
        var choice = btn.getAttribute("data-vote");
        recordVote(id, choice);
      });
    });
  }

  /**
   * Resets both search input and category selection to default.
   */
  function resetFilters() {
    searchQuery = "";
    activeCategory = "All";

    var searchInput = document.getElementById("faq-search");
    if (searchInput) {
      searchInput.value = "";
    }

    var chips = document.querySelectorAll("#faq-categories .faq-chip");
    chips.forEach(function (chip) {
      var isAll = chip.getAttribute("data-category") === "All";
      chip.classList.toggle("is-active", isAll);
      chip.setAttribute("aria-pressed", String(isAll));
    });

    renderFaqList();
  }

  /**
   * Binds live search input and category filter chips.
   */
  function setupSearchAndFilters() {
    var searchInput = document.getElementById("faq-search");
    var chips = document.querySelectorAll("#faq-categories .faq-chip");

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value;
        renderFaqList();
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCategory = chip.getAttribute("data-category") || "All";
        chips.forEach(function (other) {
          var active = other === chip;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });
        renderFaqList();
      });
    });
  }

  /**
   * Validates and submits the 'Ask a question' form with inline error messages.
   */
  function setupAskForm() {
    var form = document.getElementById("ask-question-form");
    var nameInput = document.getElementById("ask-name");
    var emailInput = document.getElementById("ask-email");
    var questionInput = document.getElementById("ask-question");

    var nameError = document.getElementById("ask-name-error");
    var emailError = document.getElementById("ask-email-error");
    var questionError = document.getElementById("ask-question-error");
    var successBox = document.getElementById("ask-success");

    if (!form || !nameInput || !emailInput || !questionInput) {
      return;
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function clearFieldError(input, errEl) {
      errEl.textContent = "";
      input.removeAttribute("aria-invalid");
    }

    nameInput.addEventListener("input", function () {
      if (nameInput.value.trim().length >= 2) {
        clearFieldError(nameInput, nameError);
      }
    });

    emailInput.addEventListener("input", function () {
      if (emailPattern.test(emailInput.value.trim())) {
        clearFieldError(emailInput, emailError);
      }
    });

    questionInput.addEventListener("input", function () {
      if (questionInput.value.trim().length >= 15) {
        clearFieldError(questionInput, questionError);
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameVal = nameInput.value.trim();
      var emailVal = emailInput.value.trim();
      var questionVal = questionInput.value.trim();
      var hasError = false;

      clearFieldError(nameInput, nameError);
      clearFieldError(emailInput, emailError);
      clearFieldError(questionInput, questionError);
      if (successBox) {
        successBox.classList.add("d-none");
        successBox.textContent = "";
      }

      if (nameVal.length < 2) {
        nameError.textContent = "Please enter your name (at least 2 characters).";
        nameInput.setAttribute("aria-invalid", "true");
        hasError = true;
      }

      if (!emailPattern.test(emailVal)) {
        emailError.textContent = "Please enter a valid email address (e.g. name@example.com).";
        emailInput.setAttribute("aria-invalid", "true");
        hasError = true;
      }

      if (questionVal.length < 15) {
        questionError.textContent =
          "Please write at least 15 characters (" + questionVal.length + "/15 entered).";
        questionInput.setAttribute("aria-invalid", "true");
        hasError = true;
      }

      if (hasError) {
        return;
      }

      if (successBox) {
        // Use textContent so user-entered names never inject HTML
        successBox.textContent =
          "Thank you, " +
          nameVal +
          "! Your question has been received and our team will reply to " +
          emailVal +
          " within 1 business day.";
        successBox.classList.remove("d-none");
      }

      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupSearchAndFilters();
    renderFaqList();
    setupAskForm();
  });
})();
