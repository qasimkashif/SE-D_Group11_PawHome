/* ==========================================================================
   Paw Home - Care Guides Page Script
   ==========================================================================
   Manages:
     1. Pet tabs (Dog, Cat, Rabbit, Bird) with keyboard navigation
     2. 4 care guide cards per pet (Feeding, Grooming, Vaccines, Exercise)
     3. Daily feeding calculator with validation (red error, teal success)
     4. Star bookmarking saved in localStorage ('ph_care_bookmarks')
   ========================================================================== */

(function () {
  var BOOKMARKS_KEY = "ph_care_bookmarks";
  var activePet = "dog";

  // Grams of food per kg of body weight per day for each pet species
  var FEEDING_RATES = {
    dog: { gramsPerKg: 25, meals: "2 meals", note: "dry kibble or balanced home-cooked portion" },
    cat: { gramsPerKg: 22, meals: "2-3 small meals", note: "high-protein cat food plus fresh water" },
    rabbit: { gramsPerKg: 30, meals: "daily pellets + unlimited hay", note: "supplemented with leafy greens" },
    bird: { gramsPerKg: 100, meals: "morning & evening portions", note: "pellets, seeds, and fresh chopped veggies" }
  };

  // Care guide dataset: 4 pets x 4 helpful cards each
  var CARE_DATA = {
    dog: {
      label: "Dog",
      heading: "Dog Care Guides",
      summary: "Essential daily feeding, brushing, vaccine, and exercise routines for dogs.",
      image: "../images/care/dog-care.svg",
      alt: "Dog care illustration",
      guides: [
        {
          id: "dog-feeding",
          category: "Feeding",
          title: "Balanced Daily Feeding",
          description: "Feed adult dogs twice a day with clean drinking water always available.",
          tips: [
            "Puppies (under 6 months) need 3-4 smaller meals daily.",
            "Avoid toxic foods like chocolate, grapes, onions, and cooked bones.",
            "Measure dry kibble with a cup or kitchen scale to prevent obesity."
          ],
          vetTip: "Switch food brands gradually over 7 days to avoid stomach upset."
        },
        {
          id: "dog-grooming",
          category: "Grooming",
          title: "Coat, Ear & Nail Grooming",
          description: "Regular brushing keeps shedding down and lets you spot ticks early.",
          tips: [
            "Brush short coats weekly and double coats (e.g. German Shepherds) 3 times a week.",
            "Bathe every 4-6 weeks using mild dog-safe shampoo.",
            "Trim nails every 3-4 weeks and wipe floppy ears dry after baths."
          ],
          vetTip: "Check paws for burrs and ticks after walking on Margalla trails."
        },
        {
          id: "dog-vaccines",
          category: "Vaccines",
          title: "Core Vaccination Schedule",
          description: "Core vaccines protect rescue dogs from preventable viral diseases.",
          tips: [
            "DHPP combo (Distemper, Hepatitis, Parvovirus, Parainfluenza) starts at 6-8 weeks.",
            "Rabies vaccine at 12-16 weeks with annual boosters as advised by your vet.",
            "Deworm every 3 months and keep tick/flea prevention up to date."
          ],
          vetTip: "Keep your pet's vaccination booklet ready before boarding or shelter visits."
        },
        {
          id: "dog-exercise",
          category: "Exercise",
          title: "Daily Walks & Mental Play",
          description: "Consistent physical and mental activity prevents boredom and chewing.",
          tips: [
            "Aim for 30-60 minutes of walking or fetch depending on breed and age.",
            "Walk early morning or evening during hot summer months to protect paws.",
            "Use puzzle feeders or short 10-minute command training sessions indoors."
          ],
          vetTip: "If the pavement feels too hot for the back of your hand, it is too hot for paws."
        }
      ]
    },
    cat: {
      label: "Cat",
      heading: "Cat Care Guides",
      summary: "Indoor nutrition, coat brushing, vaccination, and play enrichment for cats.",
      image: "../images/care/cat-care.svg",
      alt: "Cat care illustration",
      guides: [
        {
          id: "cat-feeding",
          category: "Feeding",
          title: "Protein-Rich Cat Nutrition",
          description: "Cats are obligate carnivores and thrive on scheduled wet and dry meals.",
          tips: [
            "Include moisture-rich wet food to support kidney and urinary health.",
            "Place water bowls away from the litter box and food dish.",
            "Never give cow's milk, garlic, onions, or raw fish bones."
          ],
          vetTip: "A ceramic or stainless-steel shallow dish prevents whisker fatigue."
        },
        {
          id: "cat-grooming",
          category: "Grooming",
          title: "Hairball & Claw Care",
          description: "Cats groom themselves daily, but brushing reduces hairballs and matting.",
          tips: [
            "Brush long-haired cats (like Persians) daily; short coats 1-2 times a week.",
            "Provide sturdy sisal scratching posts so claws shed naturally.",
            "Gently clean tear stains around flat-faced breeds with a warm damp cloth."
          ],
          vetTip: "Only trim the clear tip of each claw; avoid the pink quick inside."
        },
        {
          id: "cat-vaccines",
          category: "Vaccines",
          title: "Feline Vaccine Essentials",
          description: "Even indoor cats need core protection from airborne and tracked viruses.",
          tips: [
            "FVRCP (Panleukopenia, Calicivirus, Rhinotracheitis) begins at 8 weeks.",
            "Rabies shot around 12 weeks followed by vet-scheduled boosters.",
            "Deworm kittens monthly until 6 months, then every 3-6 months."
          ],
          vetTip: "Keep newly adopted cats in a quiet room for a few days before meeting other pets."
        },
        {
          id: "cat-exercise",
          category: "Exercise",
          title: "Indoor Enrichment & Play",
          description: "Short bursts of interactive play satisfy a cat's natural hunting instinct.",
          tips: [
            "Play two 10-15 minute wand-toy sessions before evening meals.",
            "Offer vertical spaces like window perches or cat shelves.",
            "Rotate simple cardboard boxes and paper bags to keep curiosity fresh."
          ],
          vetTip: "End wand play by letting your cat 'catch' the toy, then serve dinner."
        }
      ]
    },
    rabbit: {
      label: "Rabbit",
      heading: "Rabbit Care Guides",
      summary: "High-fiber hay diets, gentle grooming, health checks, and safe hopping space.",
      image: "../images/care/rabbit-care.svg",
      alt: "Rabbit care illustration",
      guides: [
        {
          id: "rabbit-feeding",
          category: "Feeding",
          title: "Hay-First Rabbit Diet",
          description: "About 80% of a rabbit's daily intake should be fresh grass hay for gut health.",
          tips: [
            "Provide unlimited Timothy or meadow hay and clean water in a heavy bowl.",
            "Add fresh leafy greens daily (coriander, romaine, mint) and measured pellets.",
            "Keep sugary treats like carrots and apple slices to tiny occasional bites."
          ],
          vetTip: "If a rabbit stops eating or passing droppings for 12 hours, see a vet urgently."
        },
        {
          id: "rabbit-grooming",
          category: "Grooming",
          title: "Shedding & Never-Bathe Rule",
          description: "Rabbits stay clean naturally and should never be submerged in water baths.",
          tips: [
            "Brush gently 2-3 times a week (daily during seasonal molts) to avoid fur ingestion.",
            "Spot-clean muddy paws with a slightly damp cloth and dry immediately.",
            "Check front teeth and trim nails every 4-6 weeks."
          ],
          vetTip: "Full water baths can cause dangerous stress and hypothermia in rabbits."
        },
        {
          id: "rabbit-vaccines",
          category: "Vaccines",
          title: "Vet Checks & Parasite Safety",
          description: "Regular exotic-pet vet visits protect teeth, ears, and digestive health.",
          tips: [
            "Ask your local vet about RHDV vaccine availability in your area.",
            "Inspect ears monthly for dry crusts that can indicate ear mites.",
            "Keep indoor rooms cool (18-24 C); rabbits overheat easily in summer."
          ],
          vetTip: "Provide a cool ceramic tile in summer so your bunny can rest comfortably."
        },
        {
          id: "rabbit-exercise",
          category: "Exercise",
          title: "Bunny-Proofed Hopping Time",
          description: "Rabbits need several hours outside their pen daily to stretch and explore.",
          tips: [
            "Cover electrical cords and keep houseplants out of reach before floor time.",
            "Lay down cotton rugs or mats so paws do not slip on tile floors.",
            "Offer untreated cardboard tunnels and willow sticks for safe chewing."
          ],
          vetTip: "Always support both the chest and hindquarters when lifting a rabbit."
        }
      ]
    },
    bird: {
      label: "Bird",
      heading: "Bird Care Guides",
      summary: "Varied nutrition, feather care, avian checkups, and safe out-of-cage flight.",
      image: "../images/care/bird-care.svg",
      alt: "Bird care illustration",
      guides: [
        {
          id: "bird-feeding",
          category: "Feeding",
          title: "Pellets, Greens & Clean Water",
          description: "A seed-only diet lacks vitamins; pair formulated pellets with fresh produce.",
          tips: [
            "Offer 60-70% quality pellets, 20-25% leafy greens/veggies, and limited seeds.",
            "Remove uneaten fresh fruit or vegetables after 3-4 hours so they stay fresh.",
            "Avoid avocado, caffeine, chocolate, salt, and onion—they are toxic to birds."
          ],
          vetTip: "Change drinking water at least twice daily and wash bowls with hot water."
        },
        {
          id: "bird-grooming",
          category: "Grooming",
          title: "Misting Baths & Perch Variety",
          description: "Bathing keeps feathers glossy and reduces dry skin dust.",
          tips: [
            "Offer a shallow lukewarm bath dish or gentle warm-water mist 2-3 times weekly.",
            "Use natural wood perches of varied widths to keep nails and feet healthy.",
            "Keep cages away from kitchen Teflon fumes, incense, and cold drafts."
          ],
          vetTip: "Never use sandpaper perch covers; they irritate sensitive bird feet."
        },
        {
          id: "bird-vaccines",
          category: "Vaccines",
          title: "Avian Wellness & Quarantine",
          description: "Birds hide illness well, so routine avian vet checkups are essential.",
          tips: [
            "Quarantine any newly adopted bird in a separate room for 30 days.",
            "Watch daily droppings, appetite, and posture for early signs of stress.",
            "Keep an avian vet's contact saved before an emergency happens."
          ],
          vetTip: "Fluffed feathers and sitting quietly at the cage floor warrant a prompt vet call."
        },
        {
          id: "bird-exercise",
          category: "Exercise",
          title: "Safe Flight & Foraging Play",
          description: "Social birds need daily out-of-cage flight and foraging challenges.",
          tips: [
            "Close windows, draw curtains, and turn off ceiling fans before opening the cage.",
            "Rotate wooden, paper, and rope-free chew toys every 1-2 weeks.",
            "Hide small treats inside folded paper cups to encourage natural foraging."
          ],
          vetTip: "At least 10-12 hours of quiet, dark sleep keeps companion birds calm."
        }
      ]
    }
  };

  /**
   * Safe wrapper around storage.js getItem so corrupted JSON never crashes the page.
   */
  function readBookmarks() {
    var stored;
    if (typeof getItem === "function") {
      stored = getItem(BOOKMARKS_KEY, []);
    } else {
      try {
        var raw = window.localStorage.getItem(BOOKMARKS_KEY);
        stored = raw ? JSON.parse(raw) : [];
      } catch (err) {
        stored = [];
      }
    }
    return Array.isArray(stored) ? stored : [];
  }

  /**
   * Safe wrapper around storage.js setItem.
   */
  function saveBookmarks(list) {
    if (typeof setItem === "function") {
      setItem(BOOKMARKS_KEY, list);
      return;
    }
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
    } catch (err) {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  /**
   * Finds a guide object across all pets by its unique ID.
   */
  function findGuideById(guideId) {
    var keys = Object.keys(CARE_DATA);
    for (var i = 0; i < keys.length; i += 1) {
      var petKey = keys[i];
      var petGroup = CARE_DATA[petKey];
      for (var j = 0; j < petGroup.guides.length; j += 1) {
        if (petGroup.guides[j].id === guideId) {
          return {
            petKey: petKey,
            petLabel: petGroup.label,
            guide: petGroup.guides[j]
          };
        }
      }
    }
    return null;
  }

  /**
   * Toggles a guide ID in the saved bookmarks array and re-renders cards & list.
   */
  function toggleBookmark(guideId) {
    var bookmarks = readBookmarks();
    var index = bookmarks.indexOf(guideId);
    if (index === -1) {
      bookmarks.push(guideId);
    } else {
      bookmarks.splice(index, 1);
    }
    saveBookmarks(bookmarks);
    renderCards();
    renderBookmarks();
  }

  /**
   * Renders the active pet's banner and 4 guide cards.
   */
  function renderCards() {
    var petData = CARE_DATA[activePet];
    if (!petData) {
      return;
    }

    var imgEl = document.getElementById("care-pet-img");
    var headingEl = document.getElementById("care-pet-heading");
    var summaryEl = document.getElementById("care-pet-summary");
    var panelEl = document.getElementById("care-tabpanel");
    var gridEl = document.getElementById("care-cards-grid");

    if (imgEl) {
      imgEl.src = petData.image;
      imgEl.alt = petData.alt;
    }
    if (headingEl) {
      headingEl.textContent = petData.heading;
    }
    if (summaryEl) {
      summaryEl.textContent = petData.summary;
    }
    if (panelEl) {
      panelEl.setAttribute("aria-labelledby", "tab-" + activePet);
    }
    if (!gridEl) {
      return;
    }

    var bookmarks = readBookmarks();
    gridEl.innerHTML = "";

    petData.guides.forEach(function (guide) {
      var isSaved = bookmarks.indexOf(guide.id) !== -1;

      var card = document.createElement("article");
      card.className = "paw-card care-guide-card";

      var body = document.createElement("div");
      body.className = "paw-card-body";

      // Header row: Category badge + Star bookmark button
      var headerRow = document.createElement("div");
      headerRow.className = "care-guide-header";

      var badge = document.createElement("span");
      badge.className = "paw-badge paw-badge-orange";
      badge.textContent = guide.category;

      var starBtn = document.createElement("button");
      starBtn.type = "button";
      starBtn.className = "care-star-btn" + (isSaved ? " is-bookmarked" : "");
      starBtn.setAttribute("aria-pressed", isSaved ? "true" : "false");
      starBtn.setAttribute(
        "aria-label",
        (isSaved ? "Remove bookmark for " : "Bookmark ") + petData.label + " " + guide.category + " guide"
      );

      var starIcon = document.createElement("span");
      starIcon.className = "care-star-icon";
      starIcon.setAttribute("aria-hidden", "true");
      starIcon.textContent = isSaved ? "★" : "☆";

      var starLabel = document.createElement("span");
      starLabel.textContent = isSaved ? "Saved" : "Save";

      starBtn.appendChild(starIcon);
      starBtn.appendChild(starLabel);
      starBtn.addEventListener("click", function () {
        toggleBookmark(guide.id);
      });

      headerRow.appendChild(badge);
      headerRow.appendChild(starBtn);

      // Card title and summary
      var title = document.createElement("h3");
      title.className = "paw-card-title";
      title.textContent = guide.title;

      var desc = document.createElement("p");
      desc.className = "paw-card-meta mb-2";
      desc.textContent = guide.description;

      // Bullet tips list
      var tipsList = document.createElement("ul");
      tipsList.className = "care-guide-tips mb-3";
      guide.tips.forEach(function (tipText) {
        var li = document.createElement("li");
        li.textContent = tipText;
        tipsList.appendChild(li);
      });

      // Highlighted vet tip box
      var tipBox = document.createElement("div");
      tipBox.className = "care-guide-tip-box";
      var strong = document.createElement("strong");
      strong.textContent = "Vet tip: ";
      tipBox.appendChild(strong);
      tipBox.appendChild(document.createTextNode(guide.vetTip));

      body.appendChild(headerRow);
      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(tipsList);
      body.appendChild(tipBox);

      card.appendChild(body);
      gridEl.appendChild(card);
    });
  }

  /**
   * Renders the "My bookmarks" list from localStorage.
   */
  function renderBookmarks() {
    var listEl = document.getElementById("bookmarks-list");
    var emptyEl = document.getElementById("bookmarks-empty");
    var countEl = document.getElementById("bookmarks-count");
    if (!listEl || !emptyEl || !countEl) {
      return;
    }

    var savedIds = readBookmarks();
    var validItems = [];
    savedIds.forEach(function (id) {
      var found = findGuideById(id);
      if (found) {
        validItems.push(found);
      }
    });

    countEl.textContent = validItems.length + " saved";
    listEl.innerHTML = "";

    if (validItems.length === 0) {
      emptyEl.hidden = false;
      listEl.hidden = true;
      return;
    }

    emptyEl.hidden = true;
    listEl.hidden = false;

    validItems.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "care-bookmark-item";

      var jumpBtn = document.createElement("button");
      jumpBtn.type = "button";
      jumpBtn.className = "care-bookmark-link";
      jumpBtn.textContent = item.guide.title;

      var sub = document.createElement("span");
      sub.className = "care-bookmark-sub";
      sub.textContent = item.petLabel + " · " + item.guide.category;
      jumpBtn.appendChild(sub);

      jumpBtn.addEventListener("click", function () {
        selectPetTab(item.petKey);
        var panel = document.getElementById("care-tabpanel");
        if (panel) {
          panel.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "care-bookmark-remove";
      removeBtn.setAttribute("aria-label", "Remove " + item.guide.title + " from bookmarks");
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", function () {
        toggleBookmark(item.guide.id);
      });

      li.appendChild(jumpBtn);
      li.appendChild(removeBtn);
      listEl.appendChild(li);
    });
  }

  /**
   * Switches the active pet tab and updates the feeding calculator selector to match.
   */
  function selectPetTab(petKey) {
    if (!CARE_DATA[petKey]) {
      return;
    }
    activePet = petKey;

    var tabButtons = document.querySelectorAll(".care-tab-btn");
    tabButtons.forEach(function (btn) {
      var isSelected = btn.getAttribute("data-pet") === petKey;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
      btn.setAttribute("tabindex", isSelected ? "0" : "-1");
    });

    // Keep the feeding calculator's pet dropdown synced when switching tabs
    var calcSelect = document.getElementById("calc-pet-type");
    if (calcSelect) {
      calcSelect.value = petKey;
    }

    renderCards();
  }

  /**
   * Wires click and Left/Right arrow keyboard navigation on pet tabs.
   */
  function initTabs() {
    var tabButtons = Array.prototype.slice.call(document.querySelectorAll(".care-tab-btn"));
    tabButtons.forEach(function (btn, index) {
      btn.addEventListener("click", function () {
        selectPetTab(btn.getAttribute("data-pet"));
      });

      btn.addEventListener("keydown", function (event) {
        var nextIndex = null;
        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % tabButtons.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          var targetBtn = tabButtons[nextIndex];
          selectPetTab(targetBtn.getAttribute("data-pet"));
          targetBtn.focus();
        }
      });
    });
  }

  /**
   * Wires the feeding calculator form with validation and clear red/teal messages.
   */
  function initFeedingCalculator() {
    var form = document.getElementById("feeding-calc-form");
    var weightInput = document.getElementById("pet-weight");
    var petSelect = document.getElementById("calc-pet-type");
    var feedbackEl = document.getElementById("calc-feedback");
    if (!form || !weightInput || !petSelect || !feedbackEl) {
      return;
    }

    function showFeedback(message, isError) {
      feedbackEl.innerHTML = "";
      var box = document.createElement("div");
      box.className = isError ? "care-calc-error error-text" : "care-calc-result success-text";
      box.textContent = message;
      feedbackEl.appendChild(box);
      weightInput.setAttribute("aria-invalid", isError ? "true" : "false");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var raw = weightInput.value.trim();
      var weight = Number(raw);

      if (raw === "" || isNaN(weight) || !isFinite(weight) || weight <= 0) {
        showFeedback("Please enter a valid pet weight greater than 0 kg.", true);
        return;
      }

      if (weight > 120) {
        showFeedback("Please enter a realistic pet weight (120 kg or less).", true);
        return;
      }

      var petType = petSelect.value || "dog";
      var rate = FEEDING_RATES[petType] || FEEDING_RATES.dog;
      var petName = CARE_DATA[petType] ? CARE_DATA[petType].label : "Pet";
      var gramsPerDay = Math.round(weight * rate.gramsPerKg);

      showFeedback(
        "Recommended for a " +
          weight +
          " kg " +
          petName +
          ": " +
          gramsPerDay +
          " grams per day (" +
          rate.meals +
          " of " +
          rate.note +
          ").",
        false
      );
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTabs();
    initFeedingCalculator();
    renderCards();
    renderBookmarks();
  });
})();
