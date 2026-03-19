const SUPABASE_CONFIG = {
  url: "",
  anonKey: "",
  enabled: false,
};

const STORAGE_KEYS = {
  approved: "kebabRadar.approved",
  pending: "kebabRadar.pending",
  favorites: "kebabRadar.favorites",
};

const seedPlaces = [
  {
    id: crypto.randomUUID(),
    name: "Kebab pod Smokiem",
    city: "Kraków",
    district: "Kazimierz",
    price: 24,
    score: 9.2,
    reviews: 184,
    openUntil: "02:00",
    tags: ["durum", "ostry", "kraft"],
    vegan: true,
    ownMeat: true,
    delivery: true,
    is24h: false,
    description: "Сильный баланс между мясом, соусом и размером порции. Хороший кандидат для топа города.",
    lat: 50.05198,
    lng: 19.94498,
    source: "seed",
    status: "approved",
  },
  {
    id: crypto.randomUUID(),
    name: "Warszawski Roll & Grill",
    city: "Warszawa",
    district: "Śródmieście",
    price: 29,
    score: 8.8,
    reviews: 132,
    openUntil: "00:30",
    tags: ["lawasz", "wołowina", "duży"],
    vegan: false,
    ownMeat: true,
    delivery: true,
    is24h: false,
    description: "Хорошо заходит как city-center формат: быстро, сытно, стабильно.",
    lat: 52.22977,
    lng: 21.01178,
    source: "seed",
    status: "approved",
  },
  {
    id: crypto.randomUUID(),
    name: "Nocny Kebab Gdańsk",
    city: "Gdańsk",
    district: "Wrzeszcz",
    price: 21,
    score: 8.5,
    reviews: 98,
    openUntil: "05:00",
    tags: ["nocny", "frytki", "sosy"],
    vegan: false,
    ownMeat: false,
    delivery: true,
    is24h: false,
    description: "Ночной вариант, где критичны скорость и предсказуемый вкус.",
    lat: 54.3812,
    lng: 18.6076,
    source: "seed",
    status: "approved",
  },
  {
    id: crypto.randomUUID(),
    name: "Poznański Kebab 24/7",
    city: "Poznań",
    district: "Jeżyce",
    price: 19,
    score: 8.1,
    reviews: 76,
    openUntil: "24/7",
    tags: ["24/7", "budżet", "lawasz"],
    vegan: true,
    ownMeat: false,
    delivery: false,
    is24h: true,
    description: "Место с акцентом на доступность и удобство.",
    lat: 52.40637,
    lng: 16.92517,
    source: "seed",
    status: "approved",
  },
];

const state = {
  approved: loadArray(STORAGE_KEYS.approved, seedPlaces),
  pending: loadArray(STORAGE_KEYS.pending, []),
  favorites: new Set(loadArray(STORAGE_KEYS.favorites, [])),
  search: "",
  city: "all",
  price: "all",
  sort: "score-desc",
  openLate: false,
  vegan: false,
  ownMeat: false,
};

const el = {
  placesList: document.querySelector("#placesList"),
  featuredStrip: document.querySelector("#featuredStrip"),
  cityFilter: document.querySelector("#cityFilter"),
  priceFilter: document.querySelector("#priceFilter"),
  sortBy: document.querySelector("#sortBy"),
  searchInput: document.querySelector("#searchInput"),
  openLateFilter: document.querySelector("#openLateFilter"),
  veganFilter: document.querySelector("#veganFilter"),
  ownMeatFilter: document.querySelector("#ownMeatFilter"),
  placesCount: document.querySelector("#placesCount"),
  citiesCount: document.querySelector("#citiesCount"),
  userAddsCount: document.querySelector("#userAddsCount"),
  moderationQueue: document.querySelector("#moderationQueue"),
  submitForm: document.querySelector("#submitForm"),
  approveAllBtn: document.querySelector("#approveAllBtn"),
  exportBtn: document.querySelector("#exportBtn"),
  importInput: document.querySelector("#importInput"),
  geolocateBtn: document.querySelector("#geolocateBtn"),
  installBtn: document.querySelector("#installBtn"),
  tabButtons: [...document.querySelectorAll(".tab")],
  tabPanels: [...document.querySelectorAll(".tab-panel")],
  placeCardTemplate: document.querySelector("#placeCardTemplate"),
};

