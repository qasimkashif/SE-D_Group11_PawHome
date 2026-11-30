(function (global) {
  "use strict";

  var PawHome = (global.PawHome = global.PawHome || {});

  function createPetSvg(pet) {
    var palettes = {
      bruno: { bg: "#FDE8D7", coat: "#D49553", ear: "#9E642C", accent: "#E8743B" },
      luna: { bg: "#ECEBF3", coat: "#F7F6FA", ear: "#D9C2CE", accent: "#2A9D8F" },
      simba: { bg: "#FBEBD3", coat: "#E5AA4D", ear: "#B87A24", accent: "#E8743B" },
      milo: { bg: "#E6F4F1", coat: "#C87D4B", ear: "#6D3F22", accent: "#2A9D8F" },
      coco: { bg: "#F4EDE6", coat: "#EDE0D4", ear: "#5B4636", accent: "#E8743B" },
      bella: { bg: "#EAECEF", coat: "#B87D4B", ear: "#2B2D42", accent: "#2B2D42" }
    };
    var p = palettes[pet.id] || palettes.bruno;

    if (pet.species === "Cat") {
      return (
        '<svg viewBox="0 0 280 210" width="100%" height="100%" role="img" aria-label="' +
        pet.name +
        " the " +
        pet.breed +
        '">' +
        '<rect width="280" height="210" fill="' + p.bg + '"/>' +
        '<circle cx="140" cy="118" r="64" fill="' + p.coat + '" stroke="#2B2D42" stroke-width="3"/>' +
        '<polygon points="86,86 76,34 118,66" fill="' + p.coat + '" stroke="#2B2D42" stroke-width="3" stroke-linejoin="round"/>' +
        '<polygon points="194,86 204,34 162,66" fill="' + p.coat + '" stroke="#2B2D42" stroke-width="3" stroke-linejoin="round"/>' +
        '<polygon points="90,78 84,48 110,68" fill="' + p.ear + '"/>' +
        '<polygon points="190,78 196,48 170,68" fill="' + p.ear + '"/>' +
        '<ellipse cx="116" cy="112" rx="7" ry="9" fill="#2B2D42"/>' +
        '<ellipse cx="164" cy="112" rx="7" ry="9" fill="#2B2D42"/>' +
        '<circle cx="114" cy="109" r="2.5" fill="#FFFFFF"/>' +
        '<circle cx="162" cy="109" r="2.5" fill="#FFFFFF"/>' +
        '<polygon points="140,126 133,119 147,119" fill="#E8743B"/>' +
        '<path d="M128 134 Q134 140 140 133 Q146 140 152 134" fill="none" stroke="#2B2D42" stroke-width="2.5" stroke-linecap="round"/>' +
        '<line x1="72" y1="120" x2="104" y2="124" stroke="#2B2D42" stroke-width="2" stroke-linecap="round"/>' +
        '<line x1="72" y1="130" x2="104" y2="130" stroke="#2B2D42" stroke-width="2" stroke-linecap="round"/>' +
        '<line x1="208" y1="120" x2="176" y2="124" stroke="#2B2D42" stroke-width="2" stroke-linecap="round"/>' +
        '<line x1="208" y1="130" x2="176" y2="130" stroke="#2B2D42" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="114" y="168" width="52" height="12" rx="6" fill="' + p.accent + '"/>' +
        '<circle cx="140" cy="179" r="5" fill="#FFD166" stroke="#2B2D42" stroke-width="1.5"/>' +
        "</svg>"
      );
    }

    return (
      '<svg viewBox="0 0 280 210" width="100%" height="100%" role="img" aria-label="' +
      pet.name +
      " the " +
      pet.breed +
      '">' +
      '<rect width="280" height="210" fill="' + p.bg + '"/>' +
      '<ellipse cx="86" cy="106" rx="22" ry="42" transform="rotate(14 86 106)" fill="' + p.ear + '" stroke="#2B2D42" stroke-width="3"/>' +
      '<ellipse cx="194" cy="106" rx="22" ry="42" transform="rotate(-14 194 106)" fill="' + p.ear + '" stroke="#2B2D42" stroke-width="3"/>' +
      '<circle cx="140" cy="112" r="56" fill="' + p.coat + '" stroke="#2B2D42" stroke-width="3"/>' +
      '<ellipse cx="140" cy="132" rx="30" ry="22" fill="#FFF6EC"/>' +
      '<circle cx="118" cy="102" r="6.5" fill="#2B2D42"/>' +
      '<circle cx="162" cy="102" r="6.5" fill="#2B2D42"/>' +
      '<circle cx="116" cy="100" r="2.2" fill="#FFFFFF"/>' +
      '<circle cx="160" cy="100" r="2.2" fill="#FFFFFF"/>' +
      '<ellipse cx="140" cy="122" rx="11" ry="8" fill="#2B2D42"/>' +
      '<path d="M126 138 Q140 148 154 138" fill="none" stroke="#2B2D42" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M134 143 Q140 154 146 143" fill="#E8743B" stroke="#2B2D42" stroke-width="1.8"/>' +
      '<rect x="110" y="166" width="60" height="12" rx="6" fill="' + p.accent + '"/>' +
      '<circle cx="140" cy="178" r="5" fill="#FFD166" stroke="#2B2D42" stroke-width="1.5"/>' +
      "</svg>"
    );
  }

  var PETS = [
    {
      id: "bruno",
      name: "Bruno",
      species: "Dog",
      breed: "Labrador",
      age: "2 yrs",
      gender: "Male",
      fee: "Rs. 3,000",
      location: "F-7 Shelter, Islamabad",
      vaccinated: "Vaccinated & Microchipped",
      energy: "High",
      size: "Large",
      homeFit: "House with yard or active daily walker",
      tags: ["Active Lifestyle Fit", "Kid-Friendly", "House Trained"],
      bio: "Bruno is a cheerful 2-year-old Labrador who loves morning jogs around Fatima Jinnah Park and gentle belly rubs."
    },
    {
      id: "luna",
      name: "Luna",
      species: "Cat",
      breed: "Persian Cat",
      shortBreed: "Cat",
      age: "8 mo",
      gender: "Female",
      fee: "Rs. 2,500",
      location: "Bahria Town Foster, Rawalpindi",
      vaccinated: "Vaccinated & Litter-Trained",
      energy: "Low",
      size: "Small",
      homeFit: "Quiet apartment or calm home",
      tags: ["Calm Indoor Companion", "Apartment Friendly", "Low Maintenance"],
      bio: "Luna is an affectionate 8-month-old Persian kitten who adores sunny window sills, quiet evenings, and soft brushing."
    },
    {
      id: "simba",
      name: "Simba",
      species: "Dog",
      breed: "Golden Retriever",
      age: "1.5 yrs",
      gender: "Male",
      fee: "Rs. 3,500",
      location: "Chak Shahzad, Islamabad",
      vaccinated: "Vaccinated & Dewormed",
      energy: "Medium-High",
      size: "Large",
      homeFit: "Family home with regular outdoor play",
      tags: ["Great With Kids", "Gentle Temperament", "Loves Fetch"],
      bio: "Simba is a social Golden Retriever raised in a foster family in Islamabad, eager to join an affectionate household."
    },
    {
      id: "milo",
      name: "Milo",
      species: "Dog",
      breed: "Indie / Pariah Mix",
      age: "1 yr",
      gender: "Male",
      fee: "Rs. 1,500",
      location: "Saddar Rescue, Rawalpindi",
      vaccinated: "Vaccinated & Neutered",
      energy: "Medium",
      size: "Medium",
      homeFit: "Apartment or house with evening walks",
      tags: ["Resilient Local Breed", "Evening Walk Buddy", "Quick Learner"],
      bio: "Milo is a bright 1-year-old local rescue who thrives on evening walks and adapts effortlessly to Islamabad weather."
    },
    {
      id: "coco",
      name: "Coco",
      species: "Cat",
      breed: "Siamese Cat",
      shortBreed: "Cat",
      age: "1 yr",
      gender: "Female",
      fee: "Rs. 2,500",
      location: "DHA Phase 2, Islamabad",
      vaccinated: "Vaccinated & Litter-Trained",
      energy: "Medium",
      size: "Small",
      homeFit: "Apartment or house",
      tags: ["Playful & Curious", "Apartment Friendly", "Talkative"],
      bio: "Coco is an inquisitive 1-year-old Siamese who enjoys interactive feather toys and greeting family members at the door."
    },
    {
      id: "bella",
      name: "Bella",
      species: "Dog",
      breed: "German Shepherd",
      age: "3 yrs",
      gender: "Female",
      fee: "Rs. 4,000",
      location: "G-11 Foster Care, Islamabad",
      vaccinated: "Vaccinated & Obedience Trained",
      energy: "High",
      size: "Large",
      homeFit: "Experienced owner with yard",
      tags: ["Loyal Protector", "Obedience Trained", "Active Runner"],
      bio: "Bella is a poised 3-year-old German Shepherd suited to experienced pet parents who enjoy daily runs and structured training."
    }
  ];

  PETS.forEach(function (pet) {
    pet.svg = createPetSvg(pet);
  });

  var INITIAL_APPLICATIONS = [
    {
      id: "PH-0001",
      petId: "bruno",
      petName: "Bruno",
      petBreed: "Labrador",
      petFee: "Rs. 3,000",
      submittedDate: "24 Nov 2026",
      status: "Under Review",
      applicantName: "Ali Raza",
      applicantEmail: "ali.raza@example.pk",
      applicantPhone: "0300-1234567",
      residenceType: "House",
      hasYard: "Yes",
      hoursAlone: "3-5 hours",
      experience: "Had pets before"
    },
    {
      id: "PH-0002",
      petId: "luna",
      petName: "Luna",
      petBreed: "Cat",
      petFee: "Rs. 2,500",
      submittedDate: "25 Nov 2026",
      status: "Submitted",
      applicantName: "Ali Raza",
      applicantEmail: "ali.raza@example.pk",
      applicantPhone: "0300-1234567",
      residenceType: "Apartment",
      hasYard: "No",
      hoursAlone: "0-2 hours",
      experience: "First-time pet parent"
    }
  ];

  var QUIZ_QUESTIONS = [
    {
      id: "livingSpace",
      title: "What best describes your home?",
      hint: "Helps us match pets comfortable with your indoor and outdoor space in Islamabad or Rawalpindi.",
      options: [
        { key: "A", value: "house_yard", label: "House with a lawn or courtyard", sub: "Outdoor space for play and fresh air" },
        { key: "B", value: "house_compact", label: "Portion or townhome", sub: "Moderate indoor space with nearby park access" },
        { key: "C", value: "apartment", label: "Apartment or flat", sub: "Cozy indoor living suited to calm companions" }
      ]
    },
    {
      id: "household",
      title: "Who lives in your household?",
      hint: "Different pets thrive in quiet solo homes versus lively family environments.",
      options: [
        { key: "A", value: "family_kids", label: "Family with young children", sub: "Looking for a patient, gentle companion" },
        { key: "B", value: "adults_teens", label: "Adults or older teens", sub: "Balanced household schedule" },
        { key: "C", value: "solo_quiet", label: "Living solo or a quiet couple", sub: "Calm, predictable daily routine" }
      ]
    },
    {
      id: "activity",
      title: "How active are you?",
      hint: "Select the pace that reflects your typical week.",
      options: [
        { key: "A", value: "very_active", label: "A. Very active - daily runs", sub: "Morning jogs at Trail 3, parks, or long walks" },
        { key: "B", value: "moderate", label: "B. Moderate - evening walks", sub: "Relaxed strolls after work or university" },
        { key: "C", value: "relaxed", label: "C. Relaxed - mostly at home", sub: "Cozy indoor lounging and gentle play" }
      ]
    },
    {
      id: "timeAvailable",
      title: "How much daily time can you dedicate to your pet?",
      hint: "Includes feeding, grooming, play, and companionship.",
      options: [
        { key: "A", value: "4_plus", label: "4+ hours daily", sub: "Work from home or plenty of family presence" },
        { key: "B", value: "2_to_4", label: "2 to 4 hours daily", sub: "Dedicated morning and evening bonding" },
        { key: "C", value: "1_to_2", label: "1 to 2 hours daily", sub: "Prefer an independent, easygoing companion" }
      ]
    },
    {
      id: "experience",
      title: "What is your experience with pets?",
      hint: "First-time adopters are always welcome — we match accordingly.",
      options: [
        { key: "A", value: "experienced", label: "Experienced pet owner", sub: "Comfortable with energetic breeds and training" },
        { key: "B", value: "some", label: "Some experience", sub: "Grew up with pets or cared for a friend's pet" },
        { key: "C", value: "first_time", label: "First-time adopter", sub: "Looking for an easy-to-care-for companion" }
      ]
    },
    {
      id: "preference",
      title: "Which companion size or species fits best?",
      hint: "Your final preference helps rank your top match.",
      options: [
        { key: "A", value: "dog_large", label: "Friendly medium-to-large dog", sub: "Loyal walking and outdoor buddy" },
        { key: "B", value: "cat_indoor", label: "Affectionate indoor cat", sub: "Quiet, clean, and apartment-ready" },
        { key: "C", value: "open_either", label: "Open to dogs or cats", sub: "Show me my strongest lifestyle match" }
      ]
    }
  ];

  var SHELTERS = [
    {
      name: "Paw Home F-7 Rescue Hub",
      city: "Islamabad",
      address: "House 14, Street 7, F-7/2, Islamabad",
      hours: "Tue – Sun, 10:00 AM – 6:00 PM",
      phone: "051-2654321"
    },
    {
      name: "Rawalpindi Saddar Foster Network",
      city: "Rawalpindi",
      address: "Lane 4, Peshawar Road, Rawalpindi",
      hours: "Mon – Sat, 11:00 AM – 7:00 PM",
      phone: "051-5518902"
    },
    {
      name: "Chak Shahzad Pet Sanctuary",
      city: "Islamabad",
      address: "Plot 22, Park Road, Chak Shahzad, Islamabad",
      hours: "Wed – Sun, 9:30 AM – 5:00 PM",
      phone: "0300-5551234"
    }
  ];

  var CARE_GUIDES = [
    {
      title: "First 7 Days With a Rescued Dog",
      summary: "Set up a quiet corner, keep walks in calm sector streets like F-7 or G-9, and introduce family members gradually."
    },
    {
      title: "Indoor Cat Care in Islamabad Apartments",
      summary: "Use screened balconies, keep fresh water away from the litter box, and schedule annual vaccinations with a local vet."
    },
    {
      title: "Summer Hydration & Tick Prevention",
      summary: "From May to September, walk dogs before 8:00 AM or after Maghrib and maintain monthly vet-approved tick protection."
    }
  ];

  var EVENTS = [
    {
      title: "F-9 Park Weekend Adoption Meet",
      date: "Saturday, 5 Dec 2026 • 11:00 AM – 4:00 PM",
      location: "F-9 Fatima Jinnah Park (Gate 2 Lawn), Islamabad"
    },
    {
      title: "Free Rabies & Wellness Clinic",
      date: "Sunday, 13 Dec 2026 • 10:00 AM – 2:00 PM",
      location: "Bahria Town Phase 4 Civic Center, Rawalpindi"
    },
    {
      title: "First-Time Pet Parent Workshop",
      date: "Saturday, 19 Dec 2026 • 3:00 PM – 5:00 PM",
      location: "Paw Home F-7 Hub, Islamabad"
    }
  ];

  PawHome.data = {
    PETS: PETS,
    INITIAL_APPLICATIONS: INITIAL_APPLICATIONS,
    QUIZ_QUESTIONS: QUIZ_QUESTIONS,
    SHELTERS: SHELTERS,
    CARE_GUIDES: CARE_GUIDES,
    EVENTS: EVENTS,
    getPetById: function (id) {
      return (
        PETS.find(function (p) {
          return p.id === id;
        }) || PETS[0]
      );
    }
  };
})(window);
