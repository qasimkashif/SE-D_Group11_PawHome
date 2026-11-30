/* ==========================================================================
   Paw Home - Volunteer Page Script (js/volunteer.js)
   ==========================================================================
   1. Renders 3 role cards from ROLES = [{ name, description, time }]
   2. Clicking a role card selects that role in the Role dropdown
   3. Validates Name, Email, Phone (03XX-XXXXXXX), Role, and Mon-Sun days
   4. Prevents duplicate sign-ups by checking existing emails in ph_volunteers
   5. Saves valid sign-ups into localStorage key 'ph_volunteers' via storage.js
      and resets corrupted or missing JSON back to []
   ========================================================================== */

(function () {
  var STORAGE_KEY = "ph_volunteers";
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_REGEX = /^03\d{2}-\d{7}$/;

  // 3 volunteer roles shown as clickable cards
  var ROLES = [
    {
      name: "Dog walker",
      description: "Walk rescued dogs on safe leashes around Islamabad shelter trails and parks.",
      time: "3 hrs / week"
    },
    {
      name: "Foster home",
      description: "Provide a quiet indoor space for recovering puppies, kittens, or shy pets.",
      time: "2 - 4 weeks"
    },
    {
      name: "Event helper",
      description: "Welcome visitors and help set up weekend adoption drives in Sectors F-6 and F-7.",
      time: "Weekends"
    }
  ];

  var selectedRole = "";

  /**
   * Reads ph_volunteers safely from localStorage via storage.js.
   * If missing or corrupted (not an array), resets ph_volunteers to [].
   * @returns {Array}
   */
  function loadVolunteers() {
    var stored = typeof getItem === "function" ? getItem(STORAGE_KEY, null) : null;

    if (!Array.isArray(stored)) {
      if (typeof setItem === "function") {
        setItem(STORAGE_KEY, []);
      }
      return [];
    }

    // Keep only valid volunteer entry objects with an email string
    var cleanList = stored.filter(function (entry) {
      return entry && typeof entry === "object" && typeof entry.email === "string";
    });

    if (cleanList.length !== stored.length && typeof setItem === "function") {
      setItem(STORAGE_KEY, cleanList);
    }

    return cleanList;
  }

  /**
   * Renders the 3 role cards from ROLES into #role-cards.
   * Clicking or pressing Enter/Space on a card selects that role in the dropdown.
   */
  function renderRoleCards() {
    var container = document.getElementById("role-cards");
    if (!container) {
      return;
    }

    container.innerHTML = ROLES.map(function (role, index) {
      var isSelected = selectedRole === role.name;

      return (
        '<div class="col-12 col-md-4">' +
        '<article class="paw-card vol-role-card' +
        (isSelected ? " is-selected" : "") +
        '" tabindex="0" role="button" aria-pressed="' +
        String(isSelected) +
        '" data-role-name="' +
        role.name +
        '">' +
        '<div class="paw-card-body">' +
        '<div class="vol-role-badge-block" role="img" aria-label="' +
        role.name +
        ' role badge">0' +
        (index + 1) +
        "</div>" +
        '<span class="paw-badge paw-badge-teal align-self-start mb-2">' +
        role.time +
        "</span>" +
        '<h3 class="paw-card-title">' +
        role.name +
        "</h3>" +
        '<p class="paw-card-meta mb-3">' +
        role.description +
        "</p>" +
        '<p class="vol-role-select-hint">' +
        (isSelected ? "Selected in form" : "Click to select role") +
        "</p>" +
        "</div>" +
        "</article>" +
        "</div>"
      );
    }).join("");

    // Attach click and keyboard (Enter/Space) handlers to each role card
    var cards = container.querySelectorAll(".vol-role-card");
    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        chooseRoleFromCard(card.getAttribute("data-role-name") || "");
      });

      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          chooseRoleFromCard(card.getAttribute("data-role-name") || "");
        }
      });
    });
  }

  /**
   * Updates the Role <select> when a role card is clicked and clears its error.
   */
  function chooseRoleFromCard(roleName) {
    selectedRole = roleName;
    renderRoleCards();

    var roleSelect = document.getElementById("vol-role");
    var roleError = document.getElementById("vol-role-error");

    if (roleSelect) {
      roleSelect.value = roleName;
      clearError(roleSelect, roleError);
      roleSelect.scrollIntoView({ behavior: "smooth", block: "center" });
      roleSelect.focus();
    }
  }

  /**
   * Helper to show an inline error message and red highlight on a field.
   */
  function showError(fieldEl, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message;
    }
    if (fieldEl) {
      fieldEl.classList.add("vol-invalid");
      fieldEl.setAttribute("aria-invalid", "true");
    }
  }

  /**
   * Helper to clear an inline error message and red highlight on a field.
   */
  function clearError(fieldEl, errorEl) {
    if (errorEl) {
      errorEl.textContent = "";
    }
    if (fieldEl) {
      fieldEl.classList.remove("vol-invalid");
      fieldEl.removeAttribute("aria-invalid");
    }
  }

  /**
   * Collects all checked availability days (Mon to Sun).
   * @returns {string[]}
   */
  function getSelectedDays() {
    var checkedBoxes = document.querySelectorAll('input[name="days"]:checked');
    var days = [];
    checkedBoxes.forEach(function (box) {
      days.push(box.value);
    });
    return days;
  }

  /**
   * Hides both duplicate warning and confirmation banners.
   */
  function hideBanners(warningBox, successBox) {
    if (warningBox) {
      warningBox.classList.add("d-none");
      warningBox.textContent = "";
    }
    if (successBox) {
      successBox.classList.add("d-none");
      successBox.textContent = "";
    }
  }

  /**
   * Sets up form validation, live error clearing, duplicate check, and saving.
   */
  function setupForm() {
    var form = document.getElementById("volunteer-form");
    var nameInput = document.getElementById("vol-name");
    var emailInput = document.getElementById("vol-email");
    var phoneInput = document.getElementById("vol-phone");
    var roleSelect = document.getElementById("vol-role");
    var daysFieldset = document.getElementById("vol-days-fieldset");
    var experienceInput = document.getElementById("vol-experience");

    var nameError = document.getElementById("vol-name-error");
    var emailError = document.getElementById("vol-email-error");
    var phoneError = document.getElementById("vol-phone-error");
    var roleError = document.getElementById("vol-role-error");
    var daysError = document.getElementById("vol-days-error");

    var warningBox = document.getElementById("vol-duplicate-warning");
    var successBox = document.getElementById("vol-success-message");

    if (!form) {
      return;
    }

    // Clear errors as soon as each field becomes valid
    nameInput.addEventListener("input", function () {
      if (nameInput.value.trim() !== "") {
        clearError(nameInput, nameError);
      }
    });

    emailInput.addEventListener("input", function () {
      if (EMAIL_REGEX.test(emailInput.value.trim())) {
        clearError(emailInput, emailError);
      }
    });

    phoneInput.addEventListener("input", function () {
      if (PHONE_REGEX.test(phoneInput.value.trim())) {
        clearError(phoneInput, phoneError);
      }
    });

    roleSelect.addEventListener("change", function () {
      selectedRole = roleSelect.value;
      renderRoleCards();
      if (roleSelect.value !== "") {
        clearError(roleSelect, roleError);
      }
    });

    var dayCheckboxes = form.querySelectorAll('input[name="days"]');
    dayCheckboxes.forEach(function (box) {
      box.addEventListener("change", function () {
        if (getSelectedDays().length > 0) {
          clearError(daysFieldset, daysError);
        }
      });
    });

    // Handle Sign Up submit
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      hideBanners(warningBox, successBox);

      var nameVal = nameInput.value.trim();
      var emailVal = emailInput.value.trim();
      var phoneVal = phoneInput.value.trim();
      var roleVal = roleSelect.value.trim();
      var daysVal = getSelectedDays();
      var experienceVal = experienceInput.value.trim();

      var firstInvalidField = null;

      // 1. Validate Name
      if (nameVal === "") {
        showError(nameInput, nameError, "Please enter your name.");
        firstInvalidField = firstInvalidField || nameInput;
      } else {
        clearError(nameInput, nameError);
      }

      // 2. Validate Email
      if (!EMAIL_REGEX.test(emailVal)) {
        showError(emailInput, emailError, "Please enter a valid email address.");
        firstInvalidField = firstInvalidField || emailInput;
      } else {
        clearError(emailInput, emailError);
      }

      // 3. Validate Phone (03XX-XXXXXXX)
      if (!PHONE_REGEX.test(phoneVal)) {
        showError(phoneInput, phoneError, "Please enter phone in format 03XX-XXXXXXX.");
        firstInvalidField = firstInvalidField || phoneInput;
      } else {
        clearError(phoneInput, phoneError);
      }

      // 4. Validate Role
      if (roleVal === "") {
        showError(roleSelect, roleError, "Please select a volunteer role.");
        firstInvalidField = firstInvalidField || roleSelect;
      } else {
        clearError(roleSelect, roleError);
      }

      // 5. Validate at least one day selected
      if (daysVal.length === 0) {
        showError(daysFieldset, daysError, "Select at least one day");
        firstInvalidField = firstInvalidField || dayCheckboxes[0];
      } else {
        clearError(daysFieldset, daysError);
      }

      if (firstInvalidField) {
        firstInvalidField.focus();
        return;
      }

      // 6. Check for duplicate email in ph_volunteers
      var volunteers = loadVolunteers();
      var isDuplicate = volunteers.some(function (entry) {
        return entry.email.toLowerCase() === emailVal.toLowerCase();
      });

      if (isDuplicate) {
        if (warningBox) {
          warningBox.textContent =
            "A volunteer application with " + emailVal + " already exists. Not saved.";
          warningBox.classList.remove("d-none");
        }
        emailInput.focus();
        return;
      }

      // 7. Save {name, email, phone, role, days, experience, date} into ph_volunteers
      var newVolunteer = {
        name: nameVal,
        email: emailVal,
        phone: phoneVal,
        role: roleVal,
        days: daysVal,
        experience: experienceVal,
        date: new Date().toISOString().slice(0, 10)
      };

      volunteers.push(newVolunteer);
      if (typeof setItem === "function") {
        setItem(STORAGE_KEY, volunteers);
      }

      // 8. Show confirmation message and reset the form
      if (successBox) {
        successBox.textContent =
          "Thank you, " +
          newVolunteer.name +
          "! You are signed up as a " +
          newVolunteer.role +
          " (" +
          newVolunteer.days.join(", ") +
          ").";
        successBox.classList.remove("d-none");
      }

      form.reset();
      selectedRole = "";
      renderRoleCards();
    });
  }

  /**
   * Live Impact Calculator:
   * Validates hours (1-40) and weeks (1-52), checks empty/isNaN/range,
   * updates Total hours and Estimated pets helped (floor(totalHours / 4)),
   * and never saves calculator state.
   */
  function setupImpactCalculator() {
    var hoursInput = document.getElementById("calc-hours");
    var weeksInput = document.getElementById("calc-weeks");
    var messageEl = document.getElementById("calc-message");
    var resultsEl = document.getElementById("calc-results");
    var totalHoursEl = document.getElementById("calc-total-hours");
    var petsHelpedEl = document.getElementById("calc-pets-helped");

    if (!hoursInput || !weeksInput || !messageEl || !resultsEl || !totalHoursEl || !petsHelpedEl) {
      return;
    }

    function hideResults(text, isError) {
      resultsEl.classList.add("d-none");
      totalHoursEl.textContent = "";
      petsHelpedEl.textContent = "";
      messageEl.textContent = text;
      messageEl.classList.toggle("is-error", Boolean(isError));
    }

    function updateCalculation() {
      var hoursRaw = hoursInput.value.trim();
      var weeksRaw = weeksInput.value.trim();

      clearError(hoursInput, null);
      clearError(weeksInput, null);

      if (hoursRaw === "" || weeksRaw === "") {
        hideResults("Enter hours per week (1-40) and weeks (1-52) to see your impact.", false);
        return;
      }

      var hours = Number(hoursRaw);
      var weeks = Number(weeksRaw);

      if (isNaN(hours) || hours < 1 || hours > 40) {
        showError(hoursInput, null, "");
        hideResults("Please enter hours per week between 1 and 40.", true);
        return;
      }

      if (isNaN(weeks) || weeks < 1 || weeks > 52) {
        showError(weeksInput, null, "");
        hideResults("Please enter weeks between 1 and 52.", true);
        return;
      }

      var totalHours = hours * weeks;
      var petsHelped = Math.floor(totalHours / 4);

      totalHoursEl.textContent = String(totalHours);
      petsHelpedEl.textContent = String(petsHelped);
      messageEl.textContent = "Your estimated shelter contribution:";
      messageEl.classList.remove("is-error");
      resultsEl.classList.remove("d-none");
    }

    hoursInput.addEventListener("input", updateCalculation);
    weeksInput.addEventListener("input", updateCalculation);
  }

  // Run on page load (and ensure corrupted/missing ph_volunteers resets cleanly)
  function initVolunteerPage() {
    loadVolunteers();
    renderRoleCards();
    setupForm();
    setupImpactCalculator();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVolunteerPage);
  } else {
    initVolunteerPage();
  }
})();