let map;
let markersLayer;
let deferredPrompt;

init();

function init() {
  bindEvents();
  buildCityFilter();
  render();
  initMap();
  registerServiceWorker();
}

function bindEvents() {
  el.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value.trim().toLowerCase();
    render();
  });
  el.cityFilter.addEventListener("change", (e) => {
    state.city = e.target.value;
    render();
  });
  el.priceFilter.addEventListener("change", (e) => {
    state.price = e.target.value;
    render();
  });
  el.sortBy.addEventListener("change", (e) => {
    state.sort = e.target.value;
    render();
  });
  el.openLateFilter.addEventListener("change", (e) => {
    state.openLate = e.target.checked;
    render();
  });
  el.veganFilter.addEventListener("change", (e) => {
    state.vegan = e.target.checked;
    render();
  });
  el.ownMeatFilter.addEventListener("change", (e) => {
    state.ownMeat = e.target.checked;
    render();
  });

  el.tabButtons.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));

  el.submitForm.addEventListener("submit", handleSubmit);
  el.approveAllBtn.addEventListener("click", approveAllPending);
  el.exportBtn.addEventListener("click", exportJson);
  el.importInput.addEventListener("change", importJson);
  el.geolocateBtn.addEventListener("click", geolocate);
  el.installBtn.addEventListener("click", installApp);

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    el.installBtn.classList.remove("hidden");
  });
}

function switchTab(name) {
  el.tabButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === name));
  el.tabPanels.forEach((panel) => panel.classList.toggle("active", panel.id === `tab-${name}`));
  if (name === "map") {
    setTimeout(() => map?.invalidateSize(), 100);
  }
}

function buildCityFilter() {
  const cities = [...new Set(state.approved.map((p) => p.city).sort((a, b) => a.localeCompare(b)))];
  el.cityFilter.innerHTML = `<option value="all">Все города</option>${cities.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}`;
  el.cityFilter.value = state.city;
}

function render() {
  const filtered = getFilteredPlaces();
  renderFeatured(filtered);
  renderPlaces(filtered);
  renderStats();
  renderModeration();
  renderMap(filtered);
  persistState();
}

function getFilteredPlaces() {
  let items = [...state.approved];
  if (state.search) {
    items = items.filter((p) => {
      const haystack = [p.name, p.city, p.district, p.description, ...(p.tags || [])].join(" ").toLowerCase();
      return haystack.includes(state.search);
    });
  }
  if (state.city !== "all") items = items.filter((p) => p.city === state.city);
  if (state.price === "cheap") items = items.filter((p) => p.price < 20);
  if (state.price === "mid") items = items.filter((p) => p.price >= 20 && p.price <= 30);
  if (state.price === "high") items = items.filter((p) => p.price > 30);
  if (state.openLate) items = items.filter((p) => p.is24h || lateEnough(p.openUntil));
  if (state.vegan) items = items.filter((p) => p.vegan);
  if (state.ownMeat) items = items.filter((p) => p.ownMeat);

  items.sort(sorters[state.sort]);
  return items;
}

const sorters = {
  "score-desc": (a, b) => b.score - a.score,
  "reviews-desc": (a, b) => b.reviews - a.reviews,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "name-asc": (a, b) => a.name.localeCompare(b.name),
};

function renderFeatured(items) {
  const top = [...items].sort((a, b) => b.score - a.score).slice(0, 3);
  el.featuredStrip.innerHTML = top.length
    ? top.map((p, index) => `
      <div class="featured-card">
        <p>#${index + 1} в подборке</p>
        <h3>${escapeHtml(p.name)}</h3>
        <p>${escapeHtml(p.city)} · score ${p.score.toFixed(1)} · ${p.price} zł</p>
      </div>`).join("")
    : `<div class="card"><p>Ничего не найдено по текущим фильтрам.</p></div>`;
}

