/* ==========================================================================
   Paw Home - Adoption Events Page Script
   ==========================================================================
   Manages:
     1. Adoption events dataset (4 future community events starting Dec 5)
     2. Live 1-second countdown in the hero banner to the next upcoming event
     3. Event cards showing date, title, location, "Seats left", and RSVP button
     4. Bootstrap modal RSVP form with validation (Name, Email, Guests 1-4,
        preventing overbooking beyond seats left)
     5. Persistent seat counts and RSVP'd events in localStorage via js/storage.js
   ========================================================================== */

(function () {
  var SEATS_STORAGE_KEY = "ph_event_seats";
  var RSVPS_STORAGE_KEY = "ph_event_rsvps";

  // Array of upcoming adoption events (sorted chronologically)
  var ADOPTION_EVENTS = [
    {
      id: "adoption-day-dec-5",
      title: "Adoption Day",
      category: "Featured Event",
      dateISO: "2026-12-05T10:00:00",
      dateDisplay: "Sat, Dec 5, 2026 \u00B7 10:00 AM - 4:00 PM",
      shortDate: "Sat, Dec 5, 2026",
      location: "F-9 Park, Gate 2 Lawn, Islamabad",
      description: "Meet friendly dogs, cats, and rabbits from local partner shelters and chat with adoption counselors.",
      initialSeats: 18
    },
    {
      id: "kitten-social-dec-12",
      title: "Kitten & Cat Social",
      category: "Indoor Meetup",
      dateISO: "2026-12-12T11:00:00",
      dateDisplay: "Sat, Dec 12, 2026 \u00B7 11:00 AM - 3:00 PM",
      shortDate: "Sat, Dec 12, 2026",
      location: "Paws & Claws Hub, Sector G-9 Markaz, Islamabad",
      description: "Spend quiet playtime with vaccinated kittens and learn about indoor cat nutrition and care.",
      initialSeats: 14
    },
    {
      id: "winter-care-camp-dec-19",
      title: "Winter Care & Vaccine Camp",
      category: "Health Drive",
      dateISO: "2026-12-19T10:30:00",
      dateDisplay: "Sat, Dec 19, 2026 \u00B7 10:30 AM - 2:30 PM",
      shortDate: "Sat, Dec 19, 2026",
      location: "Chaklala Scheme III Park, Rawalpindi",
      description: "Free winter coat checks, vaccination guidance, and adoptable puppies ready to meet families.",
      initialSeats: 22
    },
    {
      id: "lahore-family-meet-dec-26",
      title: "Family Meet & Greet",
      category: "Shelter Open Day",
      dateISO: "2026-12-26T12:00:00",
      dateDisplay: "Sat, Dec 26, 2026 \u00B7 12:00 PM - 5:00 PM",
      shortDate: "Sat, Dec 26, 2026",
      location: "Gulberg III Community Lawn, Lahore",
      description: "A relaxed afternoon for families to meet rescued dogs, ask vet questions, and start adoption applications.",
      initialSeats: 12
    }
  ];

  var activeEventId = null;
  var rsvpModalInstance = null;
  var modalCloseTimer = null;
  var countdownTimer = null;

  /**
   * Reads a JSON object safely from localStorage using js/storage.js getItem.
   */
  function readStorageMap(key) {
    var data;
    if (typeof getItem === "function") {
      data = getItem(key, {});
    } else {
      try {
        var raw = window.localStorage.getItem(key);
        data = raw ? JSON.parse(raw) : {};
      } catch (err) {
        data = {};
      }
    }
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
  }

  /**
   * Saves a JSON object safely to localStorage using js/storage.js setItem.
   */
  function writeStorageMap(key, mapObj) {
    if (typeof setItem === "function") {
      setItem(key, mapObj);
      return;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(mapObj));
    } catch (err) {
      // Ignore private-mode or quota errors gracefully
    }
  }

  /**
   * Finds an event object by its unique ID.
   */
  function findEventById(eventId) {
    for (var i = 0; i < ADOPTION_EVENTS.length; i += 1) {
      if (ADOPTION_EVENTS[i].id === eventId) {
        return ADOPTION_EVENTS[i];
      }
    }
    return null;
  }

  /**
   * Returns remaining seats for an event (saved in localStorage or default initialSeats).
   */
  function getSeatsLeft(eventObj) {
    var savedSeats = readStorageMap(SEATS_STORAGE_KEY);
    if (Object.prototype.hasOwnProperty.call(savedSeats, eventObj.id)) {
      var parsed = Number(savedSeats[eventObj.id]);
      if (!isNaN(parsed) && isFinite(parsed) && parsed >= 0) {
        return Math.floor(parsed);
      }
    }
    return eventObj.initialSeats;
  }

  /**
   * Returns saved RSVP details for an event, or null if not RSVP'd yet.
   */
  function getEventRsvp(eventId) {
    var rsvps = readStorageMap(RSVPS_STORAGE_KEY);
    return Object.prototype.hasOwnProperty.call(rsvps, eventId) ? rsvps[eventId] : null;
  }

  /**
   * Pads single-digit numbers with a leading zero (e.g. 5 -> "05").
   */
  function padTwo(num) {
    return num < 10 ? "0" + num : String(num);
  }

  /**
   * Picks the earliest event that has not started yet, or falls back to the first event.
   */
  function getNextUpcomingEvent(nowMs) {
    for (var i = 0; i < ADOPTION_EVENTS.length; i += 1) {
      var eventTime = new Date(ADOPTION_EVENTS[i].dateISO).getTime();
      if (eventTime > nowMs) {
        return ADOPTION_EVENTS[i];
      }
    }
    return ADOPTION_EVENTS[0];
  }

  /**
   * Updates the hero countdown numbers every second for the next upcoming event.
   */
  function updateCountdown() {
    var daysEl = document.getElementById("cd-days");
    var hoursEl = document.getElementById("cd-hours");
    var minutesEl = document.getElementById("cd-minutes");
    var secondsEl = document.getElementById("cd-seconds");
    var titleEl = document.getElementById("next-event-title");
    var metaEl = document.getElementById("next-event-meta");

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
      return;
    }

    var nowMs = Date.now();
    var nextEvent = getNextUpcomingEvent(nowMs);
    var targetMs = new Date(nextEvent.dateISO).getTime();
    var diffMs = Math.max(0, targetMs - nowMs);

    if (titleEl) {
      titleEl.textContent = "Next event: " + nextEvent.title;
    }
    if (metaEl) {
      metaEl.textContent = nextEvent.shortDate + " \u00B7 " + nextEvent.location;
    }

    var totalSeconds = Math.floor(diffMs / 1000);
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;

    daysEl.textContent = padTwo(days);
    hoursEl.textContent = padTwo(hours);
    minutesEl.textContent = padTwo(minutes);
    secondsEl.textContent = padTwo(seconds);
  }

  /**
   * Starts the 1-second live countdown interval.
   */
  function startCountdown() {
    updateCountdown();
    if (countdownTimer) {
      window.clearInterval(countdownTimer);
    }
    countdownTimer = window.setInterval(updateCountdown, 1000);
  }

  /**
   * Updates the RSVP summary badge showing how many events the user has booked.
   */
  function updateRsvpSummary() {
    var summaryEl = document.getElementById("events-rsvp-summary");
    if (!summaryEl) {
      return;
    }

    var count = 0;
    for (var i = 0; i < ADOPTION_EVENTS.length; i += 1) {
      if (getEventRsvp(ADOPTION_EVENTS[i].id)) {
        count += 1;
      }
    }
    summaryEl.textContent = count + (count === 1 ? " event RSVP'd" : " events RSVP'd");
  }

  /**
   * Renders all event cards with current seat counts and RSVP button states.
   */
  function renderEventCards() {
    var gridEl = document.getElementById("events-grid");
    if (!gridEl) {
      return;
    }

    gridEl.innerHTML = "";

    ADOPTION_EVENTS.forEach(function (eventObj) {
      var seatsLeft = getSeatsLeft(eventObj);
      var rsvpRecord = getEventRsvp(eventObj.id);
      var isDone = Boolean(rsvpRecord);
      var isFull = !isDone && seatsLeft <= 0;

      var card = document.createElement("article");
      card.className = "paw-card event-card" + (isDone ? " is-rsvped" : "");

      var body = document.createElement("div");
      body.className = "paw-card-body";

      // Top badge row: Event category + status badge
      var topRow = document.createElement("div");
      topRow.className = "event-card-top";

      var catBadge = document.createElement("span");
      catBadge.className = "paw-badge paw-badge-orange";
      catBadge.textContent = eventObj.category;

      var stateBadge = document.createElement("span");
      if (isDone) {
        stateBadge.className = "paw-badge paw-badge-teal";
        stateBadge.textContent = "Booked (" + rsvpRecord.guests + " " + (rsvpRecord.guests === 1 ? "guest" : "guests") + ")";
      } else if (isFull) {
        stateBadge.className = "paw-badge paw-badge-gray";
        stateBadge.textContent = "Sold out";
      } else {
        stateBadge.className = "paw-badge paw-badge-navy";
        stateBadge.textContent = "Open for RSVP";
      }

      topRow.appendChild(catBadge);
      topRow.appendChild(stateBadge);

      // Event title and short description
      var title = document.createElement("h3");
      title.className = "paw-card-title";
      title.textContent = eventObj.title;

      var desc = document.createElement("p");
      desc.className = "event-card-desc";
      desc.textContent = eventObj.description;

      // Structured info list: Date, Location, Seats left
      var infoList = document.createElement("ul");
      infoList.className = "event-info-list";

      var dateItem = document.createElement("li");
      dateItem.className = "event-info-item";
      var dateKey = document.createElement("span");
      dateKey.className = "event-info-key";
      dateKey.textContent = "Date & Time";
      var dateVal = document.createElement("span");
      dateVal.className = "event-info-val";
      dateVal.textContent = eventObj.dateDisplay;
      dateItem.appendChild(dateKey);
      dateItem.appendChild(dateVal);

      var locItem = document.createElement("li");
      locItem.className = "event-info-item";
      var locKey = document.createElement("span");
      locKey.className = "event-info-key";
      locKey.textContent = "Location";
      var locVal = document.createElement("span");
      locVal.className = "event-info-val";
      locVal.textContent = eventObj.location;
      locItem.appendChild(locKey);
      locItem.appendChild(locVal);

      var seatsItem = document.createElement("li");
      seatsItem.className = "event-seats-row";
      var seatsLabel = document.createElement("span");
      seatsLabel.className = "event-info-key";
      seatsLabel.textContent = "Seats left";
      var seatsVal = document.createElement("span");
      seatsVal.className = "event-seats-count" + (seatsLeft <= 4 ? " is-low" : "");
      seatsVal.textContent = String(seatsLeft);
      seatsItem.appendChild(seatsLabel);
      seatsItem.appendChild(seatsVal);

      infoList.appendChild(dateItem);
      infoList.appendChild(locItem);
      infoList.appendChild(seatsItem);

      // Card footer with RSVP button
      var footer = document.createElement("div");
      footer.className = "event-card-footer";

      var rsvpBtn = document.createElement("button");
      rsvpBtn.type = "button";
      rsvpBtn.setAttribute("data-event-id", eventObj.id);

      if (isDone) {
        rsvpBtn.className = "btn-paw w-100 is-done";
        rsvpBtn.textContent = "RSVP done";
        rsvpBtn.disabled = true;
      } else if (isFull) {
        rsvpBtn.className = "btn-paw w-100 is-full";
        rsvpBtn.textContent = "No seats left";
        rsvpBtn.disabled = true;
      } else {
        rsvpBtn.className = "btn-paw w-100";
        rsvpBtn.textContent = "RSVP";
        rsvpBtn.addEventListener("click", function () {
          openRsvpModal(eventObj.id);
        });
      }

      footer.appendChild(rsvpBtn);

      body.appendChild(topRow);
      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(infoList);
      body.appendChild(footer);

      card.appendChild(body);
      gridEl.appendChild(card);
    });

    updateRsvpSummary();
  }

  /**
   * Shows or clears a red inline validation error for a specific input field.
   */
  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) {
      return;
    }
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      inputEl.classList.add("is-invalid-input");
      inputEl.setAttribute("aria-invalid", "true");
    } else {
      errorEl.textContent = "";
      errorEl.hidden = true;
      inputEl.classList.remove("is-invalid-input");
      inputEl.setAttribute("aria-invalid", "false");
    }
  }

  /**
   * Renders a teal success or red error box inside the modal feedback container.
   */
  function setModalFeedback(message, isError) {
    var feedbackEl = document.getElementById("rsvp-modal-feedback");
    if (!feedbackEl) {
      return;
    }
    feedbackEl.innerHTML = "";
    if (!message) {
      return;
    }
    var box = document.createElement("div");
    box.className = "events-feedback-box " + (isError ? "is-error error-text" : "is-success success-text");
    box.textContent = message;
    feedbackEl.appendChild(box);
  }

  /**
   * Resets all modal inputs, errors, and feedback messages.
   */
  function resetModalForm(eventObj) {
    var form = document.getElementById("rsvp-form");
    var nameInput = document.getElementById("rsvp-name");
    var emailInput = document.getElementById("rsvp-email");
    var guestsInput = document.getElementById("rsvp-guests");
    var nameError = document.getElementById("rsvp-name-error");
    var emailError = document.getElementById("rsvp-email-error");
    var guestsError = document.getElementById("rsvp-guests-error");
    var confirmBtn = document.getElementById("rsvp-confirm-btn");
    var seatsHint = document.getElementById("rsvp-seats-hint");

    if (modalCloseTimer) {
      window.clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }

    if (form) {
      form.reset();
    }
    if (guestsInput) {
      guestsInput.value = "1";
    }
    if (confirmBtn) {
      confirmBtn.disabled = false;
    }
    if (seatsHint && eventObj) {
      seatsHint.textContent = "Seats available: " + getSeatsLeft(eventObj) + ".";
    }

    setFieldError(nameInput, nameError, "");
    setFieldError(emailInput, emailError, "");
    setFieldError(guestsInput, guestsError, "");
    setModalFeedback("", false);
  }

  /**
   * Opens the Bootstrap RSVP modal for the selected event.
   */
  function openRsvpModal(eventId) {
    var eventObj = findEventById(eventId);
    if (!eventObj) {
      return;
    }

    activeEventId = eventObj.id;

    var titleEl = document.getElementById("rsvpModalLabel");
    var infoEl = document.getElementById("rsvp-modal-event-info");
    if (titleEl) {
      titleEl.textContent = "RSVP: " + eventObj.title;
    }
    if (infoEl) {
      infoEl.textContent = eventObj.shortDate + " \u00B7 " + eventObj.location;
    }

    resetModalForm(eventObj);

    var modalEl = document.getElementById("rsvpModal");
    if (modalEl && typeof bootstrap !== "undefined" && bootstrap.Modal) {
      rsvpModalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
      rsvpModalInstance.show();
    }
  }

  /**
   * Validates the RSVP form fields and confirms the booking if no error exists.
   */
  function handleRsvpSubmit(event) {
    event.preventDefault();

    var eventObj = findEventById(activeEventId);
    if (!eventObj) {
      return;
    }

    var nameInput = document.getElementById("rsvp-name");
    var emailInput = document.getElementById("rsvp-email");
    var guestsInput = document.getElementById("rsvp-guests");
    var nameError = document.getElementById("rsvp-name-error");
    var emailError = document.getElementById("rsvp-email-error");
    var guestsError = document.getElementById("rsvp-guests-error");
    var confirmBtn = document.getElementById("rsvp-confirm-btn");
    var statusBanner = document.getElementById("events-status-banner");

    var nameVal = nameInput ? nameInput.value.trim() : "";
    var emailVal = emailInput ? emailInput.value.trim() : "";
    var guestsRaw = guestsInput ? guestsInput.value.trim() : "";
    var guestsNum = Number(guestsRaw);
    var seatsLeft = getSeatsLeft(eventObj);

    var hasError = false;

    // 1. Validate Name (must not be empty)
    if (nameVal === "") {
      setFieldError(nameInput, nameError, "Please enter your name.");
      hasError = true;
    } else {
      setFieldError(nameInput, nameError, "");
    }

    // 2. Validate Email (must look like a valid email address)
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (emailVal === "" || !emailPattern.test(emailVal)) {
      setFieldError(emailInput, emailError, "Please enter a valid email address.");
      hasError = true;
    } else {
      setFieldError(emailInput, emailError, "");
    }

    // 3. Validate Guests (must be 1 to 4, and not exceed seats left)
    if (guestsRaw === "" || isNaN(guestsNum) || guestsNum % 1 !== 0 || guestsNum < 1 || guestsNum > 4) {
      setFieldError(guestsInput, guestsError, "Maximum 4 guests");
      hasError = true;
    } else if (guestsNum > seatsLeft) {
      setFieldError(
        guestsInput,
        guestsError,
        "Only " + seatsLeft + (seatsLeft === 1 ? " seat" : " seats") + " left for this event."
      );
      hasError = true;
    } else {
      setFieldError(guestsInput, guestsError, "");
    }

    // Stop without confirming if any validation error exists
    if (hasError) {
      setModalFeedback("", false);
      return;
    }

    // Prevent duplicate booking if already saved
    if (getEventRsvp(eventObj.id)) {
      setModalFeedback("You have already RSVP'd for this event.", true);
      return;
    }

    // 4. Update seat count and RSVP state in localStorage via js/storage.js
    var updatedSeats = Math.max(0, seatsLeft - guestsNum);

    var seatsMap = readStorageMap(SEATS_STORAGE_KEY);
    seatsMap[eventObj.id] = updatedSeats;
    writeStorageMap(SEATS_STORAGE_KEY, seatsMap);

    var rsvpsMap = readStorageMap(RSVPS_STORAGE_KEY);
    rsvpsMap[eventObj.id] = {
      name: nameVal,
      email: emailVal,
      guests: guestsNum,
      confirmedAt: new Date().toISOString()
    };
    writeStorageMap(RSVPS_STORAGE_KEY, rsvpsMap);

    // 5. Immediately update cards and show teal "RSVP confirmed!" message
    renderEventCards();
    setModalFeedback("RSVP confirmed!", false);

    if (statusBanner) {
      statusBanner.textContent =
        "RSVP confirmed! Reserved " +
        guestsNum +
        (guestsNum === 1 ? " seat" : " seats") +
        " for " +
        eventObj.title +
        ".";
      statusBanner.hidden = false;
    }

    if (confirmBtn) {
      confirmBtn.disabled = true;
    }

    // Close the modal smoothly after a brief pause so the user sees the confirmation
    modalCloseTimer = window.setTimeout(function () {
      if (rsvpModalInstance) {
        rsvpModalInstance.hide();
      }
    }, 1100);
  }

  /**
   * Initializes modal listeners and page rendering once DOM is ready.
   */
  function initPage() {
    var form = document.getElementById("rsvp-form");
    var modalEl = document.getElementById("rsvpModal");

    if (form) {
      form.addEventListener("submit", handleRsvpSubmit);
    }

    if (modalEl) {
      modalEl.addEventListener("hidden.bs.modal", function () {
        if (modalCloseTimer) {
          window.clearTimeout(modalCloseTimer);
          modalCloseTimer = null;
        }
      });
    }

    startCountdown();
    renderEventCards();
  }

  document.addEventListener("DOMContentLoaded", initPage);
})();
