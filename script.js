(function () {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const DAILY_KCAL_LIMIT = 1200;

  const accounts = {
    tata: { login: "tata", displayName: "Tata", role: "admin", email: "tata@billyapp.pl" },
    marzena: { login: "marzena", displayName: "Babcia", role: "animator", email: "marzena@billyapp.pl" },
    mama: { login: "mama", displayName: "Mama", role: "animator", email: "mama@billyapp.pl" },
    dziadek: { login: "dziadek", displayName: "Dziadek", role: "animator", email: "dziadek@billyapp.pl" }
  };

  const defaultState = {
    dog: {
      name: "Billy",
      nickname: "Biluś",
      breed: "Jack Russell Terrier",
      birthDate: "2022-03-18",
      currentWeightKg: 7.8,
      weightHistory: [
        { date: "2025-12-01", kg: 7.4 },
        { date: "2026-01-01", kg: 7.5 },
        { date: "2026-02-01", kg: 7.6 },
        { date: "2026-03-01", kg: 7.6 },
        { date: "2026-04-01", kg: 7.7 },
        { date: "2026-05-01", kg: 7.8 }
      ]
    },
    mealOptions: [
      { id: "basic", label: "Karma podstawowa", kcalPer100g: 340 },
      { id: "lolo", label: "Lolo Pets", kcalPer100g: 118 },
      { id: "other", label: "Inny posiłek", kcalPer100g: 220 }
    ],
    actionOptions: {
      activity: [
        { id: "ball", label: "Piłka w parku" },
        { id: "training", label: "Trening komend" },
        { id: "run", label: "Bieganie" }
      ],
      health: [
        { id: "medicine", label: "Lek / tabletka" },
        { id: "vet-check", label: "Kontrola zdrowia" },
        { id: "grooming", label: "Pielęgnacja" }
      ]
    },
    logs: [
      { id: "seed-sport-1", type: "sport", title: "Piłka w parku", user: "tata", at: "2026-05-27T17:10:00.000Z", kcal: 0 },
      { id: "seed-walk-1", type: "walk", title: "Spacer", user: "mama", at: "2026-05-30T07:20:00.000Z", kcal: 0 },
      { id: "seed-poop-1", type: "poop", title: "Kupa", user: "dziadek", at: "2026-05-30T07:38:00.000Z", kcal: 0 },
      { id: "seed-food-1", type: "food", title: "Karma podstawowa 90 g", user: "marzena", at: "2026-05-30T08:00:00.000Z", kcal: 306 }
    ],
    plannedEvents: [
      { id: "health-vaccine-2026-06-02", category: "health", title: "Szczepienie u weterynarza", date: "2026-06-02" },
      { id: "sport-run-2026-05-31", category: "sport", title: "Dłuższy trening w parku", date: "2026-05-31" }
    ]
  };

  let state = loadState();
  let currentUser = loadCurrentUser();
  let calendarMode = "week";
  let selectedDateKey = toDateKey(new Date());
  let activeStatFilter = "sport";
  const charts = {};

  const els = {};

  document.addEventListener("DOMContentLoaded", () => {
    bindElements();
    bindEvents();
    if (currentUser) {
      showApp();
    } else {
      showLogin();
    }
  });

  function bindElements() {
    Object.assign(els, {
      loginView: byId("login-view"),
      appView: byId("app-view"),
      loginForm: byId("login-form"),
      loginName: byId("login-name"),
      loginPassword: byId("login-password"),
      loginError: byId("login-error"),
      activeUserName: byId("active-user-name"),
      logoutBtn: byId("logout-btn"),
      adminNavBtn: byId("admin-nav-btn"),
      pageTitle: byId("page-title"),
      topAlerts: byId("top-alerts"),
      bottomAlerts: byId("bottom-alerts"),
      kcalCounter: byId("kcal-counter"),
      kcalProgress: byId("kcal-progress"),
      walkCount: byId("walk-count"),
      poopCount: byId("poop-count"),
      mealType: byId("meal-type"),
      mealGrams: byId("meal-grams"),
      mealPreview: byId("meal-preview"),
      addMealBtn: byId("add-meal-btn"),
      activityType: byId("activity-type"),
      healthType: byId("health-type"),
      categoryNote: byId("category-note"),
      addActivityBtn: byId("add-activity-btn"),
      addHealthBtn: byId("add-health-btn"),
      todayJournal: byId("today-journal"),
      dogAge: byId("dog-age"),
      dogWeight: byId("dog-weight"),
      leagueVerdict: byId("league-verdict"),
      calendarGrid: byId("calendar-grid"),
      daySummary: byId("day-summary"),
      weekViewBtn: byId("week-view-btn"),
      monthViewBtn: byId("month-view-btn"),
      statsVerdict: byId("stats-verdict"),
      adminEventForm: byId("admin-event-form"),
      adminEventDate: byId("admin-event-date"),
      adminEventCategory: byId("admin-event-category"),
      adminEventTitle: byId("admin-event-title"),
      plannedEventsList: byId("planned-events-list"),
      adminOptionForm: byId("admin-option-form"),
      adminOptionSection: byId("admin-option-section"),
      adminOptionTitle: byId("admin-option-title"),
      adminOptionsList: byId("admin-options-list"),
      adminMealForm: byId("admin-meal-form"),
      adminMealTitle: byId("admin-meal-title"),
      adminMealKcal: byId("admin-meal-kcal"),
      adminMealsList: byId("admin-meals-list"),
      modalRoot: byId("modal-root")
    });
  }

  function bindEvents() {
    els.loginForm.addEventListener("submit", handleLogin);
    els.logoutBtn.addEventListener("click", handleLogout);
    document.querySelectorAll(".nav-btn").forEach((button) => {
      button.addEventListener("click", () => navigateTo(button.dataset.target));
    });
    document.querySelectorAll("[data-quick-action]").forEach((button) => {
      button.addEventListener("click", () => addQuickAction(button.dataset.quickAction));
    });
    els.mealType.addEventListener("input", updateMealPreview);
    els.mealGrams.addEventListener("input", updateMealPreview);
    els.addMealBtn.addEventListener("click", addMeal);
    els.addActivityBtn.addEventListener("click", () => addCategoryLog("activity"));
    els.addHealthBtn.addEventListener("click", () => addCategoryLog("health"));
    els.weekViewBtn.addEventListener("click", () => switchCalendarMode("week"));
    els.monthViewBtn.addEventListener("click", () => switchCalendarMode("month"));
    document.querySelectorAll("[data-stat-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        activeStatFilter = button.dataset.statFilter;
        document.querySelectorAll("[data-stat-filter]").forEach((btn) => btn.classList.toggle("active", btn === button));
        renderStats();
      });
    });
    els.adminEventForm.addEventListener("submit", addPlannedEvent);
    els.adminOptionForm.addEventListener("submit", addActionOption);
    els.adminMealForm.addEventListener("submit", addMealOption);
  }

  function handleLogin(event) {
    event.preventDefault();
    const login = els.loginName.value.trim().toLowerCase();
    const password = els.loginPassword.value;
    const account = accounts[login];

    if (!account || password !== "Billy") {
      els.loginError.textContent = "Nieprawidłowy login albo hasło.";
      return;
    }

    currentUser = account;
    localStorage.setItem("billyApp.currentUser", JSON.stringify(account));
    els.loginPassword.value = "";
    els.loginError.textContent = "";
    showApp();
  }

  function handleLogout() {
    currentUser = null;
    localStorage.removeItem("billyApp.currentUser");
    showLogin();
  }

  function showLogin() {
    els.loginView.classList.remove("hidden");
    els.appView.classList.add("hidden");
  }

  function showApp() {
    els.loginView.classList.add("hidden");
    els.appView.classList.remove("hidden");
    els.activeUserName.textContent = currentUser.displayName;
    els.adminNavBtn.classList.toggle("hidden", currentUser.role !== "admin");
    if (currentUser.role !== "admin" && document.querySelector("#podstrona-admin.active")) {
      navigateTo("podstrona-glowna");
    }
    renderAll();
    showHealthModalIfNeeded();
  }

  function navigateTo(targetId) {
    if (targetId === "podstrona-admin" && currentUser.role !== "admin") return;
    document.querySelectorAll(".page").forEach((page) => page.classList.toggle("active", page.id === targetId));
    document.querySelectorAll(".nav-btn").forEach((button) => button.classList.toggle("active", button.dataset.target === targetId));
    const page = byId(targetId);
    els.pageTitle.textContent = page.dataset.title;
    renderAll();
  }

  function renderAll() {
    renderHome();
    const activePageId = document.querySelector(".page.active")?.id;
    if (activePageId === "podstrona-profil") renderProfile();
    if (activePageId === "podstrona-kalendarz") renderCalendar();
    if (activePageId === "podstrona-statystyki") renderStats();
    if (activePageId === "podstrona-admin") renderAdmin();
  }

  function renderHome() {
    const todayLogs = getLogsForDate(new Date());
    const kcal = sum(todayLogs.filter((log) => log.type === "food").map((log) => log.kcal || 0));
    const walkCount = todayLogs.filter((log) => log.type === "walk").length;
    const poopCount = todayLogs.filter((log) => log.type === "poop").length;
    const sportAlert = getSportAlert();
    const scheduledAlerts = getScheduledAlerts();

    els.kcalCounter.textContent = `${kcal} / ${DAILY_KCAL_LIMIT} kcal`;
    els.kcalProgress.style.width = `${Math.min(100, Math.round((kcal / DAILY_KCAL_LIMIT) * 100))}%`;
    els.walkCount.textContent = walkCount;
    els.poopCount.textContent = poopCount;

    els.topAlerts.innerHTML = "";
    els.bottomAlerts.innerHTML = "";
    if (sportAlert) {
      els.topAlerts.appendChild(createAlert(sportAlert.text, "orange"));
    }
    scheduledAlerts.top.forEach((alert) => els.topAlerts.appendChild(createAlert(alert, "blue")));
    scheduledAlerts.bottom.forEach((alert) => els.bottomAlerts.appendChild(createAlert(alert, "gray")));

    renderJournal(todayLogs);
    renderMealOptions();
    renderActionOptions();
    updateMealPreview();
  }

  function renderMealOptions() {
    fillSelect(els.mealType, state.mealOptions);
  }

  function renderActionOptions() {
    fillSelect(els.activityType, state.actionOptions.activity);
    fillSelect(els.healthType, state.actionOptions.health);
  }

  function renderJournal(todayLogs) {
    const groups = [
      ["walk", "Spacery"],
      ["poop", "Kupy"],
      ["food", "Posiłki"],
      ["sport", "Sport"],
      ["health", "Zdrowie"]
    ];
    els.todayJournal.innerHTML = "";
    groups.forEach(([type, label]) => {
      const logs = todayLogs.filter((log) => log.type === type);
      const details = document.createElement("details");
      details.open = logs.length > 0;
      details.innerHTML = `<summary>${label} (${logs.length})</summary>`;
      if (!logs.length) {
        details.insertAdjacentHTML("beforeend", `<div class="log-row"><span>Brak wpisów</span><span></span></div>`);
      }
      logs
        .sort((a, b) => new Date(b.at) - new Date(a.at))
        .forEach((log) => {
          const row = document.createElement("div");
          row.className = "log-row";
          row.innerHTML = `<span>${escapeHtml(log.title)}</span><span>${formatTime(log.at)} · ${getUserName(log.user)}</span>`;
          details.appendChild(row);
        });
      els.todayJournal.appendChild(details);
    });
  }

  function renderProfile() {
    els.dogAge.textContent = formatDogAge(state.dog.birthDate);
    els.dogWeight.textContent = `${state.dog.currentWeightKg.toFixed(1)} kg`;
    renderWeightChart();
    renderLeagueCharts();
  }

  function renderWeightChart() {
    const data = state.dog.weightHistory;
    upsertChart("weight", "weight-chart", {
      type: "line",
      data: {
        labels: data.map((item) => formatMonth(item.date)),
        datasets: [{
          label: "kg",
          data: data.map((item) => item.kg),
          borderColor: "#53b8ab",
          backgroundColor: "rgba(83, 184, 171, 0.18)",
          tension: 0.35,
          fill: true
        }]
      },
      options: baseChartOptions({ indexAxis: "x" })
    });
  }

  function renderLeagueCharts() {
    const monthlyLogs = getCurrentMonthLogs();
    const labels = Object.values(accounts).map((account) => account.displayName);
    const dataByType = (type) => Object.keys(accounts).map((login) => monthlyLogs.filter((log) => log.user === login && log.type === type).length);
    const foodKcal = Object.keys(accounts).map((login) => sum(monthlyLogs.filter((log) => log.user === login && log.type === "food").map((log) => log.kcal || 0)));

    const sportData = dataByType("sport");
    const walkData = dataByType("walk");
    const topFoodIndex = foodKcal.indexOf(Math.max(...foodKcal));
    els.leagueVerdict.textContent = foodKcal[topFoodIndex] > 0
      ? `Moje brzuszko najbardziej pasie: ${labels[topFoodIndex]}!`
      : "Jeszcze czekam na kulinarnego mistrza miesiąca.";

    upsertChart("leagueSport", "league-sport-chart", makeBarConfig("Sport", labels, sportData, "#2fbf71"));
    upsertChart("leagueWalk", "league-walk-chart", makeBarConfig("Spacery", labels, walkData, "#53b8ab"));
    upsertChart("leagueFood", "league-food-chart", makeBarConfig("Kalorie", labels, foodKcal, "#ef6f5e"));
  }

  function renderCalendar() {
    const days = calendarMode === "week" ? getWeekDays(new Date()) : getMonthDays(new Date());
    els.calendarGrid.innerHTML = "";
    days.forEach((date) => {
      const key = toDateKey(date);
      const button = document.createElement("button");
      const events = getCalendarDotsForDate(date);
      button.className = `day-cell ${selectedDateKey === key ? "active" : ""}`;
      button.type = "button";
      button.innerHTML = `
        <span class="day-name">${formatWeekday(date)}</span>
        <span class="day-number">${date.getDate()}</span>
        <span class="dots">${events.map((type) => `<span class="dot ${type}"></span>`).join("")}</span>
      `;
      button.addEventListener("click", () => {
        selectedDateKey = key;
        renderCalendar();
      });
      els.calendarGrid.appendChild(button);
    });
    renderDaySummary();
  }

  function renderDaySummary() {
    const date = parseDateKey(selectedDateKey);
    const logs = getLogsForDate(date).filter((log) => ["sport", "health", "walk"].includes(log.type));
    const events = state.plannedEvents.filter((event) => event.date === selectedDateKey);
    const items = [
      ...events.map((event) => ({ title: event.title, meta: plannedLabel(event.category), category: event.category })),
      ...logs.map((log) => ({ title: log.title, meta: `${formatTime(log.at)} · ${getUserName(log.user)}`, category: log.type }))
    ];
    els.daySummary.innerHTML = `<h3>${formatLongDate(date)}</h3>`;
    if (!items.length) {
      els.daySummary.insertAdjacentHTML("beforeend", `<div class="summary-card">Brak kluczowych wydarzeń.</div>`);
      return;
    }
    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "summary-card";
      card.innerHTML = `<strong>${escapeHtml(item.title)}</strong><br><span>${escapeHtml(item.meta)}</span>`;
      els.daySummary.appendChild(card);
    });
  }

  function renderStats() {
    const monthlyLogs = getCurrentMonthLogs();
    const labels = getLastSixMonthLabels();
    const values = labels.map((item) => {
      const logs = state.logs.filter((log) => logMonthKey(log.at) === item.key && log.type === activeStatFilter);
      if (activeStatFilter === "food") return sum(logs.map((log) => log.kcal || 0));
      return logs.length;
    });
    const monthValue = activeStatFilter === "food"
      ? sum(monthlyLogs.filter((log) => log.type === "food").map((log) => log.kcal || 0))
      : monthlyLogs.filter((log) => log.type === activeStatFilter).length;

    upsertChart("stats", "stats-chart", makeBarConfig(statLabel(activeStatFilter), labels.map((item) => item.label), values, statColor(activeStatFilter)));
    els.statsVerdict.textContent = getStatsVerdict(activeStatFilter, monthValue);
  }

  function renderAdmin() {
    els.plannedEventsList.innerHTML = "";
    state.plannedEvents
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((event) => {
        const item = document.createElement("div");
        item.className = "event-item";
        item.innerHTML = `<strong>${escapeHtml(event.title)}</strong><br><span>${event.date} · ${plannedLabel(event.category)}</span>`;
        els.plannedEventsList.appendChild(item);
      });
    renderAdminOptions();
    renderAdminMeals();
  }

  function addQuickAction(kind) {
    const map = {
      walk: { type: "walk", title: "Spacer" },
      poop: { type: "poop", title: "Kupa" }
    };
    addLog(map[kind]);
  }

  function renderAdminOptions() {
    els.adminOptionsList.innerHTML = "";
    [
      ["activity", "Aktywność"],
      ["health", "Zdrowie"]
    ].forEach(([section, label]) => {
      const item = document.createElement("div");
      item.className = "event-item";
      const options = state.actionOptions[section].map((option) => option.label).join(", ");
      item.innerHTML = `<strong>${label}</strong><br><span>${escapeHtml(options)}</span>`;
      els.adminOptionsList.appendChild(item);
    });
  }

  function renderAdminMeals() {
    els.adminMealsList.innerHTML = "";
    state.mealOptions.forEach((meal) => {
      const item = document.createElement("div");
      item.className = "meal-row";
      item.innerHTML = `<strong>${escapeHtml(meal.label)}</strong><span>${meal.kcalPer100g} kcal / 100 g</span>`;
      els.adminMealsList.appendChild(item);
    });
  }

  function addCategoryLog(section) {
    const select = section === "activity" ? els.activityType : els.healthType;
    const option = getActionOption(section, select.value);
    if (!option) return;
    const note = els.categoryNote.value.trim();
    const title = note ? `${option.label}: ${note}` : option.label;
    addLog({ type: section === "activity" ? "sport" : "health", title });
    els.categoryNote.value = "";
  }

  function addMeal() {
    const grams = Number(els.mealGrams.value);
    if (!grams || grams <= 0) return;
    const meal = getMealOption(els.mealType.value);
    if (!meal) return;
    const kcal = calculateMealKcal();
    addLog({ type: "food", title: `${meal.label} ${grams} g`, kcal });
    els.mealGrams.value = "";
    updateMealPreview();
  }

  function addLog(partial) {
    state.logs.push({
      id: `log-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      user: currentUser.login,
      at: new Date().toISOString(),
      kcal: 0,
      ...partial
    });
    persistState();
    renderAll();
  }

  function addPlannedEvent(event) {
    event.preventDefault();
    if (currentUser.role !== "admin") return;
    const title = els.adminEventTitle.value.trim();
    const date = els.adminEventDate.value;
    const category = els.adminEventCategory.value;
    if (!title || !date) return;
    state.plannedEvents.push({
      id: `${category}-${date}-${Date.now()}`,
      category,
      title,
      date
    });
    persistState();
    els.adminEventForm.reset();
    renderAll();
  }

  function addActionOption(event) {
    event.preventDefault();
    if (currentUser.role !== "admin") return;
    const section = els.adminOptionSection.value;
    const label = els.adminOptionTitle.value.trim();
    if (!label || !state.actionOptions[section]) return;
    state.actionOptions[section].push({
      id: `${section}-${Date.now()}`,
      label
    });
    persistState();
    els.adminOptionForm.reset();
    renderActionOptions();
    renderAdmin();
  }

  function addMealOption(event) {
    event.preventDefault();
    if (currentUser.role !== "admin") return;
    const label = els.adminMealTitle.value.trim();
    const kcalPer100g = Number(els.adminMealKcal.value);
    if (!label || !kcalPer100g || kcalPer100g <= 0) return;
    state.mealOptions.push({
      id: `meal-${Date.now()}`,
      label,
      kcalPer100g: Math.round(kcalPer100g)
    });
    persistState();
    els.adminMealForm.reset();
    renderMealOptions();
    renderAdminMeals();
  }

  function updateMealPreview() {
    els.mealPreview.textContent = `${calculateMealKcal()} kcal`;
  }

  function calculateMealKcal() {
    const grams = Number(els.mealGrams.value) || 0;
    const meal = getMealOption(els.mealType.value);
    if (!meal) return 0;
    return Math.round((grams * meal.kcalPer100g) / 100);
  }

  function getSportAlert() {
    const latestSport = state.logs
      .filter((log) => log.type === "sport")
      .map((log) => new Date(log.at))
      .sort((a, b) => b - a)[0];
    const stale = !latestSport || Date.now() - latestSport.getTime() > 72 * 60 * 60 * 1000;
    if (!stale) return null;
    return {
      text: "Brak sportu przez ostatnie 72 godziny."
    };
  }

  function getScheduledAlerts() {
    const today = startOfDay(new Date());
    return state.plannedEvents.reduce((acc, event) => {
      const diffDays = Math.round((parseDateKey(event.date) - today) / DAY_MS);
      if (diffDays === 1) acc.top.push(`Jutro: ${event.title}`);
      if (diffDays === 3) acc.bottom.push(`Za 3 dni: ${event.title}`);
      return acc;
    }, { top: [], bottom: [] });
  }

  function showHealthModalIfNeeded() {
    const today = startOfDay(new Date());
    const event = state.plannedEvents.find((item) => {
      if (item.category !== "health") return false;
      const diff = Math.abs(Math.round((parseDateKey(item.date) - today) / DAY_MS));
      const key = dismissedKey(item.id, currentUser.login);
      return diff <= 3 && localStorage.getItem(key) !== "1";
    });
    if (!event) return;
    els.modalRoot.classList.remove("hidden");
    els.modalRoot.innerHTML = `
      <article class="modal-card" role="dialog" aria-modal="true" aria-labelledby="health-modal-title">
        <div class="modal-header">
          <div>
            <p class="eyebrow">Zdrowie</p>
            <h2 id="health-modal-title">${escapeHtml(event.title)}</h2>
          </div>
          <button id="modal-close-btn" class="icon-btn" type="button" aria-label="Zamknij">X</button>
        </div>
        <p>${formatLongDate(parseDateKey(event.date))}</p>
      </article>
    `;
    byId("modal-close-btn").addEventListener("click", () => {
      localStorage.setItem(dismissedKey(event.id, currentUser.login), "1");
      els.modalRoot.classList.add("hidden");
      els.modalRoot.innerHTML = "";
    });
  }

  function getCalendarDotsForDate(date) {
    const key = toDateKey(date);
    const types = new Set();
    state.logs.forEach((log) => {
      if (logDateKey(log.at) === key && ["sport", "health"].includes(log.type)) types.add(log.type);
    });
    state.plannedEvents.forEach((event) => {
      if (event.date === key && ["sport", "health"].includes(event.category)) types.add(event.category);
    });
    return Array.from(types);
  }

  function getStatsVerdict(type, value) {
    if (type === "sport") return value < 5 ? "W tym miesiącu było za mało sportu... Tata żąda poprawek!" : "Sportowo jest godnie. Billy zatwierdza.";
    if (type === "food") return value > DAILY_KCAL_LIMIT * 20 ? "Brzuszek notuje ambitny miesiąc." : "Jedzenie pod kontrolą, miska pracuje równo.";
    if (type === "walk") return value < 20 ? "Nóżki proszą o więcej tras." : "Spacery robią robotę.";
    return value ? "Zdrowie zapisane i pod obserwacją." : "Brak alarmów zdrowotnych w tym miesiącu.";
  }

  function switchCalendarMode(mode) {
    calendarMode = mode;
    els.weekViewBtn.classList.toggle("active", mode === "week");
    els.monthViewBtn.classList.toggle("active", mode === "month");
    renderCalendar();
  }

  function upsertChart(key, canvasId, config) {
    if (!window.Chart) return;
    if (charts[key]) charts[key].destroy();
    charts[key] = new Chart(byId(canvasId), config);
  }

  function makeBarConfig(label, labels, data, color) {
    return {
      type: "bar",
      data: {
        labels,
        datasets: [{ label, data, backgroundColor: color, borderRadius: 8 }]
      },
      options: baseChartOptions({ indexAxis: "y" })
    };
  }

  function baseChartOptions(extra) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      ...extra,
      plugins: {
        legend: { display: false },
        tooltip: { displayColors: false }
      },
      scales: {
        x: { beginAtZero: true, grid: { color: "rgba(22, 56, 50, 0.09)" }, ticks: { color: "#163832", precision: 0 } },
        y: { grid: { display: false }, ticks: { color: "#163832" } }
      }
    };
  }

  function loadState() {
    const saved = localStorage.getItem("billyApp.state");
    if (!saved) return structuredClone(defaultState);
    try {
      const parsed = JSON.parse(saved);
      return { ...structuredClone(defaultState), ...parsed };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function loadCurrentUser() {
    const saved = localStorage.getItem("billyApp.currentUser");
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved);
      return accounts[parsed.login] || null;
    } catch {
      return null;
    }
  }

  function persistState() {
    localStorage.setItem("billyApp.state", JSON.stringify(state));
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function createAlert(text, tone) {
    const div = document.createElement("div");
    div.className = `alert ${tone}`;
    div.textContent = text;
    return div;
  }

  function fillSelect(select, options) {
    const currentValue = select.value;
    select.innerHTML = "";
    options.forEach((option) => {
      const node = document.createElement("option");
      node.value = option.id;
      node.textContent = option.label;
      select.appendChild(node);
    });
    if (options.some((option) => option.id === currentValue)) {
      select.value = currentValue;
    }
  }

  function getActionOption(section, id) {
    return state.actionOptions[section]?.find((option) => option.id === id);
  }

  function getMealOption(id) {
    return state.mealOptions.find((meal) => meal.id === id);
  }

  function getLogsForDate(date) {
    const key = toDateKey(date);
    return state.logs.filter((log) => logDateKey(log.at) === key);
  }

  function getCurrentMonthLogs() {
    const key = toMonthKey(new Date());
    return state.logs.filter((log) => logMonthKey(log.at) === key);
  }

  function getWeekDays(date) {
    const start = startOfDay(date);
    const day = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - day);
    return Array.from({ length: 7 }, (_, index) => {
      const next = new Date(start);
      next.setDate(start.getDate() + index);
      return next;
    });
  }

  function getMonthDays(date) {
    const first = new Date(date.getFullYear(), date.getMonth(), 1);
    const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    return Array.from({ length: days }, (_, index) => new Date(first.getFullYear(), first.getMonth(), index + 1));
  }

  function getLastSixMonthLabels() {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      return { key: toMonthKey(date), label: formatMonth(date) };
    });
  }

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function toDateKey(date) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function toMonthKey(date) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 7);
  }

  function logDateKey(iso) {
    return toDateKey(new Date(iso));
  }

  function logMonthKey(iso) {
    return toMonthKey(new Date(iso));
  }

  function parseDateKey(key) {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  function formatDogAge(dateString) {
    const birth = parseDateKey(dateString);
    const today = new Date();
    let months = (today.getFullYear() - birth.getFullYear()) * 12 + today.getMonth() - birth.getMonth();
    if (today.getDate() < birth.getDate()) months -= 1;
    const years = Math.floor(months / 12);
    const rest = months % 12;
    return `${years} lata i ${rest} mies.`;
  }

  function formatTime(iso) {
    return new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  }

  function formatWeekday(date) {
    return new Intl.DateTimeFormat("pl-PL", { weekday: "short" }).format(date);
  }

  function formatLongDate(date) {
    return new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long" }).format(date);
  }

  function formatMonth(dateString) {
    return new Intl.DateTimeFormat("pl-PL", { month: "short" }).format(new Date(dateString));
  }

  function statLabel(type) {
    return ({ sport: "Sport", food: "Jedzenie", walk: "Spacery", health: "Zdrowie" })[type];
  }

  function statColor(type) {
    return ({ sport: "#2fbf71", food: "#ef6f5e", walk: "#53b8ab", health: "#d94f64" })[type];
  }

  function plannedLabel(category) {
    return category === "health" ? "Zdrowie" : "Sport";
  }

  function getUserName(login) {
    return accounts[login]?.displayName || login;
  }

  function dismissedKey(eventId, login) {
    return `billyApp.dismissed.${login}.${eventId}`;
  }

  function sum(values) {
    return values.reduce((total, value) => total + value, 0);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }
})();
