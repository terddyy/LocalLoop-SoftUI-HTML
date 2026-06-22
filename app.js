"use strict";

const places = {
  bastion: {
    id: "bastion",
    name: "Bastion Café",
    category: "cafe",
    categoryLabel: "Coffee & brunch",
    location: "Calumpang, Marikina",
    distance: 0.4,
    rating: 4.8,
    reviews: 342,
    price: "₱₱",
    open: true,
    hours: "Open · Closes 11:00 PM",
    image: "assets/cafe-bastion.svg",
    description: "A warm neighborhood café with slow coffee, thoughtful brunch plates, and quiet window seats made for unhurried afternoons.",
    tags: ["Great for work", "Specialty coffee", "Brunch", "Wi-Fi"]
  },
  nori: {
    id: "nori",
    name: "Nori House",
    category: "food",
    categoryLabel: "Japanese comfort food",
    location: "San Roque, Marikina",
    distance: 0.9,
    rating: 4.7,
    reviews: 198,
    price: "₱₱",
    open: true,
    hours: "Open · Closes 10:00 PM",
    image: "assets/nori-house.svg",
    description: "An intimate local spot for ramen, rice bowls, and shareable plates with a calm wood-and-paper interior.",
    tags: ["Ramen", "Casual dinner", "Small groups", "Walk-ins"]
  },
  quiet: {
    id: "quiet",
    name: "Quiet Corner",
    category: "study",
    categoryLabel: "Study lounge",
    location: "Concepcion, Marikina",
    distance: 1.7,
    rating: 4.6,
    reviews: 127,
    price: "₱",
    open: true,
    hours: "Open · Closes 12:00 AM",
    image: "assets/quiet-corner.svg",
    description: "A softly lit study lounge with generous tables, reliable Wi-Fi, charging ports, and pay-per-hour desk access.",
    tags: ["Quiet", "Outlets", "Fast Wi-Fi", "Late hours"]
  },
  garden: {
    id: "garden",
    name: "Riverpark Garden",
    category: "event",
    categoryLabel: "Outdoor experience",
    location: "Marikina River Park",
    distance: 2.3,
    rating: 4.5,
    reviews: 421,
    price: "Free",
    open: true,
    hours: "Open daily · Until 9:00 PM",
    image: "assets/riverpark.svg",
    description: "A relaxed riverside green space for sunset walks, small community markets, and casual weekend meetups.",
    tags: ["Sunset", "Pet-friendly", "Free", "Outdoor"]
  },
  indie: {
    id: "indie",
    name: "Indie Night",
    category: "event",
    categoryLabel: "Live music event",
    location: "Lamp Quarter, Marikina",
    distance: 1.2,
    rating: 4.9,
    reviews: 76,
    price: "₱₱",
    open: true,
    hours: "Saturday · 7:00 PM",
    image: "assets/event-night.svg",
    description: "A cozy Saturday set featuring emerging local bands, acoustic performers, and a small makers’ corner.",
    tags: ["Live music", "Saturday", "Local artists", "Tickets available"]
  }
};

function loadBookmarks() {
  try {
    return new Set(JSON.parse(sessionStorage.getItem("localloop-bookmarks") || "[]"));
  } catch {
    return new Set();
  }
}

const appState = {
  currentScreen: "landing",
  activeCategory: "all",
  openOnly: false,
  maxDistance: "all",
  bookmarks: loadBookmarks(),
  mapPlace: "bastion",
  lastPlace: "bastion",
  previousScreen: "explore"
};

const screens = [...document.querySelectorAll(".screen")];
const bottomNav = document.getElementById("bottomNav");
const toast = document.getElementById("toast");
const modalBackdrop = document.getElementById("modalBackdrop");
const searchInput = document.getElementById("searchInput");
const distanceFilter = document.getElementById("distanceFilter");

