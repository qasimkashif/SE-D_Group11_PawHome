/* ==========================================================================
   Paw Home - Pet Details Page Script (js/pet-details.js)
   ==========================================================================
   Handles:
     1. Reading ?id= from URL and finding the matching pet in PETS (data.js)
     2. Rendering 'Pet not found' state when ID is missing or unknown
     3. Gallery thumbnails with fallback to the pet's main image (and gray
        placeholder when images are missing)
     4. Heart 'Save' button toggling ph_favourites via storage.js (matching
        pets.html state, aria-pressed, filled/empty heart, and navbar badge)
     5. 'Is this pet right for me?' weighted compatibility calculator
     6. 'Ask about this pet' form validation with inline errors & success state
     7. Saving pet ID to ph_recent (max 4, no duplicates, newest first) and
        rendering other recently viewed pet cards
   ========================================================================== */

(function () {
  "use strict";

  var FAVOURITES_KEY = "ph_favourites";
  var RECENT_KEY = "ph_recent";
  var MAX_RECENT = 4;
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /**
   * Escapes HTML special characters before inserting text into templates.
   * @param {*} value
   * @returns {string}
   */
  function escapeHtml(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Applies a neutral gray placeholder if an image fails to load.
   * Delegates to pawLayout.handleImageError when available.
   * @param {HTMLImageElement} img
   */
  function applyMissingImagePlaceholder(img) {
    if (!img) {
      return;
    }
    if (window.pawLayout && typeof window.pawLayout.handleImageError === "function") {
      window.pawLayout.handleImageError(img);
      return;
    }
    img.onerror = null;
    img.classList.add("paw-img-missing");
    img.src =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23EEEEEE'/%3E%3C/svg%3E";
  }

  /**
   * Builds a relative path from pages/pet-details.html to an image path in data.js.
   * @param {string} relPath
   * @returns {string}
   */
  function toPageAssetPath(relPath) {
    if (typeof relPath !== "string" || relPath.trim() === "") {
      return "";
    }
    var trimmed = relPath.trim();
    if (/^(https?:\/\/|data:|\/|\.\.\/)/i.test(trimmed)) {
      return trimmed;
    }
    return "../" + trimmed;
  }

  /**
   * Formats age in months into years and months (e.g. "1 year, 6 months").
   * @param {number} ageMonths
   * @returns {string}
   */
  function formatAgeYearsAndMonths(ageMonths) {
    var months = Number(ageMonths);
    if (!Number.isFinite(months) || months < 0) {
      return "Unknown";
    }
    var years = Math.floor(months / 12);
    var remainder = months % 12;

    if (years === 0) {
      return remainder + (remainder === 1 ? " month" : " months");
    }
    if (remainder === 0) {
      return years + (years === 1 ? " year" : " years");
    }
    return (
      years +
      (years === 1 ? " year, " : " years, ") +
      remainder +
      (remainder === 1 ? " month" : " months")
    );
  }

  /**
   * Formats adoption fee in Pakistani Rupees (Rs.).
   * @param {number} fee
   * @returns {string}
   */
  function formatFeeRs(fee) {
    var amount = Number(fee);
    if (!Number.isFinite(amount) || amount <= 0) {
      return "Rs. 0 (Free)";
    }
    return "Rs. " + amount.toLocaleString("en-PK");
  }

  /**
   * Reads the numeric ?id= query parameter from window.location.search.
   * @returns {number|null}
   */
  function getPetIdFromSearch() {
    try {
      var params = new URLSearchParams(window.location.search);
      var rawId = params.get("id");
      if (!rawId) {
        return null;
      }
      var trimmed = rawId.trim();
      if (!/^\d+$/.test(trimmed)) {
        return null;
      }
      var parsed = Number(trimmed);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch (err) {
      return null;
    }
  }

  /**
   * Finds a pet by ID in the global PETS dataset.
   * @param {number|null} id
   * @returns {Object|null}
   */
  function findPetById(id) {
    if (id === null || typeof PETS === "undefined" || !Array.isArray(PETS)) {
      return null;
    }
    for (var i = 0; i < PETS.length; i += 1) {
      if (PETS[i] && Number(PETS[i].id) === id) {
        return PETS[i];
      }
    }
    return null;
  }

  /**
   * Reads saved favourite pet IDs from localStorage key 'ph_favourites' safely.
   * @returns {number[]}
   */
  function getFavourites() {
    var raw = typeof getItem === "function" ? getItem(FAVOURITES_KEY, []) : [];
    if (!Array.isArray(raw)) {
      return [];
    }

    var seen = {};
    var cleanIds = [];
    raw.forEach(function (entry) {
      var id = Number(entry);
      if (Number.isFinite(id) && id > 0 && !seen[id]) {
        seen[id] = true;
        cleanIds.push(id);
      }
    });
    return cleanIds;
  }

  /**
   * Saves favourite pet IDs via storage.js and updates the header badge.
   * @param {number[]} favIds
   */
  function saveFavourites(favIds) {
    if (typeof setItem === "function") {
      setItem(FAVOURITES_KEY, favIds);
    }

    if (window.pawLayout && typeof window.pawLayout.updateFavouritesBadge === "function") {
      window.pawLayout.updateFavouritesBadge();
    } else {
      var badge = document.getElementById("nav-fav-count");
      if (badge) {
        badge.textContent = String(favIds.length);
      }
    }
  }

  /**
   * Returns an inline SVG heart icon (empty when unsaved, filled when saved).
   * Matches the icon style used on pets.html.
   * @param {boolean} isFav
   * @returns {string}
   */
  function getHeartIconSvg(isFav) {
    var fill = isFav ? "currentColor" : "none";
    return (
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="' +
      fill +
      '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>' +
      "</svg>"
    );
  }

  /**
   * Updates the Save heart button UI, aria-pressed state, and label.
   * @param {HTMLButtonElement} btn
   * @param {boolean} isFav
   * @param {string} petName
   */
  function renderSaveButtonState(btn, isFav, petName) {
    if (!btn) {
      return;
    }
    var iconWrap = document.getElementById("save-heart-icon");
    var labelEl = document.getElementById("save-btn-label");

    btn.classList.toggle("is-favourite", isFav);
    btn.setAttribute("aria-pressed", isFav ? "true" : "false");
    btn.setAttribute(
      "aria-label",
      isFav ? "Remove " + petName + " from saved pets" : "Save " + petName + " to favourites"
    );

    if (iconWrap) {
      iconWrap.innerHTML = getHeartIconSvg(isFav);
    }
    if (labelEl) {
      labelEl.textContent = isFav ? "Saved" : "Save";
    }
  }

  /**
   * Wires up the Save heart button to toggle petId in ph_favourites.
   * @param {Object} pet
   */
  function initSaveButton(pet) {
    var saveBtn = document.getElementById("save-btn");
    var liveMsg = document.getElementById("save-live-msg");
    if (!saveBtn) {
      return;
    }

    var petId = Number(pet.id);
    var petName = pet.name || "this pet";
    var favs = getFavourites();
    var isFav = favs.indexOf(petId) !== -1;

    renderSaveButtonState(saveBtn, isFav, petName);

    saveBtn.addEventListener("click", function () {
      var currentFavs = getFavourites();
      var idx = currentFavs.indexOf(petId);
      var nowFav;

      if (idx === -1) {
        currentFavs.push(petId);
        nowFav = true;
      } else {
        currentFavs.splice(idx, 1);
        nowFav = false;
      }

      saveFavourites(currentFavs);
      renderSaveButtonState(saveBtn, nowFav, petName);

      if (liveMsg) {
        liveMsg.textContent = nowFav
          ? petName + " added to your saved pets."
          : petName + " removed from your saved pets.";
      }
    });
  }

  /**
   * Sets the main photo src and handles missing-image fallback cleanly.
   * @param {HTMLImageElement} mainImg
   * @param {string} targetSrc
   * @param {string} fallbackMainSrc
   * @param {string} altText
   */
  function setMainPhoto(mainImg, targetSrc, fallbackMainSrc, altText) {
    if (!mainImg) {
      return;
    }

    mainImg.alt = altText;
    mainImg.classList.remove("paw-img-missing");
    mainImg.dataset.fallbackUsed = "";

    mainImg.onerror = function () {
      // If a gallery image fails, try falling back to the pet's main image once
      if (
        mainImg.dataset.fallbackUsed !== "1" &&
        fallbackMainSrc &&
        mainImg.getAttribute("src") !== fallbackMainSrc
      ) {
        mainImg.dataset.fallbackUsed = "1";
        mainImg.src = fallbackMainSrc;
        return;
      }
      applyMissingImagePlaceholder(mainImg);
    };

    if (!targetSrc) {
      applyMissingImagePlaceholder(mainImg);
      return;
    }

    mainImg.src = targetSrc;
    if (mainImg.complete && mainImg.naturalWidth === 0) {
      mainImg.onerror();
    }
  }

  /**
   * Renders the large main photo and 3 clickable thumbnails.
   * Any missing gallery image falls back to the pet's main image so no thumbnail is broken.
   * @param {Object} pet
   */
  function initGallery(pet) {
    var mainImg = document.getElementById("pet-main-img");
    var thumbsContainer = document.getElementById("pet-thumbnails");
    if (!mainImg || !thumbsContainer) {
      return;
    }

    var petName = pet.name || "Adoptable pet";
    var petBreed = pet.breed || "";
    var baseAlt = petName + (petBreed ? " the " + petBreed : "");
    var mainSrc = toPageAssetPath(pet.image);

    var rawGallery = Array.isArray(pet.gallery) ? pet.gallery : [];
    var thumbSources = [];
    for (var i = 0; i < 3; i += 1) {
      var candidate = toPageAssetPath(rawGallery[i]);
      thumbSources.push(candidate || mainSrc);
    }

    // Load initial main image
    setMainPhoto(mainImg, thumbSources[0] || mainSrc, mainSrc, baseAlt);

    thumbsContainer.innerHTML = "";
    thumbSources.forEach(function (src, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pet-thumb-btn" + (index === 0 ? " is-active" : "");
      btn.setAttribute("aria-label", "Show photo " + (index + 1) + " of " + petName);
      btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      btn.dataset.resolvedSrc = src;

      var thumbImg = document.createElement("img");
      thumbImg.className = "pet-thumb-img";
      thumbImg.alt = baseAlt + " thumbnail " + (index + 1);

      thumbImg.onerror = function () {
        // Fall back to the pet's main image if this gallery thumbnail is missing
        if (thumbImg.dataset.fallbackUsed !== "1" && mainSrc && src !== mainSrc) {
          thumbImg.dataset.fallbackUsed = "1";
          btn.dataset.resolvedSrc = mainSrc;
          thumbImg.src = mainSrc;
          return;
        }
        applyMissingImagePlaceholder(thumbImg);
      };

      if (src) {
        thumbImg.src = src;
      } else {
        applyMissingImagePlaceholder(thumbImg);
      }

      btn.appendChild(thumbImg);

      btn.addEventListener("click", function () {
        var allButtons = thumbsContainer.querySelectorAll(".pet-thumb-btn");
        allButtons.forEach(function (otherBtn) {
          otherBtn.classList.remove("is-active");
          otherBtn.setAttribute("aria-pressed", "false");
        });

        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");

        setMainPhoto(
          mainImg,
          btn.dataset.resolvedSrc || mainSrc,
          mainSrc,
          baseAlt + " (photo " + (index + 1) + ")"
        );
      });

      thumbsContainer.appendChild(btn);
    });
  }

  /**
   * Populates the right-column pet profile details and Adopt Me link.
   * @param {Object} pet
   */
  function renderPetProfile(pet) {
    document.title = (pet.name || "Pet Details") + " | Paw Home";

    var speciesEl = document.getElementById("pet-species");
    var badgesEl = document.getElementById("pet-badges");
    var nameEl = document.getElementById("pet-name");
    var breedEl = document.getElementById("pet-breed");
    var ageEl = document.getElementById("pet-age");
    var genderEl = document.getElementById("pet-gender");
    var sizeEl = document.getElementById("pet-size");
    var cityEl = document.getElementById("pet-city");
    var shelterEl = document.getElementById("pet-shelter");
    var feeEl = document.getElementById("pet-fee");
    var descEl = document.getElementById("pet-description");
    var adoptBtn = document.getElementById("adopt-btn");

    if (speciesEl) speciesEl.textContent = pet.species || "Pet";
    if (nameEl) nameEl.textContent = pet.name || "Unnamed Pet";
    if (breedEl) breedEl.textContent = pet.breed || "Mixed Breed";
    if (ageEl) ageEl.textContent = formatAgeYearsAndMonths(pet.ageMonths);
    if (genderEl) genderEl.textContent = pet.gender || "Unknown";
    if (sizeEl) sizeEl.textContent = pet.size || "Unknown";
    if (cityEl) cityEl.textContent = pet.city || "Unknown";
    if (shelterEl) shelterEl.textContent = pet.shelter || "Paw Home Partner Shelter";
    if (feeEl) feeEl.textContent = formatFeeRs(pet.fee);
    if (descEl) descEl.textContent = pet.description || "";

    if (badgesEl) {
      var badgesHtml = "";
      if (pet.vaccinated) {
        badgesHtml += '<span class="paw-badge paw-badge-teal">Vaccinated</span>';
      } else {
        badgesHtml += '<span class="paw-badge paw-badge-gray">Vaccination pending</span>';
      }

      if (pet.goodWithKids) {
        badgesHtml += '<span class="paw-badge paw-badge-orange">Good with kids</span>';
      } else {
        badgesHtml += '<span class="paw-badge paw-badge-gray">Best for adult home</span>';
      }
      badgesEl.innerHTML = badgesHtml;
    }

    if (adoptBtn) {
      adoptBtn.href = "adopt.html?pet=" + encodeURIComponent(pet.id);
    }
  }

  /**
   * Computes a 0-100 compatibility score using simple weighted rules that compare
   * the user's answers with the pet's size, energy (1 to 5), and goodWithKids.
   * @param {Object} pet
   * @param {string} homeSize - 'small-flat' | 'medium-house' | 'large-garden'
   * @param {string} activity - 'low' | 'medium' | 'high'
   * @param {string} otherPets - 'none' | 'dog' | 'cat'
   * @returns {{ score: number, verdict: string, level: string }}
   */
  function calculateCompatibility(pet, homeSize, activity, otherPets) {
    // 1. Home size vs pet.size (weight: 40 points)
    var sizeScores = {
      Large: { "large-garden": 40, "medium-house": 25, "small-flat": 10 },
      Medium: { "large-garden": 40, "medium-house": 36, "small-flat": 22 },
      Small: { "large-garden": 40, "medium-house": 38, "small-flat": 35 }
    };
    var petSizeTable = sizeScores[pet.size] || sizeScores.Medium;
    var spacePoints = petSizeTable[homeSize] !== undefined ? petSizeTable[homeSize] : 25;

    // 2. Activity level vs pet.energy 1..5 (weight: 40 points)
    var energy = Number(pet.energy);
    if (!Number.isFinite(energy) || energy < 1 || energy > 5) {
      energy = 3;
    }

    var activityPoints = 25;
    if (activity === "low") {
      activityPoints = energy <= 2 ? 40 : energy === 3 ? 26 : 12;
    } else if (activity === "medium") {
      activityPoints = energy === 3 ? 40 : energy === 2 || energy === 4 ? 34 : 22;
    } else if (activity === "high") {
      activityPoints = energy >= 4 ? 40 : energy === 3 ? 30 : 18;
    }

    // 3. Other pets vs pet.goodWithKids & species compatibility (weight: 20 points)
    var socialPoints = 15;
    if (otherPets === "none") {
      socialPoints = pet.goodWithKids ? 20 : 18;
    } else if (otherPets === "dog") {
      socialPoints = pet.goodWithKids ? 18 : 10;
      if (pet.species === "Dog") {
        socialPoints += 2;
      } else if (pet.species === "Rabbit" || pet.species === "Bird") {
        socialPoints -= 4;
      }
    } else if (otherPets === "cat") {
      socialPoints = pet.goodWithKids ? 18 : 12;
      if (pet.species === "Cat") {
        socialPoints += 2;
      } else if (pet.species === "Rabbit" || pet.species === "Bird") {
        socialPoints -= 4;
      }
    }
    socialPoints = Math.max(4, Math.min(20, socialPoints));

    var totalScore = Math.max(0, Math.min(100, Math.round(spacePoints + activityPoints + socialPoints)));

    var verdict;
    var level;
    if (totalScore >= 80) {
      verdict = "Great match! Your home and lifestyle suit " + (pet.name || "this pet") + " very well.";
      level = "is-high";
    } else if (totalScore >= 55) {
      verdict =
        "Good match! With a bit of routine planning, " +
        (pet.name || "this pet") +
        " can settle in comfortably.";
      level = "is-medium";
    } else {
      verdict =
        "Challenging match — " +
        (pet.name || "this pet") +
        " may need a different space, activity routine, or pet setup.";
      level = "is-low";
    }

    return {
      score: totalScore,
      verdict: verdict,
      level: level
    };
  }

  /**
   * Initializes the "Is this pet right for me?" mini calculator.
   * @param {Object} pet
   */
  function initMatchCalculator(pet) {
    var form = document.getElementById("match-form");
    var homeEl = document.getElementById("calc-home");
    var activityEl = document.getElementById("calc-activity");
    var otherPetsEl = document.getElementById("calc-other-pets");
    var errorEl = document.getElementById("calc-error");
    var resultBox = document.getElementById("calc-result");
    var progressBar = document.getElementById("calc-progressbar");
    var scoreBar = document.getElementById("calc-score-bar");
    var scoreText = document.getElementById("calc-score-text");
    var verdictEl = document.getElementById("calc-verdict");

    if (!form || !homeEl || !activityEl || !otherPetsEl) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var homeVal = homeEl.value;
      var activityVal = activityEl.value;
      var otherPetsVal = otherPetsEl.value;

      if (!homeVal || !activityVal || !otherPetsVal) {
        if (errorEl) {
          errorEl.textContent = "Please choose all options";
        }
        if (resultBox) {
          resultBox.classList.add("d-none");
        }
        if (!homeVal) {
          homeEl.focus();
        } else if (!activityVal) {
          activityEl.focus();
        } else {
          otherPetsEl.focus();
        }
        return;
      }

      if (errorEl) {
        errorEl.textContent = "";
      }

      var result = calculateCompatibility(pet, homeVal, activityVal, otherPetsVal);

      if (resultBox) {
        resultBox.classList.remove("d-none");
      }
      if (progressBar) {
        progressBar.setAttribute("aria-valuenow", String(result.score));
      }
      if (scoreBar) {
        scoreBar.style.width = result.score + "%";
        scoreBar.classList.remove("is-high", "is-medium", "is-low");
        scoreBar.classList.add(result.level);
      }
      if (scoreText) {
        scoreText.textContent = result.score + " / 100";
      }
      if (verdictEl) {
        verdictEl.textContent = result.verdict;
      }
    });
  }

  /**
   * Initializes the "Ask about this pet" inquiry form with inline validation.
   * @param {Object} pet
   */
  function initAskForm(pet) {
    var form = document.getElementById("ask-form");
    var nameInput = document.getElementById("ask-name");
    var emailInput = document.getElementById("ask-email");
    var messageInput = document.getElementById("ask-message");
    var nameError = document.getElementById("ask-name-error");
    var emailError = document.getElementById("ask-email-error");
    var messageError = document.getElementById("ask-message-error");
    var successEl = document.getElementById("ask-success");

    if (!form || !nameInput || !emailInput || !messageInput) {
      return;
    }

    function setFieldError(inputEl, errorEl, msg) {
      if (msg) {
        inputEl.classList.add("is-invalid");
        inputEl.setAttribute("aria-invalid", "true");
        if (errorEl) errorEl.textContent = msg;
      } else {
        inputEl.classList.remove("is-invalid");
        inputEl.removeAttribute("aria-invalid");
        if (errorEl) errorEl.textContent = "";
      }
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameVal = nameInput.value.trim();
      var emailVal = emailInput.value.trim();
      var messageVal = messageInput.value.trim();
      var firstInvalid = null;

      if (successEl) {
        successEl.textContent = "";
      }

      if (nameVal === "") {
        setFieldError(nameInput, nameError, "Please enter your name.");
        firstInvalid = firstInvalid || nameInput;
      } else {
        setFieldError(nameInput, nameError, "");
      }

      if (!EMAIL_PATTERN.test(emailVal)) {
        setFieldError(emailInput, emailError, "Please enter a valid email address.");
        firstInvalid = firstInvalid || emailInput;
      } else {
        setFieldError(emailInput, emailError, "");
      }

      if (messageVal.length < 10) {
        setFieldError(
          messageInput,
          messageError,
          "Please write a message of at least 10 characters."
        );
        firstInvalid = firstInvalid || messageInput;
      } else {
        setFieldError(messageInput, messageError, "");
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Valid submission: clear form and display green confirmation message
      form.reset();
      if (successEl) {
        var shelterName = pet.shelter || "the shelter";
        successEl.textContent =
          "Message sent! " +
          shelterName +
          " will reply to " +
          emailVal +
          " about " +
          (pet.name || "this pet") +
          ".";
      }
    });
  }

  /**
   * Saves the current pet ID into localStorage key 'ph_recent'
   * (maximum 4 entries, no duplicates, newest first) and returns the clean list.
   * @param {number} currentId
   * @returns {number[]}
   */
  function updateRecentlyViewed(currentId) {
    var raw = typeof getItem === "function" ? getItem(RECENT_KEY, []) : [];
    var existing = Array.isArray(raw) ? raw : [];

    var seen = {};
    var cleaned = [];

    // Always put the current pet first
    seen[currentId] = true;
    cleaned.push(currentId);

    existing.forEach(function (entry) {
      var id = Number(entry);
      if (
        Number.isFinite(id) &&
        id > 0 &&
        !seen[id] &&
        findPetById(id) !== null &&
        cleaned.length < MAX_RECENT
      ) {
        seen[id] = true;
        cleaned.push(id);
      }
    });

    if (typeof setItem === "function") {
      setItem(RECENT_KEY, cleaned);
    }

    return cleaned;
  }

  /**
   * Renders up to 4 other recently viewed small pet cards below the inquiry form.
   * @param {number} currentId
   * @param {number[]} recentIds
   */
  function renderRecentlyViewed(currentId, recentIds) {
    var grid = document.getElementById("recent-pets-grid");
    if (!grid) {
      return;
    }

    var otherPets = [];
    recentIds.forEach(function (id) {
      if (id !== currentId && otherPets.length < MAX_RECENT) {
        var match = findPetById(id);
        if (match) {
          otherPets.push(match);
        }
      }
    });

    if (otherPets.length === 0) {
      grid.innerHTML =
        '<div class="col-12">' +
        '<p class="recent-empty-note mb-0">' +
        'No other recently viewed pets yet. Explore <a href="pets.html">Browse Pets</a> to compare more companions.' +
        "</p>" +
        "</div>";
      return;
    }

    grid.innerHTML = otherPets
      .map(function (pet) {
        var safeId = encodeURIComponent(pet.id);
        var safeName = escapeHtml(pet.name || "Unnamed Pet");
        var safeBreed = escapeHtml(pet.breed || "Mixed Breed");
        var safeCity = escapeHtml(pet.city || "Unknown");
        var safeAge = escapeHtml(formatAgeYearsAndMonths(pet.ageMonths));
        var imgSrc = escapeHtml(toPageAssetPath(pet.image));

        return (
          '<div class="col-12 col-sm-6 col-lg-3">' +
          '<article class="paw-card recent-pet-card">' +
          '<div class="paw-card-img-wrap">' +
          '<img src="' +
          imgSrc +
          '" alt="' +
          safeName +
          " the " +
          safeBreed +
          '" class="paw-card-img" onerror="this.onerror=null; pawLayout.handleImageError(this);">' +
          "</div>" +
          '<div class="paw-card-body">' +
          '<h3 class="paw-card-title">' +
          safeName +
          "</h3>" +
          '<p class="paw-card-meta">' +
          safeBreed +
          " &middot; " +
          safeCity +
          " &middot; " +
          safeAge +
          "</p>" +
          '<a href="pet-details.html?id=' +
          safeId +
          '" class="btn-paw w-100 mt-auto" aria-label="View details for ' +
          safeName +
          '">View Pet</a>' +
          "</div>" +
          "</article>" +
          "</div>"
        );
      })
      .join("");

    // Ensure any cached broken images also display the gray placeholder
    var recentImgs = grid.querySelectorAll(".paw-card-img");
    recentImgs.forEach(function (img) {
      if (img.complete && img.naturalWidth === 0) {
        applyMissingImagePlaceholder(img);
      }
    });
  }

  /**
   * Initializes the Pet Details page once the DOM is ready.
   */
  function initPetDetailsPage() {
    var notFoundSection = document.getElementById("pet-not-found");
    var contentWrapper = document.getElementById("pet-details-content");

    var petId = getPetIdFromSearch();
    var pet = findPetById(petId);

    if (!pet) {
      document.title = "Pet Not Found | Paw Home";
      if (contentWrapper) contentWrapper.classList.add("d-none");
      if (notFoundSection) notFoundSection.classList.remove("d-none");
      return;
    }

    if (notFoundSection) notFoundSection.classList.add("d-none");
    if (contentWrapper) contentWrapper.classList.remove("d-none");

    renderPetProfile(pet);
    initGallery(pet);
    initSaveButton(pet);
    initMatchCalculator(pet);
    initAskForm(pet);

    var recentIds = updateRecentlyViewed(Number(pet.id));
    renderRecentlyViewed(Number(pet.id), recentIds);

    if (window.pawLayout && typeof window.pawLayout.updateFavouritesBadge === "function") {
      window.pawLayout.updateFavouritesBadge();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPetDetailsPage);
  } else {
    initPetDetailsPage();
  }
})();