function renderPlaces(items) {
  el.placesList.innerHTML = "";
  if (!items.length) {
    el.placesList.innerHTML = `<div class="card"><p>Ничего не найдено. Попробуй ослабить фильтры или добавить новый кебаб.</p></div>`;
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const place of items) {
    const node = el.placeCardTemplate.content.cloneNode(true);
    node.querySelector(".place-name").textContent = place.name;
    node.querySelector(".place-meta").textContent = `${place.city}${place.district ? `, ${place.district}` : ""} · до ${place.openUntil}`;
    node.querySelector(".score-value").textContent = place.score.toFixed(1);
    node.querySelector(".reviews-value").textContent = place.reviews;
    node.querySelector(".price-pill").textContent = `${place.price} zł`;
    node.querySelector(".place-description").textContent = place.description || "Без описания";

    const badgeRow = node.querySelector(".badge-row");
    if (place.ownMeat) badgeRow.appendChild(makeBadge("Собственное мясо"));
    if (place.vegan) badgeRow.appendChild(makeBadge("Vegan"));
    if (place.delivery) badgeRow.appendChild(makeBadge("Доставка"));
    if (place.is24h) badgeRow.appendChild(makeBadge("24/7"));
    if (place.source === "user") badgeRow.appendChild(makeBadge("User added", "user"));

    const tagRow = node.querySelector(".tag-row");
    (place.tags || []).forEach((tag) => tagRow.appendChild(makeTag(tag)));

    const favBtn = node.querySelector(".favorite-btn");
    favBtn.classList.toggle("active", state.favorites.has(place.id));
    favBtn.textContent = state.favorites.has(place.id) ? "♥" : "♡";
    favBtn.addEventListener("click", () => toggleFavorite(place.id));

    node.querySelector(".show-on-map-btn").addEventListener("click", () => {
      switchTab("map");
      map.setView([place.lat, place.lng], 14);
    });

    fragment.appendChild(node);
  }
  el.placesList.appendChild(fragment);
}

function renderStats() {
  el.placesCount.textContent = String(state.approved.length);
  el.citiesCount.textContent = String(new Set(state.approved.map((p) => p.city)).size);
  el.userAddsCount.textContent = String(state.approved.filter((p) => p.source === "user").length);
}

function renderModeration() {
  if (!state.pending.length) {
    el.moderationQueue.innerHTML = `<div class="moderation-item"><p>Очередь пуста. Все заявки разобраны.</p></div>`;
    return;
  }
  el.moderationQueue.innerHTML = state.pending.map((item) => `
    <div class="moderation-item" data-id="${item.id}">
      <h4>${escapeHtml(item.name)}</h4>
      <p class="muted">${escapeHtml(item.city)}${item.district ? `, ${escapeHtml(item.district)}` : ""} · ${item.price} zł</p>
      <p>${escapeHtml(item.notes || "Без комментария")}</p>
      <div class="form-actions">
        <button class="primary-btn" data-action="approve" data-id="${item.id}">Одобрить</button>
        <button class="secondary-btn" data-action="reject" data-id="${item.id}">Отклонить</button>
      </div>
    </div>`).join("");

  el.moderationQueue.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      if (btn.dataset.action === "approve") approvePending(id);
      if (btn.dataset.action === "reject") rejectPending(id);
    });
  });
}

function initMap() {
  map = L.map("map", { zoomControl: true }).setView([52.0, 19.0], 6);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);
  markersLayer = L.layerGroup().addTo(map);
  renderMap(getFilteredPlaces());
}