function showScreen(name, options = {}) {
  const target = document.querySelector(`[data-screen="${name}"]`);
  if (!target) return;

  appState.currentScreen = name;
  screens.forEach(screen => screen.classList.toggle("active", screen === target));
  bottomNav.hidden = name === "landing" || name === "place";

  document.querySelectorAll("[data-nav]").forEach(button => {
    button.classList.toggle("active", button.dataset.nav === name);
  });

  if (name === "saved") renderSaved();
  if (name === "map") renderMapCard(appState.mapPlace);
  if (name === "profile") updateSavedCount();

  if (options.scrollTop !== false) {
    const scroller = target.querySelector(".content-scroll, .detail-screen");
    if (scroller) scroller.scrollTop = 0;
  }
}

function createPlaceCard(place) {
  return `
    <article class="place-card place-trigger" data-place-id="${place.id}" data-category-card="${place.category}" data-distance="${place.distance}" data-open="${place.open}">
      <img src="${place.image}" alt="${place.name}" />
      <div>
        <h4>${place.name}</h4>
        <p>${place.location} · ${place.distance} km</p>
        <div class="place-meta"><strong>★ ${place.rating}</strong><span>${place.categoryLabel}</span><span>${place.price}</span></div>
      </div>
      <button class="bookmark-button ${appState.bookmarks.has(place.id) ? "saved" : ""}" aria-label="Save ${place.name}" data-bookmark="${place.id}">
        <svg viewBox="0 0 24 24"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5Z"/></svg>
      </button>
    </article>`;
}

function renderPlaceList() {
  const ids = ["nori", "quiet", "garden"];
  document.getElementById("placeList").innerHTML = ids.map(id => createPlaceCard(places[id])).join("");
  applyFilters();
  syncBookmarks();
}

