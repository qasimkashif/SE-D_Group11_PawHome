/* ==========================================================================
   Paw Home - Partner Shelters Page Script
   ==========================================================================
   Manages:
     1. Partner shelter dataset (9 shelters across Islamabad, Rawalpindi,
        Lahore, and Karachi)
     2. Real-time "Open" / "Closed" calculation using the user's local clock
     3. Live filtering by shelter name, city dropdown, and "Open now" checkbox
     4. Selected shelter details panel + "Recently viewed" list (last 3,
        most recent first, no duplicates) persisted via js/storage.js
   ========================================================================== */

(function () {
  var RECENT_SHELTERS_KEY = "ph_recent_shelters";
  var MAX_RECENT_SHELTERS = 3;
  var selectedShelterId = null;

  // Partner shelter directory stored as an array of shelter objects.
  // openHour / closeHour use 24-hour clock integers (e.g. 9 = 9:00 AM, 18 = 6:00 PM).
  var PARTNER_SHELTERS = [
    {
      id: "margalla-paws",
      name: "Margalla Paws",
      city: "Islamabad",
      address: "Plot 12, Street 4, Sector F-6/3, Islamabad",
      openHour: 9,
      closeHour: 18,
      hoursText: "9:00 AM - 6:00 PM (9-6)",
      phone: "+92 51 2824410",
      description: "Community rescue and adoption center near Margalla Hills caring for abandoned dogs and cats."
    },
    {
      id: "rawal-rescue",
      name: "Rawal Rescue",
      city: "Rawalpindi",
      address: "House 27, Chaklala Scheme III, Rawalpindi",
      openHour: 10,
      closeHour: 17,
      hoursText: "10:00 AM - 5:00 PM (10-5)",
      phone: "+92 51 5509182",
      description: "Volunteer-led shelter offering medical recovery, vaccinations, and loving foster placements."
    },
    {
      id: "islamabad-animal-rescue",
      name: "Islamabad Animal Rescue",
      city: "Islamabad",
      address: "Lane 5, Bani Gala Road, Islamabad",
      openHour: 8,
      closeHour: 20,
      hoursText: "8:00 AM - 8:00 PM (8-8)",
      phone: "+92 51 2617740",
      description: "Spacious sanctuary focused on rehabilitating rescued dogs, puppies, and gentle senior cats."
    },
    {
      id: "paws-claws-islamabad",
      name: "Paws & Claws Islamabad",
      city: "Islamabad",
      address: "Office 3, Ground Floor, Sector G-9 Markaz, Islamabad",
      openHour: 9,
      closeHour: 22,
      hoursText: "9:00 AM - 10:00 PM (9-10)",
      phone: "+92 51 2263305",
      description: "Urban adoption hub connecting families with vaccinated dogs, cats, and hand-tamed birds."
    },
    {
      id: "potohar-paws",
      name: "Potohar Paws Sanctuary",
      city: "Rawalpindi",
      address: "Street 9, Bahria Town Phase 4, Rawalpindi",
      openHour: 9,
      closeHour: 19,
      hoursText: "9:00 AM - 7:00 PM (9-7)",
      phone: "+92 51 5732219",
      description: "Safe haven providing emergency triage, spay-neuter care, and weekend adoption meetups."
    },
    {
      id: "lahore-pet-welfare",
      name: "Lahore Pet Welfare",
      city: "Lahore",
      address: "44-B, Main Boulevard, Gulberg III, Lahore",
      openHour: 10,
      closeHour: 20,
      hoursText: "10:00 AM - 8:00 PM (10-8)",
      phone: "+92 42 35758102",
      description: "Dedicated rescue network matching healthy indoor cats and family dogs with verified adopters."
    },
    {
      id: "canal-bank-care",
      name: "Canal Bank Animal Care",
      city: "Lahore",
      address: "18-C, Johar Town Block H, Lahore",
      openHour: 11,
      closeHour: 23,
      hoursText: "11:00 AM - 11:00 PM (11-11)",
      phone: "+92 42 35219044",
      description: "Evening-friendly shelter supporting injured street animals, rabbits, and rescued companion pets."
    },
    {
      id: "clifton-strays-aid",
      name: "Clifton Strays Aid",
      city: "Karachi",
      address: "Plot 8-C, Khayaban-e-Ittehad, Clifton Block 4, Karachi",
      openHour: 9,
      closeHour: 21,
      hoursText: "9:00 AM - 9:00 PM (9-9)",
      phone: "+92 21 35834910",
      description: "Coastal rescue center offering vet checkups, behavioral care, and permanent adoption matching."
    },
    {
      id: "karachi-harbor-paws",
      name: "Karachi Harbor Paws",
      city: "Karachi",
      address: "22-D, PECHS Block 6, Shahrah-e-Faisal, Karachi",
      openHour: 10,
      closeHour: 18,
      hoursText: "10:00 AM - 6:00 PM (10-6)",
      phone: "+92 21 34531278",
      description: "Neighborhood shelter helping rescued kittens, puppies, and rabbits find safe indoor homes."
    }
  ];

  /**
   * Safe wrapper around js/storage.js getItem with localStorage fallback.
   */
  function readRecentShelterIds() {
    var stored;
    if (typeof getItem === "function") {
      stored = getItem(RECENT_SHELTERS_KEY, []);
    } else {
      try {
        var raw = window.localStorage.getItem(RECENT_SHELTERS_KEY);
        stored = raw ? JSON.parse(raw) : [];
      } catch (err) {
        stored = [];
      }
    }
    return Array.isArray(stored) ? stored : [];
  }

  /**
   * Safe wrapper around js/storage.js setItem with localStorage fallback.
   */
  function saveRecentShelterIds(ids) {
    if (typeof setItem === "function") {
      setItem(RECENT_SHELTERS_KEY, ids);
      return;
    }
    try {
      window.localStorage.setItem(RECENT_SHELTERS_KEY, JSON.stringify(ids));
    } catch (err) {
      // Ignore storage quota or private-mode errors gracefully
    }
  }

  /**
   * Finds a shelter object by its unique ID.
   */
  function findShelterById(shelterId) {
    for (var i = 0; i < PARTNER_SHELTERS.length; i += 1) {
      if (PARTNER_SHELTERS[i].id === shelterId) {
        return PARTNER_SHELTERS[i];
      }
    }
    return null;
  }

  /**
   * Returns true when the current local time falls within [openHour, closeHour).
   */
  function isShelterOpenNow(shelter, nowDate) {
    var now = nowDate || new Date();
    var currentMinutes = now.getHours() * 60 + now.getMinutes();
    var openMinutes = shelter.openHour * 60;
    var closeMinutes = shelter.closeHour * 60;
    return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
  }

  /**
   * Formats the current local time neatly (e.g. "9:52 PM") for user context.
   */
  function formatCurrentTime(nowDate) {
    var now = nowDate || new Date();
    var hours = now.getHours();
    var minutes = now.getMinutes();
    var suffix = hours >= 12 ? "PM" : "AM";
    var hour12 = hours % 12;
    if (hour12 === 0) {
      hour12 = 12;
    }
    var paddedMin = minutes < 10 ? "0" + minutes : String(minutes);
    return hour12 + ":" + paddedMin + " " + suffix;
  }

  /**
   * Converts a phone display string into a clean tel: href value.
   */
  function buildTelHref(phone) {
    return "tel:" + phone.replace(/[^+\d]/g, "");
  }

  /**
   * Adds a shelter ID to the front of "Recently viewed" (max 3, no duplicates).
   */
  function addRecentlyViewed(shelterId) {
    if (!findShelterById(shelterId)) {
      return;
    }

    var currentIds = readRecentShelterIds();
    var updated = [shelterId];

    for (var i = 0; i < currentIds.length; i += 1) {
      var id = currentIds[i];
      if (id !== shelterId && findShelterById(id) && updated.length < MAX_RECENT_SHELTERS) {
        updated.push(id);
      }
    }

    saveRecentShelterIds(updated);
    renderRecentlyViewed();
  }

  /**
   * Shows the selected shelter in the details banner and records it as recently viewed.
   */
  function selectShelter(shelterId) {
    var shelter = findShelterById(shelterId);
    if (!shelter) {
      return;
    }

    selectedShelterId = shelter.id;
    addRecentlyViewed(shelter.id);
    renderSelectedShelter(shelter);
    renderShelterCards();
  }

  /**
   * Updates the inline details panel with the clicked shelter's full info.
   */
  function renderSelectedShelter(shelter) {
    var panel = document.getElementById("shelter-detail-panel");
    var cityEl = document.getElementById("detail-shelter-city");
    var statusEl = document.getElementById("detail-shelter-status");
    var nameEl = document.getElementById("detail-shelter-name");
    var descEl = document.getElementById("detail-shelter-desc");
    var addressEl = document.getElementById("detail-shelter-address");
    var hoursEl = document.getElementById("detail-shelter-hours");
    var phoneEl = document.getElementById("detail-shelter-phone");

    if (!panel || !cityEl || !statusEl || !nameEl || !descEl || !addressEl || !hoursEl || !phoneEl) {
      return;
    }

    var isOpen = isShelterOpenNow(shelter, new Date());

    cityEl.textContent = shelter.city;
    statusEl.className = "paw-badge " + (isOpen ? "shelter-status-open" : "shelter-status-closed");
    statusEl.textContent = isOpen ? "Open" : "Closed";
    nameEl.textContent = shelter.name;
    descEl.textContent = shelter.description;
    addressEl.textContent = shelter.address;
    hoursEl.textContent = shelter.hoursText;
    phoneEl.textContent = shelter.phone;
    phoneEl.href = buildTelHref(shelter.phone);

    panel.hidden = false;
  }

  /**
   * Builds a single shelter card element with Open/Closed badge and View details button.
   */
  function createShelterCard(shelter, now, extraLabel) {
    var isOpen = isShelterOpenNow(shelter, now);
    var isSelected = shelter.id === selectedShelterId;

    var card = document.createElement("article");
    card.className = "paw-card shelter-card" + (extraLabel ? " recent-shelter-card" : "") + (isSelected ? " is-selected" : "");
    card.setAttribute("tabindex", "0");
    card.setAttribute("data-shelter-id", shelter.id);
    card.setAttribute("aria-label", shelter.name + " in " + shelter.city + ", currently " + (isOpen ? "Open" : "Closed"));

    var body = document.createElement("div");
    body.className = "paw-card-body";

    // Optional label for Recently Viewed cards (e.g. "Most recent")
    if (extraLabel) {
      var orderLabel = document.createElement("span");
      orderLabel.className = "recent-shelter-order mb-2";
      orderLabel.textContent = extraLabel;
      body.appendChild(orderLabel);
    }

    // Header row: City badge + Open/Closed badge
    var headerRow = document.createElement("div");
    headerRow.className = "shelter-card-header";

    var cityBadge = document.createElement("span");
    cityBadge.className = "paw-badge paw-badge-navy";
    cityBadge.textContent = shelter.city;

    var statusBadge = document.createElement("span");
    statusBadge.className = "paw-badge " + (isOpen ? "shelter-status-open" : "shelter-status-closed");
    statusBadge.textContent = isOpen ? "Open" : "Closed";

    headerRow.appendChild(cityBadge);
    headerRow.appendChild(statusBadge);

    var title = document.createElement("h3");
    title.className = "paw-card-title";
    title.textContent = shelter.name;

    var desc = document.createElement("p");
    desc.className = "shelter-card-desc";
    desc.textContent = shelter.description;

    // Structured details list: Address, Opening hours, Phone
    var infoList = document.createElement("ul");
    infoList.className = "shelter-info-list";

    var addrItem = document.createElement("li");
    addrItem.className = "shelter-info-item";
    var addrKey = document.createElement("span");
    addrKey.className = "shelter-info-key";
    addrKey.textContent = "Address";
    var addrVal = document.createElement("span");
    addrVal.className = "shelter-info-val";
    addrVal.textContent = shelter.address;
    addrItem.appendChild(addrKey);
    addrItem.appendChild(addrVal);

    var hoursItem = document.createElement("li");
    hoursItem.className = "shelter-info-item";
    var hoursKey = document.createElement("span");
    hoursKey.className = "shelter-info-key";
    hoursKey.textContent = "Opening Hours";
    var hoursVal = document.createElement("span");
    hoursVal.className = "shelter-info-val";
    hoursVal.textContent = shelter.hoursText;
    hoursItem.appendChild(hoursKey);
    hoursItem.appendChild(hoursVal);

    var phoneItem = document.createElement("li");
    phoneItem.className = "shelter-info-item";
    var phoneKey = document.createElement("span");
    phoneKey.className = "shelter-info-key";
    phoneKey.textContent = "Phone";
    var phoneLink = document.createElement("a");
    phoneLink.className = "shelter-phone-link";
    phoneLink.href = buildTelHref(shelter.phone);
    phoneLink.textContent = shelter.phone;
    // Allow dialing the phone number without triggering card selection twice
    phoneLink.addEventListener("click", function (event) {
      event.stopPropagation();
    });
    phoneItem.appendChild(phoneKey);
    phoneItem.appendChild(phoneLink);

    infoList.appendChild(addrItem);
    infoList.appendChild(hoursItem);
    infoList.appendChild(phoneItem);

    // Footer button
    var footer = document.createElement("div");
    footer.className = "shelter-card-footer";

    var detailsBtn = document.createElement("button");
    detailsBtn.type = "button";
    detailsBtn.className = "btn-paw w-100 shelter-details-btn";
    detailsBtn.textContent = "View details";
    detailsBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      selectShelter(shelter.id);
    });

    footer.appendChild(detailsBtn);

    // Clicking anywhere on the card also selects it
    card.addEventListener("click", function () {
      selectShelter(shelter.id);
    });

    // Keyboard support for Enter or Space when focused on the card
    card.addEventListener("keydown", function (event) {
      if (event.target !== card) {
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectShelter(shelter.id);
      }
    });

    body.appendChild(headerRow);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(infoList);
    body.appendChild(footer);

    card.appendChild(body);
    return card;
  }

  /**
   * Reads filter inputs and returns matching shelter objects.
   */
  function getFilteredShelters(now) {
    var searchInput = document.getElementById("shelter-search");
    var citySelect = document.getElementById("shelter-city");
    var openNowCheckbox = document.getElementById("shelter-open-now");

    var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var selectedCity = citySelect ? citySelect.value : "All";
    var onlyOpen = openNowCheckbox ? openNowCheckbox.checked : false;

    return PARTNER_SHELTERS.filter(function (shelter) {
      var matchesName = query === "" || shelter.name.toLowerCase().indexOf(query) !== -1;
      var matchesCity = selectedCity === "All" || shelter.city === selectedCity;
      var matchesOpen = !onlyOpen || isShelterOpenNow(shelter, now);
      return matchesName && matchesCity && matchesOpen;
    });
  }

  /**
   * Renders the filtered shelter cards and updates the count / empty state.
   */
  function renderShelterCards() {
    var gridEl = document.getElementById("shelters-grid");
    var emptyEl = document.getElementById("shelter-empty-state");
    var countEl = document.getElementById("shelter-results-count");
    var timeEl = document.getElementById("shelter-current-time");
    if (!gridEl || !emptyEl || !countEl) {
      return;
    }

    var now = new Date();
    var filtered = getFilteredShelters(now);

    countEl.textContent =
      "Showing " + filtered.length + " of " + PARTNER_SHELTERS.length + " partner shelters";

    if (timeEl) {
      timeEl.textContent = "Local time checked: " + formatCurrentTime(now);
    }

    gridEl.innerHTML = "";

    if (filtered.length === 0) {
      emptyEl.hidden = false;
      gridEl.hidden = true;
      return;
    }

    emptyEl.hidden = true;
    gridEl.hidden = false;

    filtered.forEach(function (shelter) {
      gridEl.appendChild(createShelterCard(shelter, now, null));
    });
  }

  /**
   * Renders the "Recently viewed" section (up to 3 shelters, most recent first).
   */
  function renderRecentlyViewed() {
    var listEl = document.getElementById("recent-shelters-list");
    var emptyEl = document.getElementById("recent-shelters-empty");
    var countEl = document.getElementById("recent-shelters-count");
    var clearBtn = document.getElementById("clear-recent-btn");
    if (!listEl || !emptyEl || !countEl) {
      return;
    }

    var savedIds = readRecentShelterIds();
    var validShelters = [];

    for (var i = 0; i < savedIds.length; i += 1) {
      var match = findShelterById(savedIds[i]);
      if (match && validShelters.indexOf(match) === -1 && validShelters.length < MAX_RECENT_SHELTERS) {
        validShelters.push(match);
      }
    }

    countEl.textContent = validShelters.length + " of " + MAX_RECENT_SHELTERS;
    listEl.innerHTML = "";

    if (validShelters.length === 0) {
      emptyEl.hidden = false;
      listEl.hidden = true;
      if (clearBtn) {
        clearBtn.hidden = true;
      }
      return;
    }

    emptyEl.hidden = true;
    listEl.hidden = false;
    if (clearBtn) {
      clearBtn.hidden = false;
    }

    var now = new Date();
    var orderLabels = ["Most recent", "2nd most recent", "3rd most recent"];

    validShelters.forEach(function (shelter, index) {
      var label = orderLabels[index] || "Recently viewed";
      listEl.appendChild(createShelterCard(shelter, now, label));
    });
  }

  /**
   * Resets all filter controls and re-renders the full shelter list.
   */
  function resetFilters() {
    var searchInput = document.getElementById("shelter-search");
    var citySelect = document.getElementById("shelter-city");
    var openNowCheckbox = document.getElementById("shelter-open-now");

    if (searchInput) {
      searchInput.value = "";
    }
    if (citySelect) {
      citySelect.value = "All";
    }
    if (openNowCheckbox) {
      openNowCheckbox.checked = false;
    }

    renderShelterCards();
  }

  /**
   * Attaches live event listeners to filters, detail panel, and clear history button.
   */
  function initEventListeners() {
    var filterForm = document.getElementById("shelter-filter-form");
    var searchInput = document.getElementById("shelter-search");
    var citySelect = document.getElementById("shelter-city");
    var openNowCheckbox = document.getElementById("shelter-open-now");
    var resetBtn = document.getElementById("shelter-reset-btn");
    var emptyResetBtn = document.getElementById("empty-reset-btn");
    var closeDetailBtn = document.getElementById("detail-close-btn");
    var clearRecentBtn = document.getElementById("clear-recent-btn");

    if (filterForm) {
      filterForm.addEventListener("submit", function (event) {
        event.preventDefault();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", renderShelterCards);
    }

    if (citySelect) {
      citySelect.addEventListener("change", renderShelterCards);
    }

    if (openNowCheckbox) {
      openNowCheckbox.addEventListener("change", renderShelterCards);
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetFilters);
    }

    if (emptyResetBtn) {
      emptyResetBtn.addEventListener("click", resetFilters);
    }

    if (closeDetailBtn) {
      closeDetailBtn.addEventListener("click", function () {
        var panel = document.getElementById("shelter-detail-panel");
        if (panel) {
          panel.hidden = true;
        }
        selectedShelterId = null;
        renderShelterCards();
      });
    }

    if (clearRecentBtn) {
      clearRecentBtn.addEventListener("click", function () {
        if (typeof removeItem === "function") {
          removeItem(RECENT_SHELTERS_KEY);
        } else {
          saveRecentShelterIds([]);
        }
        renderRecentlyViewed();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initEventListeners();
    renderShelterCards();
    renderRecentlyViewed();
  });
})();
