User:
PROJECT: 'Paw Home', a pet adoption website for Islamabad. Use only HTML5, CSS3, Bootstrap 5
(CDN) and vanilla JavaScript. No other frameworks or libraries. Relative paths only (files in
pages/ link back with ../).

STRICT RULES:
1. Do NOT run any terminal command (no git, npm, servers, tests, ls, cat). Only create or edit
   files directly. I will run and test everything myself.
2. Only create or edit these files: pages/contact.html, css/contact.css, js/contact.js,
   pages/success-stories.html, css/success-stories.css, js/success-stories.js,
   pages/volunteer.html, css/volunteer.css, js/volunteer.js. Never edit css/style.css,
   js/layout.js, js/data.js, js/storage.js, README.md or any other file. The only exception is
   a session log file when I explicitly ask for one.
3. Do NOT write your own header, nav or footer. js/layout.js injects them.
   layout.js needs: <what a page must include, e.g. empty header/footer mount elements>.
4. Keep the code simple, commented and easy to explain, because I must change it live
   without AI.
5. Do not reference image files that don't exist. Existing images in images/: <list them>.
   Where no image exists, use a simple CSS placeholder block with role="img" and an
   aria-label instead.

SHARED FACTS (do not invent anything else):
- CSS variables in style.css: --orange:#E8743B, --navy:#2B2D42, --cream:#FFF6EC, --teal:#2A9D8F.
- storage.js helper functions: <paste the function names and what they do>.
- Load order on each page: Bootstrap CSS (CDN), ../css/style.css, my page css; scripts at the
  end: ../js/data.js, ../js/storage.js, ../js/layout.js, my page js.
- localStorage keys I use, exactly: ph_contact_draft, ph_story_likes, ph_volunteers.
- Pages: ../index.html, ../pages/pets.html (Browse Pets), ../pages/adopt.html,
  ../pages/contact.html, ../pages/success-stories.html, ../pages/volunteer.html.
- Use semantic tags (header, nav, main, section, footer), one h1 per page, alt text on images

Agent:
The **Success Stories** and **Volunteer** pages have been created following the Paw Home theme, layout injection (`#site-header` and `#site-footer`), script load order, and `storage.js` helpers (`getItem`, `setItem`, `removeItem`). Your existing **Contact** page files ([contact.html](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/pages/contact.html), [contact.css](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/css/contact.css), and [contact.js](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/js/contact.js)) were already present with `ph_contact_draft` draft persistence and validation, so they were left untouched.

### Created Files

1. **Success Stories**
   - [success-stories.html](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/pages/success-stories.html) — Semantic `<main>` with a single `<h1>`, skip link, `#site-header`/`#site-footer` mount elements, rescue spotlight stats with a CSS `role="img"` journey placeholder, species/city filter controls, story grid, and Bootstrap detail modal.
   - [success-stories.css](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/css/success-stories.css) — Responsive styling using `--orange`, `--navy`, `--cream`, and `--teal` from `css/style.css`.
   - [success-stories.js](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/js/success-stories.js) — Renders 6 local adoption stories (using verified photos in `images/pets/` with `pawLayout.handleImageError` fallbacks), filters by species and city, persists likes/cheers in `localStorage` under `ph_story_likes`, and opens the full story modal with focus restoration.

2. **Volunteer**
   - [volunteer.html](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/pages/volunteer.html) — Semantic `<main>` with a single `<h1>`, skip link, `#site-header`/`#site-footer` mount elements, hero image (`../images/about/rescue-team.jpg`), volunteer roles grid, validated signup form, Islamabad orientation card with a CSS `role="img"` placeholder, and saved applications sidebar.
   - [volunteer.css](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/css/volunteer.css) — Role cards, CSS badge/orientation placeholders, inline validation styles, `0/250` character counter, and mobile-first responsive layout.
   - [volunteer.js](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/js/volunteer.js) — Renders the 4 `VOLUNTEER_ROLES` cards (clicking one pre-selects it in the form), validates all form inputs with inline errors, and saves/displays/removes applications in `localStorage` under `ph_volunteers` using `textContent` for safe rendering.