function applyFilters() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const cards = document.querySelectorAll("[data-category-card]");
  let visibleCount = 0;

  cards.forEach(card => {
    const place = places[card.dataset.placeId];
    if (!place) return;
    const categoryMatch = appState.activeCategory === "all" || place.category === appState.activeCategory;
    const queryMatch = [place.name, place.category, place.categoryLabel, place.location, ...place.tags]
      .join(" ")
      .toLowerCase()
      .includes(query);
    const distanceMatch = appState.maxDistance === "all" || place.distance <= Number(appState.maxDistance);
    const openMatch = !appState.openOnly || place.open;
    const visible = categoryMatch && queryMatch && distanceMatch && openMatch;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  if (query && visibleCount === 0) showToast("No matching places nearby");
}

function toggleBookmark(id) {
  if (!places[id]) return;
  if (appState.bookmarks.has(id)) {
    appState.bookmarks.delete(id);
    showToast("Removed from saved");
  } else {
    appState.bookmarks.add(id);
    showToast("Saved for later");
  }
  try {
    sessionStorage.setItem("localloop-bookmarks", JSON.stringify([...appState.bookmarks]));
  } catch {
    // Ignore storage failures (e.g. private browsing or file:// previews).
  }
  syncBookmarks();
  updateSavedCount();
  if (appState.currentScreen === "saved") renderSaved();
}

function syncBookmarks() {
  document.querySelectorAll("[data-bookmark]").forEach(button => {
    const saved = appState.bookmarks.has(button.dataset.bookmark);
    button.classList.toggle("saved", saved);
    button.setAttribute("aria-pressed", String(saved));
  });
}

function renderSaved() {
  const list = document.getElementById("savedList");
  const empty = document.getElementById("savedEmpty");
  const items = [...appState.bookmarks].map(id => places[id]).filter(Boolean);
  empty.hidden = items.length !== 0;
  list.innerHTML = items.map(place => `
    <article class="saved-item place-trigger" data-place-id="${place.id}">
      <img src="${place.image}" alt="${place.name}" />
      <div><h3>${place.name}</h3><p>${place.location} · ${place.distance} km</p></div>
      <button class="bookmark-button saved" data-bookmark="${place.id}" aria-label="Remove ${place.name}">♥</button>
    </article>
  `).join("");
}

function updateSavedCount() {
  const counter = document.getElementById("savedCount");
  if (counter) counter.textContent = String(appState.bookmarks.size);
}

function renderMapCard(id) {
  const place = places[id] || places.bastion;
  appState.mapPlace = place.id;
  document.querySelectorAll("[data-map-place]").forEach(pin => pin.classList.toggle("active", pin.dataset.mapPlace === place.id));
  document.getElementById("mapResultCard").innerHTML = `
    <div class="map-card-inner place-trigger" data-place-id="${place.id}">
      <img src="${place.image}" alt="${place.name}" />
      <div><h3>${place.name}</h3><p>${place.location} · ${place.distance} km</p><div class="place-meta"><strong>★ ${place.rating}</strong><span>${place.categoryLabel}</span></div></div>
      <button aria-label="Open ${place.name}"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
    </div>`;
}

function renderPlaceDetail(id) {
  const place = places[id];
  if (!place) return;
  appState.lastPlace = id;
  appState.previousScreen = appState.currentScreen;
  document.getElementById("placeDetail").innerHTML = `
    <div class="detail-hero">
      <img src="${place.image}" alt="${place.name}" />
      <div class="detail-topbar">
        <button class="icon-button" data-action="back-from-place" aria-label="Go back"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>
        <div>
          <button class="icon-button" data-action="share" aria-label="Share"><svg viewBox="0 0 24 24"><path d="M12 16V3M7 8l5-5 5 5M5 12v8h14v-8"/></svg></button>
          <button class="icon-button bookmark-button ${appState.bookmarks.has(id) ? "saved" : ""}" data-bookmark="${id}" aria-label="Save ${place.name}"><svg viewBox="0 0 24 24"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5Z"/></svg></button>
        </div>
      </div>
    </div>
    <div class="detail-card">
      <span class="card-pill subtle">${place.categoryLabel}</span>
      <h2>${place.name}</h2>
      <div class="detail-location">${place.location} · ${place.distance} km away</div>
      <div class="detail-rating"><strong>★ ${place.rating}</strong><span>${place.reviews} reviews</span><span>·</span><span>${place.price}</span></div>

      <section class="detail-section">
        <h3>About</h3>
        <p>${place.description}</p>
        <div class="detail-facts">
          <div class="detail-fact"><span>Hours</span><strong>${place.hours}</strong></div>
          <div class="detail-fact"><span>Travel time</span><strong>${Math.max(4, Math.round(place.distance * 7))} min away</strong></div>
        </div>
      </section>

      <section class="detail-section">
        <h3>Highlights</h3>
        <div class="tag-row">${place.tags.map(tag => `<span class="tag">${tag}</span>`).join("")}</div>
      </section>

      <div class="detail-action-row">
        <button class="button button-primary" data-action="directions">Get directions · ${place.distance} km</button>
        <button class="bookmark-button ${appState.bookmarks.has(id) ? "saved" : ""}" data-bookmark="${id}" aria-label="Save ${place.name}"><svg viewBox="0 0 24 24"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5Z"/></svg></button>
      </div>
    </div>`;
  showScreen("place");
  syncBookmarks();
}

function generatePlan(event) {
  event.preventDefault();
  const mood = selectedValue("mood");
  const budget = selectedValue("budget");
  const time = selectedValue("time");

  const routes = {
    Relaxed: ["bastion", "garden", "nori"],
    Social: ["nori", "indie", "bastion"],
    Productive: ["quiet", "bastion", "garden"],
    Adventurous: ["garden", "nori", "indie"]
  };
  const route = routes[mood] || routes.Relaxed;
  const panel = document.getElementById("generatedPlan");
  panel.hidden = false;
  panel.innerHTML = `
    <div class="generated-plan-header"><h3>Your ${mood.toLowerCase()} local loop</h3><span>${budget} · ${time}</span></div>
    ${route.map((id, index) => {
      const place = places[id];
      const times = ["1:30 PM", "2:45 PM", "4:15 PM"];
      return `<button type="button" class="plan-stop place-trigger" data-place-id="${place.id}"><div class="stop-number">${index + 1}</div><div><h4>${place.name}</h4><p>${times[index]} · ${place.location} · ${place.distance} km</p></div></button>`;
    }).join("")}
    <button class="button button-soft button-full" type="button" data-action="save-plan">Save this plan</button>`;
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  showToast("Your route is ready");
}

function selectedValue(group) {
  return document.querySelector(`[data-option-group="${group}"] .selected`)?.dataset.value || "";
}

let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function openModal() {
  modalBackdrop.hidden = false;
}

function closeModal() {
  modalBackdrop.hidden = true;
}

function handleAction(action, element) {
  switch (action) {
    case "get-started":
    case "login":
      showScreen("explore");
      break;
    case "open-location":
      openModal();
      break;
    case "close-modal":
      closeModal();
      break;
    case "toggle-filters": {
      const panel = document.getElementById("filterPanel");
      panel.hidden = !panel.hidden;
      break;
    }
    case "toggle-open":
      appState.openOnly = !appState.openOnly;
      element.classList.toggle("on", appState.openOnly);
      element.setAttribute("aria-checked", String(appState.openOnly));
      applyFilters();
      break;
    case "show-all":
      appState.activeCategory = "all";
      searchInput.value = "";
      document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item.dataset.category === "all"));
      applyFilters();
      showToast("Showing all nearby picks");
      break;
    case "events-only":
      appState.activeCategory = "event";
      document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item.dataset.category === "event"));
      applyFilters();
      showToast("Showing nearby events");
      break;
    case "center-map":
      showToast("Map centered on your location");
      break;
    case "back-from-place": {
      const backTo = ["explore", "map", "saved"].includes(appState.previousScreen)
        ? appState.previousScreen
        : "explore";
      showScreen(backTo, { scrollTop: false });
      break;
    }
    case "directions":
      showToast("Directions opened in map view");
      appState.mapPlace = appState.lastPlace;
      showScreen("map");
      break;
    case "share":
      showToast("Share link copied");
      break;
    case "save-plan":
      showToast("Plan saved to your profile");
      break;
    case "notify":
    case "notifications":
      showToast("You’re all caught up");
      break;
    case "history":
      showToast("Plan history coming next");
      break;
    case "settings":
    case "preferences":
    case "edit-profile":
    case "help":
      showToast("This area is ready for backend wiring");
      break;
    default:
      break;
  }
}

