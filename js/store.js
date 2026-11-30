(function (global) {
  "use strict";

  var PawHome = (global.PawHome = global.PawHome || {});

  var STORAGE_KEYS = {
    APPLICATIONS: "pawhome_applications_v1",
    DRAFT: "pawhome_adopt_draft_v1",
    QUIZ: "pawhome_quiz_v1",
    FAVORITES: "pawhome_favorites_v1"
  };

  function safeRead(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Ignore storage quota / private-browsing errors cleanly
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function ensureInitialized() {
    var existing = safeRead(STORAGE_KEYS.APPLICATIONS, null);
    if (!Array.isArray(existing) || existing.length === 0) {
      var seeded = clone(PawHome.data.INITIAL_APPLICATIONS);
      safeWrite(STORAGE_KEYS.APPLICATIONS, seeded);
      return seeded;
    }
    return existing;
  }

  function getApplications() {
    return ensureInitialized();
  }

  function getActiveApplicationsCount() {
    return getApplications().filter(function (app) {
      return app.status !== "Cancelled";
    }).length;
  }

  function generateNextReferenceId(apps) {
    var maxSeq = 0;
    apps.forEach(function (app) {
      var match = /^PH-2026-(\d{4})$/.exec(app.id || "");
      if (match) {
        var n = parseInt(match[1], 10);
        if (n > maxSeq) maxSeq = n;
      }
    });
    var nextNum = String(maxSeq + 1).padStart(4, "0");
    return "PH-2026-" + nextNum;
  }

  function formatTodayPakistani() {
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var d = new Date();
    var day = String(d.getDate()).padStart(2, "0");
    return day + " " + months[d.getMonth()] + " " + d.getFullYear();
  }

  function addApplication(payload) {
    var apps = getApplications();
    var refId = payload.id || generateNextReferenceId(apps);

    var duplicate = apps.find(function (a) {
      return a.id === refId;
    });
    if (duplicate) {
      return duplicate;
    }

    var pet = PawHome.data.getPetById(payload.petId);
    var newApp = {
      id: refId,
      petId: pet.id,
      petName: pet.name,
      petBreed: pet.shortBreed || pet.breed,
      petFee: pet.fee,
      submittedDate: payload.submittedDate || formatTodayPakistani(),
      status: "Submitted",
      applicantName: payload.applicantName,
      applicantEmail: payload.applicantEmail,
      applicantPhone: payload.applicantPhone,
      residenceType: payload.residenceType,
      hasYard: payload.hasYard,
      hoursAlone: payload.hoursAlone,
      experience: payload.experience
    };

    var updated = [newApp].concat(apps);
    safeWrite(STORAGE_KEYS.APPLICATIONS, updated);
    return newApp;
  }

  function cancelApplication(appId) {
    var apps = getApplications();
    var updated = apps.map(function (app) {
      if (app.id === appId) {
        return Object.assign({}, app, { status: "Cancelled" });
      }
      return app;
    });
    safeWrite(STORAGE_KEYS.APPLICATIONS, updated);
    return updated;
  }

  function resetDemoApplications() {
    var seeded = clone(PawHome.data.INITIAL_APPLICATIONS);
    safeWrite(STORAGE_KEYS.APPLICATIONS, seeded);
    return seeded;
  }

  function getDefaultDraft(petId) {
    return {
      petId: petId || "bruno",
      step: 1,
      applicantName: "",
      applicantEmail: "",
      applicantPhone: "",
      residenceType: "House",
      hasYard: "Yes",
      hoursAlone: "3-5 hours",
      experience: "Had pets before",
      confirmedApp: null
    };
  }

  function getDraft() {
    var stored = safeRead(STORAGE_KEYS.DRAFT, null);
    if (!stored) return getDefaultDraft("bruno");
    return Object.assign(getDefaultDraft(stored.petId || "bruno"), stored);
  }

  function saveDraft(draft) {
    safeWrite(STORAGE_KEYS.DRAFT, draft);
  }

  function resetDraft(petId) {
    var fresh = getDefaultDraft(petId || "bruno");
    safeWrite(STORAGE_KEYS.DRAFT, fresh);
    return fresh;
  }

  function getQuizState() {
    return (
      safeRead(STORAGE_KEYS.QUIZ, null) || {
        currentQuestion: 0,
        answers: {},
        completed: false
      }
    );
  }

  function saveQuizState(state) {
    safeWrite(STORAGE_KEYS.QUIZ, state);
  }

  function resetQuizState() {
    var fresh = { currentQuestion: 0, answers: {}, completed: false };
    safeWrite(STORAGE_KEYS.QUIZ, fresh);
    return fresh;
  }

  function getFavorites() {
    var favs = safeRead(STORAGE_KEYS.FAVORITES, null);
    return Array.isArray(favs) ? favs : ["bruno"];
  }

  function toggleFavorite(petId) {
    var favs = getFavorites();
    var idx = favs.indexOf(petId);
    if (idx >= 0) {
      favs.splice(idx, 1);
    } else {
      favs.push(petId);
    }
    safeWrite(STORAGE_KEYS.FAVORITES, favs);
    return favs;
  }

  PawHome.store = {
    getApplications: getApplications,
    getActiveApplicationsCount: getActiveApplicationsCount,
    generateNextReferenceId: generateNextReferenceId,
    addApplication: addApplication,
    cancelApplication: cancelApplication,
    resetDemoApplications: resetDemoApplications,
    getDraft: getDraft,
    saveDraft: saveDraft,
    resetDraft: resetDraft,
    getQuizState: getQuizState,
    saveQuizState: saveQuizState,
    resetQuizState: resetQuizState,
    getFavorites: getFavorites,
    toggleFavorite: toggleFavorite
  };
})(window);