No terminal commands were run and no shared files (`css/style.css`, `js/layout.js`, `js/data.js`, `js/storage.js`, `README.md`) were modified, so you can open `pages/success-stories.html`, `pages/volunteer.html`, and `pages/contact.html` directly in your browser to test.

User:
Create pages/success-stories.html, css/success-stories.css and js/success-stories.js (grid and
filter only; leave an empty section for the featured carousel for later). Do not run any
commands.
Layout (matches my prototype): title "Success Stories"; filter buttons All, Dogs, Cats,
Rabbits, Birds; a card grid with id="story-grid"; a "Showing X stories" line.
Logic:
- A STORIES array of 8 realistic items: {id, species, petName, adopterName, quote, baseLikes,
  featured, image, imageAlt}. Cover all four species; mark 3 as featured (include "Bruno" with
  adopter "Hira"). Only use image paths that exist; otherwise leave image empty and show a CSS
  placeholder with an aria-label.
- Render the cards from STORIES with map(): photo area, pet name, adopter name, short quote,
  a like button with the count. Do not wire the likes yet.
- Filter buttons use a data-species attribute, filter(STORIES) and re-render. The active
  button is highlighted and has aria-pressed.
Edge cases: if no stories match a species, show a friendly message such as "No stories for
this species yet" with a "Show all" button; escape text before inserting HTML.
Responsive: cards stack in one column on mobile. At the end, explain how the filter works and
how to add a 9th story. Do not run any commands.


*You do:* click each filter. To see the empty state, temporarily change one species in the array and restore it afterwards. Check 360px.
*Commit:* Added success stories grid rendered from data array with species filter

### Prompt 4 (agy -c): carousel and hearts, then the log


Extend pages/success-stories.html and js/success-stories.js. Keep all existing working code.
Do not run any commands.
Add:
- A Bootstrap carousel at the top generated from the STORIES items where featured is true
  (photo area, pet name, adopter name, quote), with previous/next controls, indicators,
  aria-labels, and keyboard support. The carousel always shows the featured stories regardless
  of the species filter.
- Heart buttons on the cards: clicking toggles the story id in ph_story_likes (an array of
  ids). Show the count as baseLikes plus 1 when the user has liked it. The heart is filled
  and has aria-pressed when liked.
- Likes survive a reload and are re-applied whenever the grid is re-rendered by the filter.
- Corrupted or missing ph_story_likes JSON resets to [].
At the end, explain how the likes are stored and re-applied. Do not run any commands.


*Then send the log prompt:*


Create the file docs/ai-logs/i263202/session-02.md. Write into it the complete transcript of
this entire conversation so far, in order: every message I sent and every reply you gave, word
for word, labelled "User:" and "Agent:". Do not summarise, shorten, reword, correct or add
anything. Do not edit any other file. Do not run any commands.

Agent:
Updated [success-stories.html](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/pages/success-stories.html), [success-stories.css](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/css/success-stories.css), and [success-stories.js](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/js/success-stories.js) with both the species-filtered grid and the featured carousel + persistent heart likes:

- **Featured Carousel (`#featuredStoriesCarousel`)**: Generated from `STORIES` items where `featured === true` (3 items, including **Bruno** adopted by **Hira**), with Bootstrap indicators, previous/next controls, `aria-label`s, and keyboard support (`data-bs-keyboard="true"`). It is rendered separately by `renderFeaturedCarousel()` so it stays unchanged when filtering.
- **Data & Grid (`#story-grid`)**: Contains 8 `STORIES` items covering `Dog`, `Cat`, `Rabbit`, and `Bird`. Existing images in `images/pets/` are used with `pawLayout.handleImageError`, and item #8 (`Pepper`) has `image: ""` to render the CSS placeholder (`role="img"` + `aria-label`). All text inserted into HTML templates is escaped with `escapeHtml()`.
- **Filter & Empty State**: Filter buttons (`All`, `Dogs`, `Cats`, `Rabbits`, `Birds`) read `data-species`, update `aria-pressed` and `.is-active`, update `#stories-count` (`Showing X stories`), and show `"No stories for this species yet"` with a `"Show all"` button if no stories match.
- **Persistent Heart Likes (`ph_story_likes`)**: Heart buttons toggle the story `id` inside an array stored under `ph_story_likes` via `getItem` / `setItem`. Missing or non-array/corrupted data resets to `[]`.

