/* ==========================================================================
   Paw Home - Contact Page Script (js/contact.js)
   ==========================================================================
   Handles:
     1. Live validation on input & submit (Name, Email regex, Subject, Message 20-300)
     2. Inline error messages & red outlines only for touched fields (or on submit)
     3. Disabling "Send Message" until all fields are valid
     4. Live "0/300" message counter (turns red at 270+ characters)
     5. Saving/restoring drafts in localStorage ('ph_contact_draft') via storage.js
     6. Opening & filling the Bootstrap success modal on valid submit and
        returning focus to the Name field when the modal closes
   ========================================================================== */

(function () {
  var DRAFT_KEY = "ph_contact_draft";
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MIN_MESSAGE_LENGTH = 20;
  var MAX_MESSAGE_LENGTH = 300;
  var COUNTER_WARN_AT = 270;

  // Tracks which fields the user has interacted with so errors don't show prematurely
  var touched = {
    name: false,
    email: false,
    subject: false,
    message: false
  };

  /**
   * Validates the Name field (required after trimming).
   * @param {string} value
   * @returns {string} Error message, or empty string if valid.
   */
  function validateName(value) {
    if (value.trim().length === 0) {
      return "Please enter your name.";
    }
    return "";
  }

  /**
   * Validates the Email field using a standard email regex.
   * @param {string} value
   * @returns {string} Error message, or empty string if valid.
   */
  function validateEmail(value) {
    if (!EMAIL_REGEX.test(value.trim())) {
      return "Please enter a valid email address (e.g. name@example.com).";
    }
    return "";
  }

  /**
   * Validates that a Subject option has been chosen.
   * @param {string} value
   * @returns {string} Error message, or empty string if valid.
   */
  function validateSubject(value) {
    if (value.trim() === "") {
      return "Please choose a subject.";
    }
    return "";
  }

  /**
   * Validates Message length (20 to 300 characters after trimming).
   * Rejects messages made only of spaces because trimmed.length will be 0.
   * @param {string} value
   * @returns {string} Error message, or empty string if valid.
   */
  function validateMessage(value) {
    var trimmed = value.trim();
    if (trimmed.length === 0) {
      return "Please enter a message (spaces only are not allowed).";
    }
    if (trimmed.length < MIN_MESSAGE_LENGTH) {
      return (
        "Message must be at least " +
        MIN_MESSAGE_LENGTH +
        " characters after trimming (" +
        trimmed.length +
        "/" +
        MIN_MESSAGE_LENGTH +
        ")."
      );
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      return "Message cannot exceed " + MAX_MESSAGE_LENGTH + " characters.";
    }
    return "";
  }

  /**
   * Applies or clears inline error text and red border for a single field.
   */
  function renderFieldError(inputEl, errorEl, errorMessage, isTouched) {
    var shouldShowError = isTouched && errorMessage !== "";

    if (shouldShowError) {
      errorEl.textContent = errorMessage;
      inputEl.classList.add("contact-invalid");
      inputEl.setAttribute("aria-invalid", "true");
    } else {
      errorEl.textContent = "";
      inputEl.classList.remove("contact-invalid");
      inputEl.removeAttribute("aria-invalid");
    }
  }

  /**
   * Updates the "0/300" message character counter and turns it red at 270+.
   */
  function updateCounter(messageInput, counterEl) {
    if (!messageInput || !counterEl) {
      return;
    }
    var count = messageInput.value.length;
    counterEl.textContent = count + "/" + MAX_MESSAGE_LENGTH;
    counterEl.classList.toggle("is-limit-near", count >= COUNTER_WARN_AT);
  }

  /**
   * Evaluates all 4 fields, updates inline errors for touched fields,
   * and enables/disables the "Send Message" button.
   * @returns {boolean} True when the entire form is valid.
   */
  function updateFormState(elements) {
    var nameError = validateName(elements.nameInput.value);
    var emailError = validateEmail(elements.emailInput.value);
    var subjectError = validateSubject(elements.subjectSelect.value);
    var messageError = validateMessage(elements.messageInput.value);

    renderFieldError(elements.nameInput, elements.nameErrorEl, nameError, touched.name);
    renderFieldError(elements.emailInput, elements.emailErrorEl, emailError, touched.email);
    renderFieldError(
      elements.subjectSelect,
      elements.subjectErrorEl,
      subjectError,
      touched.subject
    );
    renderFieldError(
      elements.messageInput,
      elements.messageErrorEl,
      messageError,
      touched.message
    );

    var isAllValid =
      nameError === "" &&
      emailError === "" &&
      subjectError === "" &&
      messageError === "";

    elements.sendBtn.disabled = !isAllValid;
    return isAllValid;
  }

  /**
   * Saves the current field values as JSON under 'ph_contact_draft'
   * and shows a small "Draft saved" status message.
   */
  function saveDraft(elements) {
    var draft = {
      name: elements.nameInput.value,
      email: elements.emailInput.value,
      subject: elements.subjectSelect.value,
      message: elements.messageInput.value
    };

    if (typeof setItem === "function") {
      setItem(DRAFT_KEY, draft);
    }

    if (elements.draftStatusEl) {
      elements.draftStatusEl.textContent = "Draft saved";
    }
  }

  /**
   * Checks whether a saved subject matches one of the <select> options.
   */
  function isValidSubjectOption(selectEl, value) {
    for (var i = 0; i < selectEl.options.length; i += 1) {
      if (selectEl.options[i].value === value) {
        return true;
      }
    }
    return false;
  }

  /**
   * Restores 'ph_contact_draft' from localStorage on page load.
   * Ignores corrupted or non-object data and resets it to an empty draft.
   */
  function restoreDraft(elements) {
    var stored = typeof getItem === "function" ? getItem(DRAFT_KEY, null) : null;

    // Ignore missing or unexpected shapes (storage.js already guards invalid JSON)
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
      if (stored !== null && typeof removeItem === "function") {
        removeItem(DRAFT_KEY);
      }
      return;
    }

    var hasContent = false;

    if (typeof stored.name === "string" && stored.name !== "") {
      elements.nameInput.value = stored.name;
      touched.name = true;
      hasContent = true;
    }

    if (typeof stored.email === "string" && stored.email !== "") {
      elements.emailInput.value = stored.email;
      touched.email = true;
      hasContent = true;
    }

    if (
      typeof stored.subject === "string" &&
      stored.subject !== "" &&
      isValidSubjectOption(elements.subjectSelect, stored.subject)
    ) {
      elements.subjectSelect.value = stored.subject;
      touched.subject = true;
      hasContent = true;
    }

    if (typeof stored.message === "string" && stored.message !== "") {
      elements.messageInput.value = stored.message.slice(0, MAX_MESSAGE_LENGTH);
      touched.message = true;
      hasContent = true;
    }

    if (hasContent && elements.draftStatusEl) {
      elements.draftStatusEl.textContent = "Draft saved";
    }
  }

  /**
   * Fills and displays the Bootstrap success modal, then clears form and draft.
   */
  function handleValidSubmit(elements) {
    if (elements.modalTitleEl) {
      elements.modalTitleEl.textContent = "Message Sent";
    }
    if (elements.modalBodyEl) {
      elements.modalBodyEl.textContent = "Message sent! We reply within 2 days.";
    }

    // Open the Bootstrap modal (front-end simulation only; nothing is sent anywhere)
    if (
      elements.modalEl &&
      typeof window.bootstrap !== "undefined" &&
      window.bootstrap.Modal
    ) {
      window.bootstrap.Modal.getOrCreateInstance(elements.modalEl).show();
    }

    // Reset form fields, touched flags, counter, validation state, and saved draft
    elements.form.reset();
    touched.name = false;
    touched.email = false;
    touched.subject = false;
    touched.message = false;

    if (typeof removeItem === "function") {
      removeItem(DRAFT_KEY);
    }
    if (elements.draftStatusEl) {
      elements.draftStatusEl.textContent = "";
    }

    updateCounter(elements.messageInput, elements.counterEl);
    updateFormState(elements);
  }

  /**
   * Initializes all Contact Page DOM references and event listeners.
   */
  function initContactPage() {
    var elements = {
      form: document.getElementById("contact-form"),
      nameInput: document.getElementById("contact-name"),
      emailInput: document.getElementById("contact-email"),
      subjectSelect: document.getElementById("contact-subject"),
      messageInput: document.getElementById("contact-message"),
      nameErrorEl: document.getElementById("contact-name-error"),
      emailErrorEl: document.getElementById("contact-email-error"),
      subjectErrorEl: document.getElementById("contact-subject-error"),
      messageErrorEl: document.getElementById("contact-message-error"),
      counterEl: document.getElementById("contact-message-counter"),
      draftStatusEl: document.getElementById("contact-draft-status"),
      sendBtn: document.getElementById("send-message-btn"),
      modalEl: document.getElementById("contactSuccessModal"),
      modalTitleEl: document.getElementById("contactSuccessModalLabel"),
      modalBodyEl: document.getElementById("contactSuccessModalBody")
    };

    if (
      !elements.form ||
      !elements.nameInput ||
      !elements.emailInput ||
      !elements.subjectSelect ||
      !elements.messageInput ||
      !elements.sendBtn
    ) {
      return;
    }

    // 1. Restore any saved draft, then sync counter & button state
    restoreDraft(elements);
    updateCounter(elements.messageInput, elements.counterEl);
    updateFormState(elements);

    // 2. Listen to input/change/blur on each field
    var fieldMap = [
      { key: "name", el: elements.nameInput },
      { key: "email", el: elements.emailInput },
      { key: "subject", el: elements.subjectSelect },
      { key: "message", el: elements.messageInput }
    ];

    fieldMap.forEach(function (field) {
      field.el.addEventListener("input", function () {
        touched[field.key] = true;
        if (field.key === "message") {
          updateCounter(elements.messageInput, elements.counterEl);
        }
        saveDraft(elements);
        updateFormState(elements);
      });

      field.el.addEventListener("change", function () {
        touched[field.key] = true;
        saveDraft(elements);
        updateFormState(elements);
      });

      field.el.addEventListener("blur", function () {
        touched[field.key] = true;
        updateFormState(elements);
      });
    });

    // 3. Validate all fields on submit
    elements.form.addEventListener("submit", function (event) {
      event.preventDefault();

      touched.name = true;
      touched.email = true;
      touched.subject = true;
      touched.message = true;

      var isValid = updateFormState(elements);
      if (!isValid) {
        var firstInvalid = elements.form.querySelector(".contact-invalid");
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      handleValidSubmit(elements);
    });

    // 4. Return focus to the Name field when the success modal closes
    if (elements.modalEl) {
      elements.modalEl.addEventListener("hidden.bs.modal", function () {
        elements.nameInput.focus();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initContactPage);
  } else {
    initContactPage();
  }
})();