document.addEventListener("click", event => {
  const nav = event.target.closest("[data-nav]");
  if (nav) {
    showScreen(nav.dataset.nav);
    return;
  }

  const bookmark = event.target.closest("[data-bookmark]");
  if (bookmark) {
    event.stopPropagation();
    toggleBookmark(bookmark.dataset.bookmark);
    return;
  }

  const pin = event.target.closest("[data-map-place]");
  if (pin) {
    renderMapCard(pin.dataset.mapPlace);
    return;
  }

  const option = event.target.closest(".option-chip");
  if (option) {
    const group = option.closest("[data-option-group]");
    group.querySelectorAll(".option-chip").forEach(item => item.classList.toggle("selected", item === option));
    return;
  }

  const category = event.target.closest("[data-category]");
  if (category) {
    appState.activeCategory = category.dataset.category;
    document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item === category));
    applyFilters();
    return;
  }

  const location = event.target.closest("[data-location]");
  if (location) {
    document.querySelector(".location-name").textContent = location.dataset.location;
    closeModal();
    showToast(`Location set to ${location.dataset.location}`);
    return;
  }

  const action = event.target.closest("[data-action]");
  if (action) {
    handleAction(action.dataset.action, action);
    return;
  }

  const placeTrigger = event.target.closest(".place-trigger");
  if (placeTrigger) renderPlaceDetail(placeTrigger.dataset.placeId);
});

modalBackdrop.addEventListener("click", event => {
  if (event.target === modalBackdrop) closeModal();
});

searchInput.addEventListener("input", applyFilters);
distanceFilter.addEventListener("change", event => {
  appState.maxDistance = event.target.value;
  applyFilters();
});
document.getElementById("itineraryForm").addEventListener("submit", generatePlan);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (!modalBackdrop.hidden) closeModal();
    else if (appState.currentScreen === "place") {
      const backTo = ["explore", "map", "saved"].includes(appState.previousScreen)
        ? appState.previousScreen
        : "explore";
      showScreen(backTo, { scrollTop: false });
    }
  }
});

renderPlaceList();
renderMapCard("bastion");
renderSaved();
updateSavedCount();
syncBookmarks();