*(Note: I did not create `docs/ai-logs/i263202/session-02.md` in this turn because your log prompt is set up as a follow-up step—send it whenever you're ready and I will write the complete word-for-word transcript including this reply.)*

---

### How the Filter Works
1. Each button inside `#story-filter-buttons` stores its target value in `data-species` (`"All"`, `"Dog"`, `"Cat"`, `"Rabbit"`, or `"Bird"`).
2. Clicking a button sets `activeSpecies` to that `data-species` value, adds `.is-active` and `aria-pressed="true"` to the clicked button (setting `"false"` on the others), and calls `renderStories()`.
3. Inside `renderStories()`, `STORIES.filter(...)` keeps every item when `activeSpecies === "All"`, or only items whose `story.species === activeSpecies`, updates `#stories-count`, and renders the matching cards into `#story-grid` with `.map()`.

### How to Add a 9th Story
Open [success-stories.js](file:///D:/SE-26/SE-Sem1/CL-1000%20---%20IICT/IICT%20PROJECT/Project/SE-D_Group11_PawHome/js/success-stories.js) and add a new object to the `STORIES` array with a unique numeric `id`:
```js
{
  id: 9,
  species: "Cat",
  petName: "Leo",
  adopterName: "Sara",
  quote: "Leo curls up beside my desk every afternoon while I study.",
  baseLikes: 10,
  featured: false,
  image: "../images/pets/leo.jpg", // or "" to show the CSS placeholder
  imageAlt: "Leo the British Shorthair cat sitting indoors"
}
```

### How Likes Are Stored and Re-Applied
1. **Reading & Resetting**: `getLikedIds()` calls `getItem("ph_story_likes", [])` from `js/storage.js`. If the value is missing or not an array (for example, corrupted JSON), it resets `ph_story_likes` to `[]` using `setItem("ph_story_likes", [])`.
2. **Toggling**: Clicking a `.story-like-btn` calls `toggleLike(storyId)`, which checks `likedIds.indexOf(storyId)`: if absent, it pushes `storyId`; if present, it removes it with `splice()`, saves the array back with `setItem("ph_story_likes", likedIds)`, and calls `renderStories()`.
3. **Re-Applying on Load & Filter**: Whenever `renderStories()` runs (on initial page load or after clicking any species filter), it reads `getLikedIds()` again. For each card, if `likedIds.indexOf(story.id) !== -1`, it adds `.is-liked`, sets `aria-pressed="true"`, renders the filled heart `&#9829;`, and displays `story.baseLikes + 1`.

User:
Extend pages/success-stories.html and js/success-stories.js. Keep all existing working code.
Do not run any commands.
Add:
- A Bootstrap carousel at the top generated from the STORIES items where featured is true
  (photo area, pet name, adopter name, quote), with previous/next controls, indicators,
  aria-labels, and keyboard support. The carousel always shows the featured stories regardless
  of the species filter.
- Heart buttons on the cards: clicking toggles the story id in ph_story_likes (an array of
  ids). Show the count as baseLikes plus 1 when the user has liked it. The heart is filled
  and has aria-pressed when liked.
- Likes survive a reload and are re-applied whenever the grid is re-rendered by the filter.
- Corrupted or missing ph_story_likes JSON resets to [].
At the end, explain how the likes are stored and re-applied. Do not run any commands.


*Then send the log prompt:*


Create the file docs/ai-logs/i263202/session-02.md. Write into it the complete transcript of
this entire conversation so far, in order: every message I sent and every reply you gave, word
for word, labelled "User:" and "Agent:". Do not summarise, shorten, reword, correct or add
anything. Do not edit any other file. Do not run any commands.

Then /exit.
*You do:* heart a story, reload, switch filters and check hearts persist, use the carousel arrows and keyboard, and corrupt ph_story_likes and reload.
*Commit:* Added featured stories carousel and persistent story hearts

*End of Saturday:* open PR #1 (i263202 to main) and ask a teammate to approve it and Qasim to merge it.
