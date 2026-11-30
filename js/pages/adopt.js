(function (global) {
  "use strict";

  var PawHome = (global.PawHome = global.PawHome || {});

  var PK_PHONE_REGEX = /^03\d{2}-\d{7}$/;
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validateStep1(draft) {
    var errors = {};
    var name = (draft.applicantName || "").trim();
    var email = (draft.applicantEmail || "").trim();
    var phone = (draft.applicantPhone || "").trim();

    if (!name) {
      errors.applicantName = "Please enter your full name";
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      errors.applicantEmail = "Enter a valid email address";
    }
    if (!phone || !PK_PHONE_REGEX.test(phone)) {
      errors.applicantPhone = "Enter a valid phone, e.g. 0300-1234567";
    }
    return errors;
  }

  function validateStep2(draft) {
    var errors = {};
    if (!draft.residenceType) {
      errors.residenceType = "Select your residence type";
    }
    if (!draft.hasYard) {
      errors.hasYard = "Let us know if you have outdoor space";
    }
    if (!draft.hoursAlone) {
      errors.hoursAlone = "Select daily hours alone";
    }
    if (!draft.experience) {
      errors.experience = "Select your pet care experience";
    }
    return errors;
  }

  function renderPetSummaryCard(pet) {
    var esc = PawHome.ui.escapeHtml;
    var petOptions = PawHome.data.PETS.map(function (item) {
      return (
        '<option value="' +
        esc(item.id) +
        '"' +
        (item.id === pet.id ? " selected" : "") +
        ">" +
        esc(item.name) +
        " — " +
        esc(item.breed) +
        " (" +
        esc(item.fee) +
        ")</option>"
      );
    }).join("");

    return (
      '<aside class="card card-body pet-summary-card" aria-label="Selected Pet Summary">' +
      '<div class="pet-portrait-wrap">' +
      pet.svg +
      "</div>" +
      '<div class="pet-summary-header">' +
      "<div>" +
      '<h2 class="pet-name">' +
      esc(pet.name) +
      "</h2>" +
      '<p class="pet-breed">' +
      esc(pet.breed) +
      " &bull; " +
      esc(pet.age) +
      "</p>" +
      "</div>" +
      '<span class="pet-fee-pill">' +
      esc(pet.fee) +
      "</span>" +
      "</div>" +
      '<div class="pet-meta-list">' +
      '<div class="pet-meta-row"><span class="pet-meta-label">Location</span><span class="pet-meta-value">' +
      esc(pet.location) +
      "</span></div>" +
      '<div class="pet-meta-row"><span class="pet-meta-label">Health</span><span class="pet-meta-value">' +
      esc(pet.vaccinated) +
      "</span></div>" +
      '<div class="pet-meta-row"><span class="pet-meta-label">Adoption Fee</span><span class="pet-meta-value">' +
      esc(pet.fee) +
      "</span></div>" +
      "</div>" +
      '<div>' +
      '<label class="pet-switcher-label" for="adopt-pet-selector">Switch Selected Pet</label>' +
      '<select id="adopt-pet-selector" class="form-select">' +
      petOptions +
      "</select>" +
      "</div>" +
      "</aside>"
    );
  }

  function renderStepper(currentStep) {
    var steps = [
      { num: 1, label: "1. Details" },
      { num: 2, label: "2. Home" },
      { num: 3, label: "3. Review" }
    ];

    return (
      '<div class="stepper" role="list" aria-label="Application steps">' +
      steps
        .map(function (s) {
          var cls = "step-pill";
          var symbol = String(s.num);
          if (currentStep === 4 || s.num < currentStep) {
            cls += " is-complete";
            symbol = "&#10003;";
          } else if (s.num === currentStep) {
            cls += " is-active";
          }
          return (
            '<div class="' +
            cls +
            '" role="listitem"' +
            (s.num === currentStep ? ' aria-current="step"' : "") +
            ">" +
            '<span class="step-number">' +
            symbol +
            "</span>" +
            "<span>" +
            s.label +
            "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderAdoptPage(params) {
    var main = document.getElementById("main-content");
    var esc = PawHome.ui.escapeHtml;
    var draft = PawHome.store.getDraft();

    if (params && params.pet) {
      var requestedPet = PawHome.data.getPetById(params.pet);
      if (requestedPet && requestedPet.id !== draft.petId) {
        draft.petId = requestedPet.id;
        if (draft.step === 4) {
          draft.step = 1;
          draft.confirmedApp = null;
        }
        PawHome.store.saveDraft(draft);
      }
    }

    var selectedPet = PawHome.data.getPetById(draft.petId);
    var activeErrors = {};

    function paint() {
      selectedPet = PawHome.data.getPetById(draft.petId);
      var stepContentHtml = "";

      if (draft.step === 1) {
        var hasErrors = Object.keys(activeErrors).length > 0;
        stepContentHtml =
          '<form id="adopt-step-1-form" novalidate>' +
          '<h2 class="form-section-title">Applicant Details</h2>' +
          '<p class="form-section-desc">Tell us who is applying to adopt ' +
          esc(selectedPet.name) +
          ". All fields are required.</p>" +
          (hasErrors
            ? '<div class="error-banner" role="alert">Please fix the highlighted fields below before continuing.</div>'
            : "") +
          '<div class="form-grid">' +
          '<div class="form-field">' +
          '<label class="form-label" for="applicant-name">Full Name <span class="required-mark">*</span></label>' +
          '<input id="applicant-name" name="applicantName" type="text" class="form-input' +
          (activeErrors.applicantName ? " is-invalid" : "") +
          '" placeholder="Ali Raza" value="' +
          esc(draft.applicantName) +
          '" aria-invalid="' +
          (activeErrors.applicantName ? "true" : "false") +
          '" />' +
          (activeErrors.applicantName
            ? '<span class="field-error" role="alert">' + esc(activeErrors.applicantName) + "</span>"
            : '<span class="field-hint">Example: Ali Raza</span>') +
          "</div>" +
          '<div class="form-field">' +
          '<label class="form-label" for="applicant-email">Email <span class="required-mark">*</span></label>' +
          '<input id="applicant-email" name="applicantEmail" type="email" class="form-input' +
          (activeErrors.applicantEmail ? " is-invalid" : "") +
          '" placeholder="ali.raza@example.pk" value="' +
          esc(draft.applicantEmail) +
          '" aria-invalid="' +
          (activeErrors.applicantEmail ? "true" : "false") +
          '" />' +
          (activeErrors.applicantEmail
            ? '<span class="field-error" role="alert">' + esc(activeErrors.applicantEmail) + "</span>"
            : '<span class="field-hint">We send home-visit updates to this email</span>') +
          "</div>" +
          '<div class="form-field">' +
          '<label class="form-label" for="applicant-phone">Phone (Pakistani Mobile) <span class="required-mark">*</span></label>' +
          '<input id="applicant-phone" name="applicantPhone" type="tel" class="form-input' +
          (activeErrors.applicantPhone ? " is-invalid" : "") +
          '" placeholder="0300-1234567" value="' +
          esc(draft.applicantPhone) +
          '" aria-invalid="' +
          (activeErrors.applicantPhone ? "true" : "false") +
          '" />' +
          (activeErrors.applicantPhone
            ? '<span class="field-error" role="alert">' + esc(activeErrors.applicantPhone) + "</span>"
            : '<span class="field-hint">Required format: 03XX-XXXXXXX (e.g., 0300-1234567)</span>') +
          "</div>" +
          "</div>" +
          '<div class="form-actions form-actions-end">' +
          '<button type="submit" id="step-1-next-btn" class="btn btn-primary">Next &rarr;</button>' +
          "</div>" +
          "</form>";
      } else if (draft.step === 2) {
        stepContentHtml =
          '<form id="adopt-step-2-form" novalidate>' +
          '<h2 class="form-section-title">Home & Lifestyle Details</h2>' +
          '<p class="form-section-desc">Help our Islamabad shelter team confirm your home environment fits ' +
          esc(selectedPet.name) +
          ".</p>" +
          '<div class="form-grid">' +
          '<div class="form-field">' +
          '<span class="form-label">Residence Type <span class="required-mark">*</span></span>' +
          '<div class="choice-group">' +
          ["House", "Apartment"]
            .map(function (opt) {
              var checked = draft.residenceType === opt;
              return (
                '<label class="choice-card' +
                (checked ? " is-selected" : "") +
                '">' +
                '<input type="radio" name="residenceType" value="' +
                opt +
                '"' +
                (checked ? " checked" : "") +
                " />" +
                "<span>" +
                opt +
                "</span>" +
                "</label>"
              );
            })
            .join("") +
          "</div>" +
          (activeErrors.residenceType
            ? '<span class="field-error">' + esc(activeErrors.residenceType) + "</span>"
            : "") +
          "</div>" +
          '<div class="form-field">' +
          '<span class="form-label">Yard / Outdoor Space <span class="required-mark">*</span></span>' +
          '<div class="choice-group">' +
          ["Yes", "No"]
            .map(function (opt) {
              var checked = draft.hasYard === opt;
              return (
                '<label class="choice-card' +
                (checked ? " is-selected" : "") +
                '">' +
                '<input type="radio" name="hasYard" value="' +
                opt +
                '"' +
                (checked ? " checked" : "") +
                " />" +
                "<span>" +
                opt +
                "</span>" +
                "</label>"
              );
            })
            .join("") +
          "</div>" +
          (activeErrors.hasYard
            ? '<span class="field-error">' + esc(activeErrors.hasYard) + "</span>"
            : "") +
          "</div>" +
          '<div class="form-grid-2">' +
          '<div class="form-field">' +
          '<label class="form-label" for="hours-alone">Hours Pet Will Be Alone Daily <span class="required-mark">*</span></label>' +
          '<select id="hours-alone" name="hoursAlone" class="form-select' +
          (activeErrors.hoursAlone ? " is-invalid" : "") +
          '">' +
          ["0-2 hours", "3-5 hours", "6-8 hours", "8+ hours"]
            .map(function (opt) {
              return (
                '<option value="' +
                opt +
                '"' +
                (draft.hoursAlone === opt ? " selected" : "") +
                ">" +
                opt +
                "</option>"
              );
            })
            .join("") +
          "</select>" +
          "</div>" +
          '<div class="form-field">' +
          '<label class="form-label" for="pet-experience">Experience With Pets <span class="required-mark">*</span></label>' +
          '<select id="pet-experience" name="experience" class="form-select' +
          (activeErrors.experience ? " is-invalid" : "") +
          '">' +
          ["First-time pet parent", "Had pets before", "Experienced owner"]
            .map(function (opt) {
              return (
                '<option value="' +
                opt +
                '"' +
                (draft.experience === opt ? " selected" : "") +
                ">" +
                opt +
                "</option>"
              );
            })
            .join("") +
          "</select>" +
          "</div>" +
          "</div>" +
          "</div>" +
          '<div class="form-actions">' +
          '<button type="button" id="step-2-back-btn" class="btn btn-secondary">&larr; Back</button>' +
          '<button type="submit" id="step-2-next-btn" class="btn btn-primary">Next &rarr;</button>' +
          "</div>" +
          "</form>";
      } else if (draft.step === 3) {
        stepContentHtml =
          '<div>' +
          '<h2 class="form-section-title">Review Application</h2>' +
          '<p class="form-section-desc">Please verify your details before submitting your adoption request for ' +
          esc(selectedPet.name) +
          ".</p>" +
          '<div class="review-block">' +
          '<div class="review-block-head"><h3 class="review-block-title">Selected Pet</h3><span class="pet-fee-pill">' +
          esc(selectedPet.fee) +
          "</span></div>" +
          '<dl class="review-dl">' +
          "<div><dt>Pet Name</dt><dd>" +
          esc(selectedPet.name) +
          "</dd></div>" +
          "<div><dt>Breed</dt><dd>" +
          esc(selectedPet.breed) +
          "</dd></div>" +
          "<div><dt>Shelter Hub</dt><dd>" +
          esc(selectedPet.location) +
          "</dd></div>" +
          "<div><dt>Adoption Fee</dt><dd>" +
          esc(selectedPet.fee) +
          "</dd></div>" +
          "</dl>" +
          "</div>" +
          '<div class="review-block">' +
          '<div class="review-block-head"><h3 class="review-block-title">1. Applicant Details</h3><button type="button" class="link-btn" data-edit-step="1">Edit</button></div>' +
          '<dl class="review-dl">' +
          "<div><dt>Full Name</dt><dd>" +
          esc(draft.applicantName) +
          "</dd></div>" +
          "<div><dt>Email</dt><dd>" +
          esc(draft.applicantEmail) +
          "</dd></div>" +
          "<div><dt>Phone</dt><dd>" +
          esc(draft.applicantPhone) +
          "</dd></div>" +
          "</dl>" +
          "</div>" +
          '<div class="review-block">' +
          '<div class="review-block-head"><h3 class="review-block-title">2. Home & Lifestyle</h3><button type="button" class="link-btn" data-edit-step="2">Edit</button></div>' +
          '<dl class="review-dl">' +
          "<div><dt>Residence Type</dt><dd>" +
          esc(draft.residenceType) +
          "</dd></div>" +
          "<div><dt>Yard / Outdoor Space</dt><dd>" +
          esc(draft.hasYard) +
          "</dd></div>" +
          "<div><dt>Hours Alone Daily</dt><dd>" +
          esc(draft.hoursAlone) +
          "</dd></div>" +
          "<div><dt>Pet Experience</dt><dd>" +
          esc(draft.experience) +
          "</dd></div>" +
          "</dl>" +
          "</div>" +
          '<div class="form-actions">' +
          '<button type="button" id="step-3-back-btn" class="btn btn-secondary">&larr; Back</button>' +
          '<button type="button" id="submit-application-btn" class="btn btn-primary">Submit Application</button>' +
          "</div>" +
          "</div>";
      } else {
        var confirmed = draft.confirmedApp || {
          id: "PH-2026-0001",
          petId: selectedPet.id,
          petName: selectedPet.name,
          petFee: selectedPet.fee
        };
        stepContentHtml =
          '<div class="confirmation-card" role="status" aria-live="polite">' +
          '<div class="confirm-icon-circle">' +
          '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<polyline points="20 6 9 17 4 12"></polyline>' +
          "</svg>" +
          "</div>" +
          '<h2 class="confirm-heading">Application sent!</h2>' +
          '<p style="margin:0;color:var(--color-navy-muted);max-width:46ch;margin-inline:auto;">Thank you, ' +
          esc(draft.applicantName || "Adopter") +
          ". Our Islamabad adoption coordinator has received your application for <strong>" +
          esc(confirmed.petName) +
          "</strong>.</p>" +
          '<div class="confirm-ref-badge">Reference ID: ' +
          esc(confirmed.id) +
          "</div>" +
          '<p style="margin:0;font-size:0.9rem;color:var(--color-navy-muted);">Next milestone: Shelter review within 24–48 hours, followed by a visit schedule.</p>' +
          '<div class="confirm-actions">' +
          '<button type="button" id="view-my-applications-btn" class="btn btn-teal">View my applications</button>' +
          '<button type="button" id="new-application-btn" class="btn btn-secondary">Apply for Another Pet</button>' +
          "</div>" +
          "</div>";
      }

      main.innerHTML =
        '<div class="container">' +
        PawHome.ui.renderHussainPagesStrip("adopt") +
        '<div class="page-hero">' +
        '<span class="page-eyebrow">Adoption Application</span>' +
        '<h1 class="page-title">Apply to Adopt ' +
        esc(selectedPet.name) +
        "</h1>" +
        '<p class="page-subtitle">Complete the 3-step application to reserve a meet-and-greet with our Islamabad & Rawalpindi shelter team.</p>' +
        "</div>" +
        renderStepper(draft.step) +
        '<div class="adopt-layout">' +
        '<section class="card card-body" aria-label="Adoption Application Form">' +
        stepContentHtml +
        "</section>" +
        renderPetSummaryCard(selectedPet) +
        "</div>" +
        "</div>";

      PawHome.ui.bindStripEvents(main);
      bindAdoptEvents();
    }

    function bindAdoptEvents() {
      var selector = document.getElementById("adopt-pet-selector");
      if (selector) {
        selector.addEventListener("change", function () {
          draft.petId = selector.value;
          if (draft.step === 4) {
            draft.step = 1;
            draft.confirmedApp = null;
          }
          PawHome.store.saveDraft(draft);
          PawHome.router.updateQuery({ pet: draft.petId });
          paint();
        });
      }

      var form1 = document.getElementById("adopt-step-1-form");
      if (form1) {
        var nameInput = document.getElementById("applicant-name");
        var emailInput = document.getElementById("applicant-email");
        var phoneInput = document.getElementById("applicant-phone");

        [nameInput, emailInput, phoneInput].forEach(function (inp) {
          inp.addEventListener("input", function () {
            draft[inp.name] = inp.value;
            PawHome.store.saveDraft(draft);
            if (activeErrors[inp.name]) {
              delete activeErrors[inp.name];
              inp.classList.remove("is-invalid");
              inp.setAttribute("aria-invalid", "false");
              var errEl = inp.parentNode.querySelector(".field-error");
              if (errEl) errEl.remove();
            }
          });
        });

        form1.addEventListener("submit", function (e) {
          e.preventDefault();
          draft.applicantName = nameInput.value;
          draft.applicantEmail = emailInput.value;
          draft.applicantPhone = phoneInput.value;

          activeErrors = validateStep1(draft);
          if (Object.keys(activeErrors).length > 0) {
            PawHome.store.saveDraft(draft);
            paint();
            var firstInvalid = document.querySelector(".form-input.is-invalid");
            if (firstInvalid) firstInvalid.focus();
            return;
          }

          draft.step = 2;
          PawHome.store.saveDraft(draft);
          paint();
        });
      }

      var form2 = document.getElementById("adopt-step-2-form");
      if (form2) {
        form2.querySelectorAll('input[type="radio"]').forEach(function (radio) {
          radio.addEventListener("change", function () {
            draft[radio.name] = radio.value;
            PawHome.store.saveDraft(draft);
            paint();
          });
        });

        var hoursSelect = document.getElementById("hours-alone");
        var expSelect = document.getElementById("pet-experience");
        [hoursSelect, expSelect].forEach(function (sel) {
          sel.addEventListener("change", function () {
            draft[sel.name] = sel.value;
            PawHome.store.saveDraft(draft);
          });
        });

        document.getElementById("step-2-back-btn").addEventListener("click", function () {
          activeErrors = {};
          draft.step = 1;
          PawHome.store.saveDraft(draft);
          paint();
        });

        form2.addEventListener("submit", function (e) {
          e.preventDefault();
          draft.hoursAlone = hoursSelect.value;
          draft.experience = expSelect.value;
          activeErrors = validateStep2(draft);
          if (Object.keys(activeErrors).length > 0) {
            paint();
            return;
          }
          draft.step = 3;
          PawHome.store.saveDraft(draft);
          paint();
        });
      }

      var back3 = document.getElementById("step-3-back-btn");
      if (back3) {
        back3.addEventListener("click", function () {
          draft.step = 2;
          PawHome.store.saveDraft(draft);
          paint();
        });
      }

      main.querySelectorAll("[data-edit-step]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          draft.step = parseInt(btn.getAttribute("data-edit-step"), 10);
          PawHome.store.saveDraft(draft);
          paint();
        });
      });

      var submitBtn = document.getElementById("submit-application-btn");
      if (submitBtn) {
        submitBtn.addEventListener("click", function () {
          var savedApp = PawHome.store.addApplication({
            petId: selectedPet.id,
            applicantName: draft.applicantName.trim(),
            applicantEmail: draft.applicantEmail.trim(),
            applicantPhone: draft.applicantPhone.trim(),
            residenceType: draft.residenceType,
            hasYard: draft.hasYard,
            hoursAlone: draft.hoursAlone,
            experience: draft.experience
          });

          draft.confirmedApp = savedApp;
          draft.step = 4;
          PawHome.store.saveDraft(draft);
          PawHome.ui.renderHeader("adopt");
          paint();
          PawHome.ui.showToast("Application " + savedApp.id + " submitted!");
        });
      }

      var viewAppsBtn = document.getElementById("view-my-applications-btn");
      if (viewAppsBtn) {
        viewAppsBtn.addEventListener("click", function () {
          if (draft.confirmedApp) {
            PawHome.store.addApplication(draft.confirmedApp);
          }
          PawHome.store.resetDraft(selectedPet.id);
          PawHome.router.navigate("applications");
        });
      }

      var newAppBtn = document.getElementById("new-application-btn");
      if (newAppBtn) {
        newAppBtn.addEventListener("click", function () {
          draft = PawHome.store.resetDraft(selectedPet.id);
          activeErrors = {};
          paint();
        });
      }
    }

    paint();
  }

  PawHome.pages = PawHome.pages || {};
  PawHome.pages.adopt = renderAdoptPage;
})(window);
