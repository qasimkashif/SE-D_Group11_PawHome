/* ==========================================================================
   Paw Home - How It Works Page Script
   ==========================================================================
   1. 5-step interactive adoption stepper driven by the STEPS array.
   2. First-year pet cost estimator driven by the COSTS lookup object.
   ========================================================================== */

(function () {
  // 5 adoption steps (Browse, Apply, Home Visit, Meet Your Pet, Take Home)
  var STEPS = [
    {
      title: "Browse",
      heading: "1. Browse Verified Pet Profiles",
      description:
        "Explore dogs, cats, rabbits, and birds listed by partner shelters in Islamabad, Rawalpindi, and Lahore. Filter by species, city, and vaccination status to find a pet that suits your home.",
      checklist: [
        "Check age, energy level, and whether the pet is good with children.",
        "Save your top matches to Favourites so you can compare them easily.",
        "Review the shelter city and adoption fee listed on each profile."
      ],
      ctaLabel: "Browse Available Pets",
      ctaHref: "pets.html"
    },
    {
      title: "Apply",
      heading: "2. Submit Your Adoption Application",
      description:
        "Once you choose a pet, fill out a short online adoption form sharing your household setup, daily routine, and prior experience with animals.",
      checklist: [
        "Confirm whether you live in an apartment or house with a fenced yard.",
        "Share how many hours someone is home each day.",
        "Expect a shelter coordinator call within 24 to 48 hours."
      ],
      ctaLabel: "Open Adoption Form",
      ctaHref: "adopt.html"
    },
    {
      title: "Home Visit",
      heading: "3. Complete a Friendly Home Visit",
      description:
        "A volunteer from your city conducts a quick 20-minute visit (or video walkthrough) to make sure balconies, windows, gates, and resting areas are safe for your new pet.",
      checklist: [
        "Ensure balcony railings or terrace gaps are secured for cats and small dogs.",
        "Prepare a quiet corner away from heavy traffic or loud appliances.",
        "Ask the coordinator any questions about diet or local vets."
      ],
      ctaLabel: "Read Home Visit FAQs",
      ctaHref: "faq.html"
    },
    {
      title: "Meet Your Pet",
      heading: "4. Meet Your Pet at the Shelter",
      description:
        "Visit the partner shelter in Islamabad, Rawalpindi, or Lahore to spend relaxed one-on-one time with the pet and review their health card with the staff.",
      checklist: [
        "Bring family members who will live with the pet so everyone bonds early.",
        "Check vaccination dates and deworming records in person.",
        "Let the pet approach at its own pace with treats or a gentle toy."
      ],
      ctaLabel: "View Partner Shelters",
      ctaHref: "shelters.html"
    },
    {
      title: "Take Home",
      heading: "5. Adoption Sign-Off & Take Home",
      description:
        "Sign the shelter adoption agreement, settle any applicable adoption fee, and bring your companion home in a safe carrier or on a sturdy leash.",
      checklist: [
        "Carry a secure pet carrier (cats/rabbits/birds) or harness and leash (dogs).",
        "Keep the first 48 hours calm while your pet explores one room at a time.",
        "Use our Care Guides for feeding routines and follow-up vet visits."
      ],
      ctaLabel: "Explore Care Guides",
      ctaHref: "care-guides.html"
    }
  ];

  // Monthly recurring & one-time setup rates in PKR by species and size
  var COSTS = {
    Dog: {
      Small: { food: 4500, vet: 1500, accessories: 1000, starterKit: 6500, vaccine: 4000 },
      Medium: { food: 7000, vet: 2000, accessories: 1200, starterKit: 8500, vaccine: 4500 },
      Large: { food: 10500, vet: 2500, accessories: 1500, starterKit: 11000, vaccine: 5000 }
    },
    Cat: {
      Small: { food: 3500, vet: 1200, accessories: 1000, starterKit: 5500, vaccine: 3500 },
      Medium: { food: 4500, vet: 1400, accessories: 1200, starterKit: 6500, vaccine: 3500 },
      Large: { food: 5500, vet: 1600, accessories: 1400, starterKit: 7500, vaccine: 4000 }
    },
    Rabbit: {
      Small: { food: 1800, vet: 800, accessories: 700, starterKit: 4500, vaccine: 1500 },
      Medium: { food: 2400, vet: 900, accessories: 800, starterKit: 5500, vaccine: 1500 },
      Large: { food: 3000, vet: 1000, accessories: 900, starterKit: 6500, vaccine: 1800 }
    },
    Bird: {
      Small: { food: 900, vet: 500, accessories: 500, starterKit: 4000, vaccine: 1000 },
      Medium: { food: 1400, vet: 650, accessories: 700, starterKit: 6000, vaccine: 1200 },
      Large: { food: 2200, vet: 850, accessories: 950, starterKit: 9000, vaccine: 1500 }
    }
  };

  var currentStepIndex = 0;

  /**
   * Formats a number in Pakistani Rupees, e.g. "Rs. 12,500".
   * @param {number} amount
   * @returns {string}
   */
  function formatRs(amount) {
    return "Rs. " + Math.round(amount).toLocaleString("en-PK");
  }

  /**
   * Renders the 5 stepper buttons and binds click + keyboard arrow events.
   */
  function renderStepperButtons() {
    var container = document.getElementById("stepper-buttons");
    if (!container) {
      return;
    }

    container.innerHTML = STEPS.map(function (step, index) {
      var isActive = index === currentStepIndex;
      return (
        '<button type="button" class="step-btn' +
        (isActive ? " is-active" : "") +
        '" role="tab" id="step-tab-' +
        index +
        '" aria-selected="' +
        isActive +
        '" aria-controls="step-panel" data-step-index="' +
        index +
        '">' +
        '<span class="step-num">' +
        (index + 1) +
        "</span>" +
        "<span>" +
        step.title +
        "</span>" +
        "</button>"
      );
    }).join("");

    var buttons = container.querySelectorAll(".step-btn");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-step-index"));
        setActiveStep(idx, false);
      });

      // Allow Left/Right arrow keys (and Home/End) to move across steps
      btn.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          setActiveStep(Math.min(currentStepIndex + 1, STEPS.length - 1), true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          setActiveStep(Math.max(currentStepIndex - 1, 0), true);
        } else if (event.key === "Home") {
          event.preventDefault();
          setActiveStep(0, true);
        } else if (event.key === "End") {
          event.preventDefault();
          setActiveStep(STEPS.length - 1, true);
        }
      });
    });
  }

  /**
   * Updates the active step content panel and Previous/Next button states.
   * @param {number} index
   * @param {boolean} moveFocus
   */
  function setActiveStep(index, moveFocus) {
    if (index < 0 || index >= STEPS.length) {
      return;
    }
    currentStepIndex = index;

    var step = STEPS[currentStepIndex];
    var panel = document.getElementById("step-panel");
    var progressText = document.getElementById("step-progress-text");
    var prevBtn = document.getElementById("prev-step-btn");
    var nextBtn = document.getElementById("next-step-btn");

    // Refresh active button state
    var buttons = document.querySelectorAll("#stepper-buttons .step-btn");
    buttons.forEach(function (btn, idx) {
      var active = idx === currentStepIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      if (active && moveFocus) {
        btn.focus();
      }
    });

    if (panel) {
      var checklistHtml = step.checklist
        .map(function (item) {
          return "<li>" + item + "</li>";
        })
        .join("");

      panel.setAttribute("aria-labelledby", "step-tab-" + currentStepIndex);
      panel.innerHTML =
        '<span class="paw-badge paw-badge-orange mb-2">Step ' +
        (currentStepIndex + 1) +
        " of " +
        STEPS.length +
        "</span>" +
        '<h3 class="paw-card-title fs-4 mb-2">' +
        step.heading +
        "</h3>" +
        "<p class=\"mb-3\">" +
        step.description +
        "</p>" +
        '<h4 class="h6 fw-bold mb-2">What to prepare:</h4>' +
        '<ul class="step-checklist">' +
        checklistHtml +
        "</ul>" +
        '<a href="' +
        step.ctaHref +
        '" class="btn-paw-outline">' +
        step.ctaLabel +
        "</a>";
    }

    if (progressText) {
      progressText.textContent = "Step " + (currentStepIndex + 1) + " of " + STEPS.length;
    }

    if (prevBtn) {
      prevBtn.disabled = currentStepIndex === 0;
    }

    if (nextBtn) {
      nextBtn.disabled = currentStepIndex === STEPS.length - 1;
    }
  }

  /**
   * Binds Previous/Next controls and global arrow-key navigation inside the stepper.
   */
  function setupStepperControls() {
    var prevBtn = document.getElementById("prev-step-btn");
    var nextBtn = document.getElementById("next-step-btn");

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        setActiveStep(currentStepIndex - 1, false);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        setActiveStep(currentStepIndex + 1, false);
      });
    }
  }

  /**
   * Handles submission of the First-Year Pet Cost Estimator form.
   */
  function setupCostEstimator() {
    var form = document.getElementById("cost-estimator-form");
    var speciesSelect = document.getElementById("est-species");
    var sizeSelect = document.getElementById("est-size");
    var vaccinatedCheckbox = document.getElementById("est-vaccinated");
    var errorEl = document.getElementById("estimator-error");
    var resultCard = document.getElementById("cost-result-card");
    var placeholderCard = document.getElementById("cost-placeholder-card");
    var resultHeading = document.getElementById("cost-result-heading");
    var totalEl = document.getElementById("cost-total-amount");
    var breakdownEl = document.getElementById("cost-breakdown");

    if (!form || !speciesSelect || !sizeSelect) {
      return;
    }

    // Clear inline error as soon as the user picks a species
    speciesSelect.addEventListener("change", function () {
      if (speciesSelect.value !== "") {
        errorEl.textContent = "";
        speciesSelect.removeAttribute("aria-invalid");
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var species = speciesSelect.value;
      var size = sizeSelect.value || "Small";
      var isAlreadyVaccinated = Boolean(vaccinatedCheckbox && vaccinatedCheckbox.checked);

      // Edge case: no species selected -> show error and hide result card
      if (!species || !COSTS[species] || !COSTS[species][size]) {
        errorEl.textContent = "Please select a pet species before calculating.";
        speciesSelect.setAttribute("aria-invalid", "true");
        speciesSelect.focus();
        if (resultCard) {
          resultCard.classList.add("d-none");
        }
        if (placeholderCard) {
          placeholderCard.classList.remove("d-none");
        }
        return;
      }

      errorEl.textContent = "";
      speciesSelect.removeAttribute("aria-invalid");

      var rates = COSTS[species][size];
      var monthlyTotal = rates.food + rates.vet + rates.accessories;
      var yearlyRecurring = monthlyTotal * 12;
      var vaccineCost = isAlreadyVaccinated ? 0 : rates.vaccine;
      var oneTimeTotal = rates.starterKit + vaccineCost;
      var firstYearTotal = yearlyRecurring + oneTimeTotal;

      if (resultHeading) {
        resultHeading.textContent = size + " " + species + " — First-Year Estimate";
      }
      if (totalEl) {
        totalEl.textContent = formatRs(firstYearTotal);
      }

      if (breakdownEl) {
        breakdownEl.innerHTML =
          "<li><span>Monthly Food</span><strong>" +
          formatRs(rates.food) +
          " / mo</strong></li>" +
          "<li><span>Monthly Vet &amp; Checkups</span><strong>" +
          formatRs(rates.vet) +
          " / mo</strong></li>" +
          "<li><span>Monthly Accessories &amp; Litter</span><strong>" +
          formatRs(rates.accessories) +
          " / mo</strong></li>" +
          "<li><span>12-Month Recurring Subtotal</span><strong>" +
          formatRs(yearlyRecurring) +
          "</strong></li>" +
          "<li><span>One-Time Starter Kit</span><strong>" +
          formatRs(rates.starterKit) +
          "</strong></li>" +
          "<li><span>One-Time Initial Vaccination</span><strong>" +
          (isAlreadyVaccinated ? "Rs. 0 (Already vaccinated)" : formatRs(vaccineCost)) +
          "</strong></li>";
      }

      if (placeholderCard) {
        placeholderCard.classList.add("d-none");
      }
      if (resultCard) {
        resultCard.classList.remove("d-none");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderStepperButtons();
    setActiveStep(0, false);
    setupStepperControls();
    setupCostEstimator();
  });
})();