function renderMap(items) {
  if (!map || !markersLayer) return;
  markersLayer.clearLayers();
  items.forEach((place) => {
    const marker = L.marker([place.lat, place.lng]);
    marker.bindPopup(`
      <strong>${escapeHtml(place.name)}</strong><br/>
      ${escapeHtml(place.city)}${place.district ? `, ${escapeHtml(place.district)}` : ""}<br/>
      Score: ${place.score.toFixed(1)} · ${place.price} zł
    `);
    markersLayer.addLayer(marker);
  });
}

function geolocate() {
  if (!navigator.geolocation) {
    alert("Геолокация недоступна в этом браузере.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      map.setView([latitude, longitude], 14);
      L.circleMarker([latitude, longitude], { radius: 9 }).addTo(markersLayer).bindPopup("Вы здесь").openPopup();
      switchTab("map");
    },
    () => alert("Не удалось определить местоположение.")
  );
}

function handleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const payload = {
    id: crypto.randomUUID(),
    name: String(formData.get("name") || "").trim(),
    city: String(formData.get("city") || "").trim(),
    district: String(formData.get("district") || "").trim(),
    price: Number(formData.get("price")),
    score: 7.5,
    reviews: 1,
    openUntil: String(formData.get("openUntil") || "23:00").trim(),
    tags: String(formData.get("tags") || "").split(",").map((t) => t.trim()).filter(Boolean),
    vegan: Boolean(formData.get("vegan")),
    ownMeat: Boolean(formData.get("ownMeat")),
    delivery: Boolean(formData.get("delivery")),
    is24h: Boolean(formData.get("is24h")),
    description: String(formData.get("notes") || "").trim() || "Пользовательское добавление",
    notes: String(formData.get("notes") || "").trim(),
    lat: Number(formData.get("lat")),
    lng: Number(formData.get("lng")),
    source: "user",
    status: "pending",
  };

  if (!payload.name || !payload.city || !Number.isFinite(payload.price) || !Number.isFinite(payload.lat) || !Number.isFinite(payload.lng)) {
    alert("Заполни обязательные поля корректно.");
    return;
  }

  state.pending.unshift(payload);
  event.currentTarget.reset();
  render();
  switchTab("submit");
}

function approvePending(id) {
  const index = state.pending.findIndex((p) => p.id === id);
  if (index === -1) return;
  const [item] = state.pending.splice(index, 1);
  item.status = "approved";
  state.approved.unshift(item);
  buildCityFilter();
  render();
}

function rejectPending(id) {
  state.pending = state.pending.filter((p) => p.id !== id);
  render();
}

function approveAllPending() {
  if (!state.pending.length) return;
  state.pending.forEach((item) => {
    item.status = "approved";
    state.approved.unshift(item);
  });
  state.pending = [];
  buildCityFilter();
  render();
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  render();
}

function exportJson() {
  const blob = new Blob([JSON.stringify({ approved: state.approved, pending: state.pending }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "kebab-radar-data.json";
  a.click();
  URL.revokeObjectURL(url);
}

function importJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  file.text().then((text) => {
    try {
      const data = JSON.parse(text);
      if (Array.isArray(data.approved)) state.approved = data.approved;
      if (Array.isArray(data.pending)) state.pending = data.pending;
      buildCityFilter();
      render();
      alert("Импорт завершен.");
    } catch {
      alert("Не удалось прочитать JSON.");
    }
  });
}

function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.finally(() => {
    deferredPrompt = null;
    el.installBtn.classList.add("hidden");
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

function lateEnough(value) {
  if (!value) return false;
  if (value === "24/7") return true;
  const [h, m] = value.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return false;
  return h >= 23 || h < 6;
}

function makeBadge(text, className = "") {
  const span = document.createElement("span");
  span.className = `badge ${className}`.trim();
  span.textContent = text;
  return span;
}

function makeTag(text) {
  const span = document.createElement("span");
  span.className = "tag";
  span.textContent = `#${text}`;
  return span;
}

function loadArray(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function persistState() {
  localStorage.setItem(STORAGE_KEYS.approved, JSON.stringify(state.approved));
  localStorage.setItem(STORAGE_KEYS.pending, JSON.stringify(state.pending));
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...state.favorites]));
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
