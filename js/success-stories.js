/* ==========================================================================
   Paw Home - Success Stories Page Script (js/success-stories.js)
   ==========================================================================
   Handles:
     1. STORIES array with 8 realistic adoption stories (3 featured)
     2. Bootstrap carousel at the top generated from featured stories
        (always shows all featured stories regardless of the species filter)
     3. Rendering story cards into #story-grid with map() and HTML escaping
     4. Filtering STORIES by data-species ("All", "Dog", "Cat", "Rabbit", "Bird")
     5. Empty-state message ("No stories for this species yet") + "Show all" button
     6. Heart like buttons persisted as an array of IDs in localStorage
        under 'ph_story_likes' (resets corrupted/missing data to [])
   ========================================================================== */

(function () {
  var LIKES_KEY = "ph_story_likes";

  // 8 adoption stories covering Dog, Cat, Rabbit, and Bird (3 marked featured: true)
  var STORIES = [
    {
      id: 1,
      species: "Dog",
      petName: "Bruno",
      adopterName: "Hira",
      quote: "Bruno waits by the gate every morning for our Trail 5 walk in Islamabad and never leaves my side.",
      baseLikes: 24,
      featured: true,
      image: "../images/pets/bruno.jpg",
      imageAlt: "Bruno the German Shepherd resting outdoors in the sun"
    },
    {
      id: 2,
      species: "Cat",
      petName: "Misty",
      adopterName: "Zainab & Tariq",
      quote: "Misty went from hiding under the sofa to greeting us with happy chirps every morning in Sector G-11.",
      baseLikes: 19,
      featured: true,
      image: "../images/pets/misty.jpg",
      imageAlt: "Misty the Siamese cat relaxing indoors"
    },
    {
      id: 3,
      species: "Rabbit",
      petName: "Snowy",
      adopterName: "Sana",
      quote: "Fresh coriander at 5 PM is Snowy's favorite routine, and she hops around our living room every evening.",
      baseLikes: 15,
      featured: true,
      image: "../images/pets/snowy.jpg",
      imageAlt: "Snowy the white Holland Lop rabbit sitting on a soft rug"
    },
    {
      id: 4,
      species: "Dog",
      petName: "Sheru",
      adopterName: "The Malik Family",
      quote: "Rescued near Chaklala, Sheru warmed up to our kids on day one and loves quiet afternoons in the courtyard.",
      baseLikes: 21,
      featured: false,
      image: "../images/pets/sheru.jpg",
      imageAlt: "Sheru the Indian Pariah Dog standing calmly outdoors"
    },
    {
      id: 5,
      species: "Cat",
      petName: "Coco",
      adopterName: "Amina",
      quote: "Coco sat beside my laptop while I worked from home on her very first day and made our flat feel complete.",
      baseLikes: 17,
      featured: false,
      image: "../images/pets/coco.jpg",
      imageAlt: "Coco the black Domestic Shorthair cat lounging on a bed"
    },
    {
      id: 6,
      species: "Dog",
      petName: "Daisy",
      adopterName: "Dr. Usman",
      quote: "Daisy brings her favorite yellow tennis ball to every single visitor who walks into our Sector F-7 home.",
      baseLikes: 14,
      featured: false,
      image: "../images/pets/daisy.jpg",
      imageAlt: "Daisy the Labrador Retriever smiling outdoors"
    },
    {
      id: 7,
      species: "Bird",
      petName: "Kiwi",
      adopterName: "Bilal",
      quote: "Within two weeks of adoption, Kiwi learned to whistle our doorbell tune every morning at breakfast.",
      baseLikes: 12,
      featured: false,
      image: "../images/pets/kiwi.jpg",
      imageAlt: "Kiwi the Cockatiel perched calmly"
    },
    {
      id: 8,
      species: "Rabbit",
      petName: "Pepper",
      adopterName: "Nadia",
      quote: "Pepper settled straight into his indoor playpen with cardboard tunnels and greets us with joyful hops.",
      baseLikes: 11,
      featured: false,
      image: "",
      imageAlt: "Pepper the Mini Rex rabbit relaxing in his new Islamabad home"
    }
  ];

  var activeSpecies = "All";

  /**
   * Escapes special HTML characters so text inserted into HTML templates is safe.
   * @param {string} value
   * @returns {string}
   */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Reads 'ph_story_likes' from localStorage using storage.js getItem().
   * If missing or corrupted (not an array), resets it to [].
   * @returns {number[]} Array of liked story IDs.
   */
  function getLikedIds() {
    var stored = typeof getItem === "function" ? getItem(LIKES_KEY, []) : [];

    if (!Array.isArray(stored)) {
      if (typeof setItem === "function") {
        setItem(LIKES_KEY, []);
      }
      return [];
    }

    // Keep only valid numeric IDs
    return stored.filter(function (id) {
      return typeof id === "number";
    });
  }

  /**
   * Saves the array of liked story IDs back into localStorage ('ph_story_likes').
   * @param {number[]} likedIds
   */
  function saveLikedIds(likedIds) {
    if (typeof setItem === "function") {
      setItem(LIKES_KEY, likedIds);
    }
  }

  /**
   * Toggles a story ID inside the 'ph_story_likes' array, then re-renders the grid.
   * @param {number} storyId
   */
  function toggleLike(storyId) {
    var likedIds = getLikedIds();
    var index = likedIds.indexOf(storyId);

    if (index === -1) {
      likedIds.push(storyId);
    } else {
      likedIds.splice(index, 1);
    }

    saveLikedIds(likedIds);
    renderStories();
  }

  /**
   * Builds the photo area HTML: uses an <img> when story.image is provided,
   * or a CSS placeholder with role="img" and aria-label when image is empty.
   * @param {Object} story
   * @param {string} imgClass
   * @returns {string}
   */
  function buildPhotoHtml(story, imgClass) {
    var safeAlt = escapeHtml(story.imageAlt || story.petName + " adoption photo");

    if (story.image) {
      return (
        '<img src="' +
        escapeHtml(story.image) +
        '" alt="' +
        safeAlt +
        '" class="' +
        imgClass +
        '" onerror="this.onerror=null; pawLayout.handleImageError(this);">'
      );
    }

    return (
      '<div class="story-img-placeholder" role="img" aria-label="' +
      safeAlt +
      '">' +
      '<span class="story-placeholder-tag">' +
      escapeHtml(story.species) +
      "</span>" +
      '<span class="story-placeholder-label">' +
      escapeHtml(story.petName) +
      "</span>" +
      "</div>"
    );
  }

  /**
   * Generates the top Bootstrap carousel from STORIES items where featured === true.
   * Always displays all featured stories regardless of the active species filter.
   */
  function renderFeaturedCarousel() {
    var indicatorsEl = document.getElementById("featured-carousel-indicators");
    var innerEl = document.getElementById("featured-carousel-inner");
    if (!indicatorsEl || !innerEl) {
      return;
    }

    var featuredStories = STORIES.filter(function (story) {
      return story.featured === true;
    });

    indicatorsEl.innerHTML = featuredStories
      .map(function (story, index) {
        var isFirst = index === 0;
        return (
          '<button type="button" data-bs-target="#featuredStoriesCarousel" data-bs-slide-to="' +
          index +
          '"' +
          (isFirst ? ' class="active" aria-current="true"' : "") +
          ' aria-label="Featured story ' +
          (index + 1) +
          ": " +
          escapeHtml(story.petName) +
          '"></button>'
        );
      })
      .join("");

    innerEl.innerHTML = featuredStories
      .map(function (story, index) {
        var isFirst = index === 0;
        return (
          '<div class="carousel-item' +
          (isFirst ? " active" : "") +
          '">' +
          '<div class="row align-items-center g-0">' +
          '<div class="col-12 col-md-5">' +
          '<div class="stories-slide-media">' +
          buildPhotoHtml(story, "stories-slide-img") +
          "</div>" +
          "</div>" +
          '<div class="col-12 col-md-7">' +
          '<div class="stories-slide-content">' +
          '<span class="paw-badge paw-badge-orange mb-2">Featured &middot; ' +
          escapeHtml(story.species) +
          "</span>" +
          '<h3 class="h4 mb-1">' +
          escapeHtml(story.petName) +
          "</h3>" +
          '<p class="paw-card-meta mb-3">Adopted by ' +
          escapeHtml(story.adopterName) +
          "</p>" +
          '<blockquote class="stories-slide-quote">"' +
          escapeHtml(story.quote) +
          '"</blockquote>' +
          "</div>" +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  /**
   * Resets the species filter back to "All" and updates button states.
   */
  function showAllStories() {
    activeSpecies = "All";
    var buttons = document.querySelectorAll("#story-filter-buttons .stories-filter-btn");
    buttons.forEach(function (btn) {
      var isAll = btn.getAttribute("data-species") === "All";
      btn.classList.toggle("is-active", isAll);
      btn.setAttribute("aria-pressed", String(isAll));
    });
    renderStories();
  }

  /**
   * Filters STORIES by activeSpecies, updates "Showing X stories",
   * renders cards into #story-grid with map(), and re-applies saved likes.
   */
  function renderStories() {
    var gridEl = document.getElementById("story-grid");
    var countEl = document.getElementById("stories-count");
    if (!gridEl) {
      return;
    }

    var filtered = STORIES.filter(function (story) {
      return activeSpecies === "All" || story.species === activeSpecies;
    });

    if (countEl) {
      var label = filtered.length === 1 ? "story" : "stories";
      countEl.textContent = "Showing " + filtered.length + " " + label;
    }

    // Empty state when no stories match the selected species
    if (filtered.length === 0) {
      gridEl.innerHTML =
        '<div class="col-12">' +
        '<div class="paw-card">' +
        '<div class="paw-card-body text-center py-4">' +
        '<h3 class="paw-card-title">No stories for this species yet</h3>' +
        '<p class="paw-card-meta mb-3">Check back soon or view all adoption stories.</p>' +
        '<div><button type="button" id="show-all-stories-btn" class="btn-paw-outline">Show all</button></div>' +
        "</div>" +
        "</div>" +
        "</div>";

      var showAllBtn = document.getElementById("show-all-stories-btn");
      if (showAllBtn) {
        showAllBtn.addEventListener("click", showAllStories);
      }
      return;
    }

    var likedIds = getLikedIds();

    gridEl.innerHTML = filtered
      .map(function (story) {
        var isLiked = likedIds.indexOf(story.id) !== -1;
        var likeCount = story.baseLikes + (isLiked ? 1 : 0);

        return (
          '<div class="col-12 col-md-6 col-lg-4">' +
          '<article class="paw-card">' +
          '<div class="paw-card-img-wrap">' +
          buildPhotoHtml(story, "paw-card-img") +
          "</div>" +
          '<div class="paw-card-body">' +
          '<span class="paw-badge paw-badge-orange align-self-start mb-2">' +
          escapeHtml(story.species) +
          "</span>" +
          '<h3 class="paw-card-title">' +
          escapeHtml(story.petName) +
          "</h3>" +
          '<p class="paw-card-meta">Adopted by ' +
          escapeHtml(story.adopterName) +
          "</p>" +
          '<blockquote class="story-quote">"' +
          escapeHtml(story.quote) +
          '"</blockquote>' +
          '<div class="story-card-footer">' +
          '<button type="button" class="story-like-btn' +
          (isLiked ? " is-liked" : "") +
          '" data-story-id="' +
          story.id +
          '" aria-pressed="' +
          String(isLiked) +
          '" aria-label="Like ' +
          escapeHtml(story.petName) +
          ' story">' +
          '<span class="story-heart-icon" aria-hidden="true">' +
          (isLiked ? "&#9829;" : "&#9825;") +
          "</span>" +
          "<span>" +
          likeCount +
          "</span>" +
          "</button>" +
          "</div>" +
          "</div>" +
          "</article>" +
          "</div>"
        );
      })
      .join("");

    // Wire click events onto the rendered heart buttons
    var likeButtons = gridEl.querySelectorAll(".story-like-btn");
    likeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var storyId = Number(btn.getAttribute("data-story-id"));
        if (!isNaN(storyId)) {
          toggleLike(storyId);
        }
      });
    });
  }

  /**
   * Attaches click handlers to the species filter buttons and renders initial UI.
   */
  function initSuccessStoriesPage() {
    var filterButtons = document.querySelectorAll("#story-filter-buttons .stories-filter-btn");

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeSpecies = btn.getAttribute("data-species") || "All";

        filterButtons.forEach(function (otherBtn) {
          var isSelected = otherBtn === btn;
          otherBtn.classList.toggle("is-active", isSelected);
          otherBtn.setAttribute("aria-pressed", String(isSelected));
        });

        renderStories();
      });
    });

    renderFeaturedCarousel();
    renderStories();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSuccessStoriesPage);
  } else {
    initSuccessStoriesPage();
  }
})();
