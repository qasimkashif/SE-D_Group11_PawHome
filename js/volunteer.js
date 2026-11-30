/* ==========================================================================
   Paw Home - Volunteer Page Script (js/volunteer.js)
   ==========================================================================
   Handles:
     1. Rendering the 4 volunteer roles from the VOLUNTEER_ROLES array
     2. Clicking a role card pre-selects that role in the signup form
     3. Validating Name, Email, Phone, City, Role, Availability, and Notes
     4. Live 0/250 character counter on the motivation textarea
     5. Saving, displaying, and withdrawing applications in localStorage
        under 'ph_volunteers' using storage.js helpers (getItem, setItem, removeItem)
   ========================================================================== */

(function () {
  var VOLUNTEERS_KEY = "ph_volunteers";
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MIN_NOTES_LENGTH = 15;
  var MAX_NOTES_LENGTH = 250;
  var NOTES_WARN_AT = 220;

  // 4 volunteer opportunities across Islamabad, Rawalpindi, and Lahore
  var VOLUNTEER_ROLES = [
    {
      code: "CARE",
      title: "Shelter Care Helper",
      schedule: "3 - 4 hrs / week",
      area: "Sectors F-7 & G-9",
      summary: "Help shelter staff with morning feeding, fresh water bowls, gentle grooming, and playtime.",
      ariaLabel: "Shelter Care Helper role badge"
    },
    {
      code: "FOST",
      title: "Foster Parent",
      schedule: "2 - 4 weeks",
      area: "Islamabad & Rawalpindi",
      summary: "Offer a calm indoor space for recovering kittens, puppies, or shy rescues before adoption.",
      ariaLabel: "Foster Parent role badge"
    },
    {
      code: "RIDE",
      title: "Pet Transport Volunteer",
      schedule: "On-call / Weekends",
      area: "Twin Cities & Lahore",
      summary: "Drive secured pet carriers safely between partner shelters, local vet clinics, and meetups.",
      ariaLabel: "Pet Transport Volunteer role badge"
    },
    {
      code: "HOME",
      title: "Home Visit Coordinator",
      schedule: "1 - 2 visits / week",
      area: "All Islamabad Sectors",
      summary: "Check balcony netting, garden gates, and indoor comfort to help match families safely.",
      ariaLabel: "Home Visit Coordinator role badge"
    }
  ];

  var selectedRoleTitle = "";

  /**
   * Reads saved volunteer applications array safely from localStorage ('ph_volunteers').
   * Returns [] if missing or corrupted.
   */
  function loadVolunteers() {
    var stored = typeof getItem === "function" ? getItem(VOLUNTEERS_KEY, []) : [];
    return Array.isArray(stored) ? stored : [];
  }

  /**
   * Saves the volunteer applications array under 'ph_volunteers'.
   */
  function saveVolunteers(list) {
    if (typeof setItem === "function") {
      setItem(VOLUNTEERS_KEY, list);
    }
  }

  /**
   * Renders the 4 role cards into #volunteer-roles-grid and highlights the chosen role.
   */
  function renderRoles() {
    var gridEl = document.getElementById("volunteer-roles-grid");
    if (!gridEl) {
      return;
    }

    gridEl.innerHTML = VOLUNTEER_ROLES.map(function (role) {
      var isSelected = selectedRoleTitle === role.title;

      return (
        '<div class="col-12 col-sm-6 col-lg-3">' +
        '<article class="paw-card vol-role-card' +
        (isSelected ? " is-selected" : "") +
        '">' +
        '<div class="paw-card-body">' +
        '<div class="vol-role-badge-block" role="img" aria-label="' +
        role.ariaLabel +
        '">' +
        role.code +
        "</div>" +
        '<span class="paw-badge paw-badge-teal align-self-start mb-2">' +
        role.schedule +
        "</span>" +
        '<h3 class="paw-card-title">' +
        role.title +
        "</h3>" +
        '<p class="paw-card-meta">' +
        role.area +
        "</p>" +
        '<p class="mb-3">' +
        role.summary +
        "</p>" +
        '<button type="button" class="' +
        (isSelected ? "btn-paw" : "btn-paw-outline") +
        ' vol-role-btn mt-auto" data-choose-role="' +
        role.title +
        '">' +
        (isSelected ? "Selected Role" : "Choose This Role") +
        "</button>" +
        "</div>" +
        "</article>" +
        "</div>"
      );
    }).join("");

    // Bind role selection buttons
    var buttons = gridEl.querySelectorAll("[data-choose-role]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var roleTitle = btn.getAttribute("data-choose-role") || "";
        selectRoleFromCard(roleTitle);
      });
    });
  }

  /**
   * Pre-selects a role in the signup form and moves focus smoothly to the form.
   */
  function selectRoleFromCard(roleTitle) {
    selectedRoleTitle = roleTitle;
    renderRoles();

    var roleSelect = document.getElementById("vol-role");
    var nameInput = document.getElementById("vol-name");
    var roleErrorEl = document.getElementById("vol-role-error");

    if (roleSelect) {
      roleSelect.value = roleTitle;
      roleSelect.classList.remove("vol-invalid");
      roleSelect.removeAttribute("aria-invalid");
    }
    if (roleErrorEl) {
      roleErrorEl.textContent = "";
    }
    if (nameInput) {
      nameInput.scrollIntoView({ behavior: "smooth", block: "center" });
      nameInput.focus();
    }
  }

  /**
   * Renders saved volunteer applications safely using textContent (prevents HTML injection).
   */
  function renderSavedVolunteers() {
    var listEl = document.getElementById("volunteer-saved-list");
    var countEl = document.getElementById("vol-saved-count");
    var clearBtn = document.getElementById("vol-clear-all-btn");

    if (!listEl) {
      return;
    }

    var volunteers = loadVolunteers();

    if (countEl) {
      countEl.textContent = String(volunteers.length);
    }

    if (clearBtn) {
      clearBtn.classList.toggle("d-none", volunteers.length === 0);
    }

    listEl.innerHTML = "";

    if (volunteers.length === 0) {
      var emptyBox = document.createElement("div");
      emptyBox.className = "vol-empty-state";
      emptyBox.textContent = "No saved applications yet. Submit the form to join our volunteer roster.";
      listEl.appendChild(emptyBox);
      return;
    }

    volunteers.forEach(function (entry) {
      var card = document.createElement("div");
      card.className = "vol-saved-item";

      var nameEl = document.createElement("p");
      nameEl.className = "vol-saved-name";
      nameEl.textContent = entry.name + " (" + entry.city + ")";

      var metaEl = document.createElement("p");
      metaEl.className = "vol-saved-meta";
      metaEl.textContent = entry.role + " - " + entry.availability;

      var footerRow = document.createElement("div");
      footerRow.className = "d-flex justify-content-between align-items-center gap-2";

      var dateEl = document.createElement("span");
      dateEl.className = "small text-muted";
      dateEl.textContent = "Applied: " + entry.appliedDate;

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "vol-remove-btn";
      removeBtn.textContent = "Withdraw";
      removeBtn.setAttribute("aria-label", "Withdraw application for " + entry.name);
      removeBtn.addEventListener("click", function () {
        removeVolunteerById(entry.id);
      });

      footerRow.appendChild(dateEl);
      footerRow.appendChild(removeBtn);

      card.appendChild(nameEl);
      card.appendChild(metaEl);
      card.appendChild(footerRow);
      listEl.appendChild(card);
    });
  }

  /**
   * Removes one volunteer application by ID from localStorage ('ph_volunteers').
   */
  function removeVolunteerById(id) {
    var updated = loadVolunteers().filter(function (entry) {
      return entry.id !== id;
    });
    saveVolunteers(updated);
    renderSavedVolunteers();
  }

  /**
   * Field validation helpers returning an error string or "".
   */
  function validateName(value) {
    if (value.trim().length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
    return "";
  }

  function validateEmail(value) {
    if (!EMAIL_REGEX.test(value.trim())) {
      return "Please enter a valid email address (e.g. name@example.com).";
    }
    return "";
  }

  function validatePhone(value) {
    var digitsOnly = value.replace(/[\s\-()+]/g, "");
    if (!/^\d{10,13}$/.test(digitsOnly)) {
      return "Please enter a valid phone number (10 to 13 digits).";
    }
    return "";
  }

  function validateRequiredSelect(value, label) {
    if (value.trim() === "") {
      return "Please select " + label + ".";
    }
    return "";
  }

  function validateNotes(value) {
    var trimmed = value.trim();
    if (trimmed.length < MIN_NOTES_LENGTH) {
      return (
        "Please write at least " +
        MIN_NOTES_LENGTH +
        " characters (" +
        trimmed.length +
        "/" +
        MIN_NOTES_LENGTH +
        ")."
      );
    }
    if (trimmed.length > MAX_NOTES_LENGTH) {
      return "Notes cannot exceed " + MAX_NOTES_LENGTH + " characters.";
    }
    return "";
  }

  /**
   * Shows or clears a single field's error state.
   */
  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      errorEl.textContent = message;
      inputEl.classList.add("vol-invalid");
      inputEl.setAttribute("aria-invalid", "true");
    } else {
      errorEl.textContent = "";
      inputEl.classList.remove("vol-invalid");
      inputEl.removeAttribute("aria-invalid");
    }
  }

  /**
   * Updates the 0/250 character counter for the motivation textarea.
   */
  function updateNotesCounter(notesInput, counterEl) {
    if (!notesInput || !counterEl) {
      return;
    }
    var count = notesInput.value.length;
    counterEl.textContent = count + "/" + MAX_NOTES_LENGTH;
    counterEl.classList.toggle("is-limit-near", count >= NOTES_WARN_AT);
  }

  /**
   * Sets up form validation, live error clearing, and submission handling.
   */
  function setupVolunteerForm() {
    var form = document.getElementById("volunteer-form");
    var nameInput = document.getElementById("vol-name");
    var emailInput = document.getElementById("vol-email");
    var phoneInput = document.getElementById("vol-phone");
    var citySelect = document.getElementById("vol-city");
    var roleSelect = document.getElementById("vol-role");
    var availSelect = document.getElementById("vol-availability");
    var notesInput = document.getElementById("vol-notes");

    var nameError = document.getElementById("vol-name-error");
    var emailError = document.getElementById("vol-email-error");
    var phoneError = document.getElementById("vol-phone-error");
    var cityError = document.getElementById("vol-city-error");
    var roleError = document.getElementById("vol-role-error");
    var availError = document.getElementById("vol-availability-error");
    var notesError = document.getElementById("vol-notes-error");
    var counterEl = document.getElementById("vol-notes-counter");
    var successBox = document.getElementById("volunteer-success");
    var clearAllBtn = document.getElementById("vol-clear-all-btn");

    if (!form) {
      return;
    }

    // Clear individual errors as soon as the user fixes a field
    nameInput.addEventListener("input", function () {
      if (validateName(nameInput.value) === "") {
        setFieldError(nameInput, nameError, "");
      }
    });

    emailInput.addEventListener("input", function () {
      if (validateEmail(emailInput.value) === "") {
        setFieldError(emailInput, emailError, "");
      }
    });

    phoneInput.addEventListener("input", function () {
      if (validatePhone(phoneInput.value) === "") {
        setFieldError(phoneInput, phoneError, "");
      }
    });

    citySelect.addEventListener("change", function () {
      setFieldError(citySelect, cityError, validateRequiredSelect(citySelect.value, "a city"));
    });

    roleSelect.addEventListener("change", function () {
      selectedRoleTitle = roleSelect.value;
      renderRoles();
      setFieldError(roleSelect, roleError, validateRequiredSelect(roleSelect.value, "a role"));
    });

    availSelect.addEventListener("change", function () {
      setFieldError(
        availSelect,
        availError,
        validateRequiredSelect(availSelect.value, "your availability")
      );
    });

    notesInput.addEventListener("input", function () {
      updateNotesCounter(notesInput, counterEl);
      if (validateNotes(notesInput.value) === "") {
        setFieldError(notesInput, notesError, "");
      }
    });

    // Clear all saved applications button
    if (clearAllBtn) {
      clearAllBtn.addEventListener("click", function () {
        if (typeof removeItem === "function") {
          removeItem(VOLUNTEERS_KEY);
        }
        renderSavedVolunteers();
      });
    }

    // Handle form submission
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (successBox) {
        successBox.classList.add("d-none");
        successBox.textContent = "";
      }

      var errName = validateName(nameInput.value);
      var errEmail = validateEmail(emailInput.value);
      var errPhone = validatePhone(phoneInput.value);
      var errCity = validateRequiredSelect(citySelect.value, "a city");
      var errRole = validateRequiredSelect(roleSelect.value, "a role");
      var errAvail = validateRequiredSelect(availSelect.value, "your availability");
      var errNotes = validateNotes(notesInput.value);

      setFieldError(nameInput, nameError, errName);
      setFieldError(emailInput, emailError, errEmail);
      setFieldError(phoneInput, phoneError, errPhone);
      setFieldError(citySelect, cityError, errCity);
      setFieldError(roleSelect, roleError, errRole);
      setFieldError(availSelect, availError, errAvail);
      setFieldError(notesInput, notesError, errNotes);

      var firstInvalid = form.querySelector(".vol-invalid");
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Build application object and save to localStorage ('ph_volunteers')
      var newVolunteer = {
        id: "vol-" + Date.now(),
        name: nameInput.value.trim(),
        city: citySelect.value,
        role: roleSelect.value,
        availability: availSelect.value,
        appliedDate: new Date().toLocaleDateString("en-PK", {
          year: "numeric",
          month: "short",
          day: "numeric"
        })
      };

      var list = loadVolunteers();
      list.unshift(newVolunteer);
      saveVolunteers(list);

      if (successBox) {
        successBox.textContent =
          "Thank you, " +
          newVolunteer.name +
          "! Your application for " +
          newVolunteer.role +
          " (" +
          newVolunteer.city +
          ") has been saved.";
        successBox.classList.remove("d-none");
      }

      form.reset();
      selectedRoleTitle = "";
      renderRoles();
      updateNotesCounter(notesInput, counterEl);
      renderSavedVolunteers();
    });
  }

  /**
   * Initializes roles, saved applications list, and signup form on page load.
   */
  function initVolunteerPage() {
    renderRoles();
    renderSavedVolunteers();
    setupVolunteerForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVolunteerPage);
  } else {
    initVolunteerPage();
  }
})();
