(() => {
  "use strict";

  // -----------------------------
  // Constants and core references
  // -----------------------------
  const APP_SCHEMA_VERSION = 2;
  const STORAGE_KEY = "RYB_APP_STATE_V1";
  const ONBOARDING_STEPS = 6;
  const PAGE_IDS = [
    "auth-page",
    "onboarding-page",
    "home-page",
    "workout-page",
    "ai-page",
    "character-page",
    "rank-page",
    "leaderboard-page",
    "settings-page",
    "premium-page"
  ];

  const GOALS = ["Build muscle", "Lose weight", "Increase strength"];
  const GENDERS = ["Male", "Female", "Other"];
  const TRAINING_LOCATIONS = ["Home", "Gym", "Park"];
  const TRAINING_STYLES = ["Calisthenics", "Weights", "Mixed"];
  const INJURY_OPTIONS = ["knee", "elbow", "shoulder", "back", "none"];
  const MAX_WORKOUTS = 40;
  const MAX_EXERCISES_PER_WORKOUT = 20;
  const MAX_NOTIFICATIONS = 80;
  const MAX_FAKE_USERS = 30;

  const TRANSLATIONS = {
    en: {
      next: "Next",
      back: "Back",
      finish: "Finish",
      free: "FREE",
      pro: "PRO",
      themeDark: "Switch to Light",
      themeLight: "Switch to Dark",
      soundOn: "Sound: ON",
      soundOff: "Sound: OFF",
      notifOn: "Notifications: ON",
      notifOff: "Notifications: OFF",
      premiumLocked: "Premium unlocks unlimited smart plans and deeper personalization.",
      premiumReady: "AI Coach is fully unlocked. Generate unlimited smart plans.",
      premiumFreeStatus: "You are currently on the free plan.",
      premiumProStatus: "Premium active. You have full access.",
      dailyEmpty: "No active plan yet. Generate your first workout.",
      freeWorkoutLeft: "One free auto-generated workout is available.",
      freeWorkoutUsed: "Free auto-generated workout already used. Create manual plans or upgrade.",
      proWorkout: "Premium active: unlimited auto-generated workouts.",
      logout: "Logout",
      pageTitles: {
        "home-page": "Dashboard",
        "workout-page": "Workout Plan",
        "ai-page": "AI Workout Generator",
        "character-page": "Character",
        "rank-page": "Rank System",
        "leaderboard-page": "Leaderboard",
        "settings-page": "Settings",
        "premium-page": "Premium",
        "onboarding-page": "Onboarding",
        "auth-page": "Welcome"
      }
    },
    it: {
      next: "Avanti",
      back: "Indietro",
      finish: "Fine",
      free: "FREE",
      pro: "PRO",
      themeDark: "Passa a Chiaro",
      themeLight: "Passa a Scuro",
      soundOn: "Suono: ON",
      soundOff: "Suono: OFF",
      notifOn: "Notifiche: ON",
      notifOff: "Notifiche: OFF",
      premiumLocked: "Premium sblocca piani smart illimitati e personalizzazione avanzata.",
      premiumReady: "Coach AI sbloccato. Genera piani intelligenti illimitati.",
      premiumFreeStatus: "Sei nel piano gratuito.",
      premiumProStatus: "Premium attivo. Accesso completo.",
      dailyEmpty: "Nessun piano attivo. Genera il tuo primo workout.",
      freeWorkoutLeft: "Hai un workout auto-generato gratuito disponibile.",
      freeWorkoutUsed: "Workout gratuito gia usato. Crea piani manuali o passa a Premium.",
      proWorkout: "Premium attivo: workout auto-generati illimitati.",
      logout: "Esci",
      pageTitles: {
        "home-page": "Dashboard",
        "workout-page": "Piano Workout",
        "ai-page": "Generatore AI",
        "character-page": "Personaggio",
        "rank-page": "Sistema Rank",
        "leaderboard-page": "Classifica",
        "settings-page": "Impostazioni",
        "premium-page": "Premium",
        "onboarding-page": "Onboarding",
        "auth-page": "Benvenuto"
      }
    }
  };

  const ACHIEVEMENTS = [
    {
      id: "first_workout",
      title: "First Workout",
      description: "Complete your first workout plan.",
      xpBonus: 30,
      check: (state) => state.user.workoutsCompleted >= 1
    },
    {
      id: "streak_3",
      title: "3-Day Streak",
      description: "Train 3 days in a row.",
      xpBonus: 40,
      check: (state) => state.user.streak >= 3
    },
    {
      id: "streak_7",
      title: "7-Day Streak",
      description: "Train 7 days in a row.",
      xpBonus: 80,
      check: (state) => state.user.streak >= 7
    },
    {
      id: "level_10",
      title: "Double Digits",
      description: "Reach level 10.",
      xpBonus: 70,
      check: (state) => state.user.level >= 10
    },
    {
      id: "xp_1000",
      title: "XP Hunter",
      description: "Collect 1000 XP.",
      xpBonus: 90,
      check: (state) => state.user.xp >= 1000
    },
    {
      id: "consistent_15",
      title: "Consistency Pro",
      description: "Complete 15 workouts.",
      xpBonus: 120,
      check: (state) => state.user.workoutsCompleted >= 15
    },
    {
      id: "ai_builder",
      title: "AI Strategist",
      description: "Generate 5 AI workouts.",
      xpBonus: 85,
      check: (state) => state.generatedCount >= 5
    },
    {
      id: "premium_member",
      title: "Premium Mode",
      description: "Activate Premium.",
      xpBonus: 60,
      check: (state) => state.user.premium === true
    }
  ];

  const RANK_NAMES = buildRankNames();

  const EXERCISE_LIBRARY = [
    {
      name: "Push-Up",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["none", "pull-up bars", "parallel bars"],
      focus: ["upper-body", "full-body"],
      avoidInjuries: ["elbow", "shoulder"]
    },
    {
      name: "Squat",
      styles: ["Calisthenics", "Mixed", "Weights"],
      goals: ["Build muscle", "Increase strength", "Lose weight"],
      equipment: ["none", "dumbbells", "barbell", "full gym", "limited gym"],
      focus: ["lower-body", "full-body"],
      avoidInjuries: ["knee", "back"]
    },
    {
      name: "Lunge",
      styles: ["Calisthenics", "Mixed", "Weights"],
      goals: ["Lose weight", "Build muscle"],
      equipment: ["none", "dumbbells", "barbell", "full gym", "limited gym"],
      focus: ["lower-body", "full-body"],
      avoidInjuries: ["knee"]
    },
    {
      name: "Band Row",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["bands"],
      focus: ["upper-body", "full-body"],
      avoidInjuries: ["shoulder"]
    },
    {
      name: "Dumbbell Bench Press",
      styles: ["Weights", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["dumbbells", "full gym", "limited gym"],
      focus: ["upper-body"],
      avoidInjuries: ["shoulder", "elbow"]
    },
    {
      name: "Barbell Deadlift",
      styles: ["Weights", "Mixed"],
      goals: ["Increase strength", "Build muscle"],
      equipment: ["barbell", "full gym"],
      focus: ["full-body", "lower-body"],
      avoidInjuries: ["back"]
    },
    {
      name: "Plank Hold",
      styles: ["Calisthenics", "Mixed", "Weights"],
      goals: ["Lose weight", "Increase strength", "Build muscle"],
      equipment: ["none", "full gym", "limited gym", "park"],
      focus: ["full-body", "conditioning"],
      avoidInjuries: ["back"]
    },
    {
      name: "Burpee",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Lose weight", "Increase strength"],
      equipment: ["none"],
      focus: ["conditioning", "full-body"],
      avoidInjuries: ["knee", "shoulder"]
    },
    {
      name: "Pull-Up",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["pull-up bars", "full gym", "limited gym", "park"],
      focus: ["upper-body"],
      avoidInjuries: ["shoulder", "elbow"]
    },
    {
      name: "Parallel Bar Dip",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["parallel bars", "full gym", "park"],
      focus: ["upper-body"],
      avoidInjuries: ["shoulder", "elbow"]
    },
    {
      name: "Mountain Climber",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Lose weight"],
      equipment: ["none"],
      focus: ["conditioning", "full-body"],
      avoidInjuries: ["knee", "back"]
    },
    {
      name: "Jump Rope",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Lose weight", "conditioning"],
      equipment: ["none", "full gym", "park"],
      focus: ["conditioning"],
      avoidInjuries: ["knee"]
    },
    {
      name: "Dumbbell Row",
      styles: ["Weights", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["dumbbells", "full gym", "limited gym"],
      focus: ["upper-body"],
      avoidInjuries: ["shoulder", "back"]
    },
    {
      name: "Overhead Press",
      styles: ["Weights", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["dumbbells", "barbell", "full gym", "limited gym"],
      focus: ["upper-body"],
      avoidInjuries: ["shoulder", "elbow"]
    },
    {
      name: "Hip Bridge",
      styles: ["Calisthenics", "Mixed", "Weights"],
      goals: ["Build muscle", "Lose weight"],
      equipment: ["none", "bands", "full gym", "limited gym"],
      focus: ["lower-body"],
      avoidInjuries: ["back"]
    },
    {
      name: "Step-Up",
      styles: ["Calisthenics", "Mixed", "Weights"],
      goals: ["Lose weight", "Build muscle"],
      equipment: ["none", "dumbbells", "full gym", "park"],
      focus: ["lower-body", "conditioning"],
      avoidInjuries: ["knee"]
    },
    {
      name: "Incline Push-Up",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Build muscle", "Lose weight"],
      equipment: ["none", "park", "limited gym"],
      focus: ["upper-body"],
      avoidInjuries: ["shoulder", "elbow"]
    },
    {
      name: "Kettlebell Swing",
      styles: ["Weights", "Mixed"],
      goals: ["Lose weight", "Increase strength"],
      equipment: ["full gym", "limited gym"],
      focus: ["conditioning", "full-body"],
      avoidInjuries: ["back"]
    },
    {
      name: "Leg Press",
      styles: ["Weights"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["full gym"],
      focus: ["lower-body"],
      avoidInjuries: ["knee"]
    },
    {
      name: "Face Pull",
      styles: ["Weights", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["bands", "full gym", "limited gym"],
      focus: ["upper-body"],
      avoidInjuries: ["shoulder"]
    },
    {
      name: "Hollow Body Hold",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Increase strength", "Lose weight"],
      equipment: ["none", "park", "full gym"],
      focus: ["conditioning", "full-body"],
      avoidInjuries: ["back"]
    },
    {
      name: "Farmer Carry",
      styles: ["Weights", "Mixed"],
      goals: ["Increase strength", "Build muscle"],
      equipment: ["dumbbells", "full gym", "limited gym"],
      focus: ["full-body"],
      avoidInjuries: ["back", "shoulder"]
    },
    {
      name: "Bodyweight Row",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Build muscle", "Increase strength"],
      equipment: ["pull-up bars", "park", "full gym"],
      focus: ["upper-body"],
      avoidInjuries: ["shoulder", "elbow"]
    },
    {
      name: "Walking Lunge",
      styles: ["Calisthenics", "Mixed", "Weights"],
      goals: ["Lose weight", "Build muscle"],
      equipment: ["none", "dumbbells", "park", "full gym"],
      focus: ["lower-body"],
      avoidInjuries: ["knee"]
    },
    {
      name: "Banded Good Morning",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Increase strength", "Build muscle"],
      equipment: ["bands"],
      focus: ["lower-body", "full-body"],
      avoidInjuries: ["back"]
    },
    {
      name: "Crunch",
      styles: ["Calisthenics", "Mixed"],
      goals: ["Lose weight", "Build muscle"],
      equipment: ["none", "full gym", "limited gym", "park"],
      focus: ["conditioning", "full-body"],
      avoidInjuries: ["back"]
    }
  ];

  let state = loadState();
  let dom = {};
  let currentPage = "auth-page";
  let onboardingStep = 1;
  let onboardingData = {};

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    cacheDom();
    bindEvents();

    // Small splash delay for native-app feel.
    window.setTimeout(() => {
      dom.loader.style.opacity = "0";
      window.setTimeout(() => {
        dom.loader.classList.add("hidden");
        dom.app.classList.remove("hidden");
        routeInitialView();
        applySettingsToUI();
        refreshAll();
        registerServiceWorker();
      }, 300);
    }, 700);

    window.setInterval(saveState, 15000);
    window.addEventListener("beforeunload", saveState);
  }

  function cacheDom() {
    dom = {
      body: document.body,
      app: document.getElementById("app"),
      loader: document.getElementById("app-loader"),
      topBar: document.getElementById("top-bar"),
      pageTitle: document.getElementById("page-title"),
      premiumPill: document.getElementById("premium-pill"),
      bottomNav: document.getElementById("bottom-nav"),
      navButtons: Array.from(document.querySelectorAll(".nav-btn")),
      pages: PAGE_IDS.map((id) => document.getElementById(id)),

      authForm: document.getElementById("auth-form"),
      emailInput: document.getElementById("email-input"),

      onboardingForm: document.getElementById("onboarding-form"),
      onboardingSteps: document.getElementById("onboarding-steps"),
      wizardStepLabel: document.getElementById("wizard-step-label"),
      wizardProgress: document.getElementById("wizard-progress"),
      prevStepBtn: document.getElementById("prev-step-btn"),
      nextStepBtn: document.getElementById("next-step-btn"),

      notificationBtn: document.getElementById("notification-btn"),
      notificationDot: document.getElementById("notification-dot"),
      drawer: document.getElementById("notification-drawer"),
      drawerOverlay: document.getElementById("drawer-overlay"),
      closeDrawerBtn: document.getElementById("close-drawer-btn"),
      markReadBtn: document.getElementById("mark-read-btn"),
      notificationList: document.getElementById("notification-list"),

      welcomeMessage: document.getElementById("welcome-message"),
      homeGoalText: document.getElementById("home-goal-text"),
      streakChip: document.getElementById("streak-chip"),
      levelChip: document.getElementById("level-chip"),
      dailyPreview: document.getElementById("daily-preview"),
      rankLabel: document.getElementById("rank-label"),
      xpProgress: document.getElementById("xp-progress"),
      xpDetail: document.getElementById("xp-detail"),
      weeklyStats: document.getElementById("weekly-stats"),
      weeklyLevelChip: document.getElementById("weekly-level-chip"),

      goWorkoutBtn: document.getElementById("go-workout-btn"),
      goRankBtn: document.getElementById("go-rank-btn"),
      startWorkoutBtn: document.getElementById("start-workout-btn"),
      viewCharacterBtn: document.getElementById("view-character-btn"),
      viewRanksBtn: document.getElementById("view-ranks-btn"),
      viewPremiumBtn: document.getElementById("view-premium-btn"),
      showAllAchievementsBtn: document.getElementById("show-all-achievements"),
      achievementPreview: document.getElementById("achievement-preview"),

      workoutNote: document.getElementById("workout-note"),
      workoutList: document.getElementById("workout-list"),
      generateWorkoutBtn: document.getElementById("generate-workout-btn"),
      manualWorkoutForm: document.getElementById("manual-workout-form"),
      manualTitle: document.getElementById("manual-title"),
      manualExercise: document.getElementById("manual-exercise"),
      manualSets: document.getElementById("manual-sets"),
      manualReps: document.getElementById("manual-reps"),
      manualRest: document.getElementById("manual-rest"),

      aiStatusText: document.getElementById("ai-status-text"),
      aiGeneratorForm: document.getElementById("ai-generator-form"),
      aiDifficulty: document.getElementById("ai-difficulty"),
      aiFocus: document.getElementById("ai-focus"),
      aiGenerateBtn: document.getElementById("ai-generate-btn"),
      aiOutput: document.getElementById("ai-output"),

      characterModel: document.getElementById("character-model"),
      characterStatus: document.getElementById("character-status"),
      characterMetrics: document.getElementById("character-metrics"),

      rankCurrent: document.getElementById("rank-current"),
      rankProgress: document.getElementById("rank-progress"),
      rankProgressText: document.getElementById("rank-progress-text"),
      rankLadder: document.getElementById("rank-ladder"),
      goLeaderboardBtn: document.getElementById("go-leaderboard-btn"),

      leaderboardList: document.getElementById("leaderboard-list"),

      themeToggle: document.getElementById("theme-toggle"),
      languageSelect: document.getElementById("language-select"),
      soundToggle: document.getElementById("sound-toggle"),
      notificationsToggle: document.getElementById("notifications-toggle"),
      editProfileForm: document.getElementById("edit-profile-form"),
      editName: document.getElementById("edit-name"),
      editWeight: document.getElementById("edit-weight"),
      editHeight: document.getElementById("edit-height"),
      restartOnboardingBtn: document.getElementById("restart-onboarding-btn"),
      exportDataBtn: document.getElementById("export-data-btn"),
      importDataInput: document.getElementById("import-data-input"),
      resetDataBtn: document.getElementById("reset-data-btn"),
      logoutBtn: document.getElementById("logout-btn"),

      premiumStatus: document.getElementById("premium-status"),
      premiumUpgradeBtn: document.getElementById("premium-upgrade-btn"),
      premiumCancelBtn: document.getElementById("premium-cancel-btn"),

      adHome: document.getElementById("free-ad-home"),
      adWorkout: document.getElementById("free-ad-workout"),

      toastRoot: document.getElementById("toast-root")
    };
  }

  function bindEvents() {
    dom.authForm.addEventListener("submit", handleAuthSubmit);
    dom.onboardingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      handleOnboardingNext();
    });
    dom.prevStepBtn.addEventListener("click", handleOnboardingBack);
    dom.nextStepBtn.addEventListener("click", handleOnboardingNext);

    dom.navButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.target;
        if (target) showPage(target);
      });
    });

    dom.notificationBtn.addEventListener("click", openDrawer);
    dom.closeDrawerBtn.addEventListener("click", closeDrawer);
    dom.drawerOverlay.addEventListener("click", closeDrawer);
    dom.markReadBtn.addEventListener("click", markAllNotificationsAsRead);

    dom.goWorkoutBtn.addEventListener("click", () => showPage("workout-page"));
    dom.goRankBtn.addEventListener("click", () => showPage("rank-page"));
    dom.startWorkoutBtn.addEventListener("click", () => showPage("workout-page"));
    dom.viewCharacterBtn.addEventListener("click", () => showPage("character-page"));
    dom.viewRanksBtn.addEventListener("click", () => showPage("rank-page"));
    dom.viewPremiumBtn.addEventListener("click", () => showPage("premium-page"));
    dom.showAllAchievementsBtn.addEventListener("click", showAllAchievementsToast);

    dom.generateWorkoutBtn.addEventListener("click", () => {
      createGeneratedWorkout({ ai: false, source: "workout-page" });
    });

    dom.manualWorkoutForm.addEventListener("submit", handleManualWorkoutSubmit);

    dom.workoutList.addEventListener("change", (event) => {
      const checkbox = event.target.closest(".done-check");
      if (!checkbox) return;
      const planId = checkbox.dataset.planId;
      const exerciseId = checkbox.dataset.exerciseId;
      if (!planId || !exerciseId) return;
      toggleExerciseCompletion(planId, exerciseId, checkbox.checked);
    });

    dom.aiGeneratorForm.addEventListener("submit", handleAiGenerateSubmit);
    dom.goLeaderboardBtn.addEventListener("click", () => showPage("leaderboard-page"));

    dom.themeToggle.addEventListener("click", toggleTheme);
    dom.languageSelect.addEventListener("change", handleLanguageChange);
    dom.soundToggle.addEventListener("click", toggleSound);
    dom.notificationsToggle.addEventListener("click", toggleNotifications);

    dom.editProfileForm.addEventListener("submit", handleProfileEditSubmit);
    dom.restartOnboardingBtn.addEventListener("click", restartOnboardingFromSettings);
    dom.exportDataBtn.addEventListener("click", exportData);
    dom.importDataInput.addEventListener("change", importData);
    dom.resetDataBtn.addEventListener("click", handleResetData);
    dom.logoutBtn.addEventListener("click", logout);

    dom.premiumUpgradeBtn.addEventListener("click", simulatePremiumUpgrade);
    dom.premiumCancelBtn.addEventListener("click", downgradePremium);
  }

  // -----------------------------
  // Initial routing and app shell
  // -----------------------------
  function routeInitialView() {
    const hasSession = hasValidSession();
    if (!hasSession) {
      showPage("auth-page");
      return;
    }

    const profileComplete = isUserProfileComplete(state.user);
    const onboardingComplete = Boolean(state.user?.onboardingComplete);
    if (!profileComplete || !onboardingComplete) {
      state.user.onboardingComplete = false;
      resetOnboardingData();
      showPage("onboarding-page");
      return;
    }

    showPage("home-page");
  }

  function showPage(pageId) {
    if (!PAGE_IDS.includes(pageId)) return;

    const isGatePage = pageId === "auth-page" || pageId === "onboarding-page";
    if (!isGatePage && !hasValidSession()) {
      showPage("auth-page");
      return;
    }
    if (!isGatePage && (!isUserProfileComplete(state.user) || !state.user?.onboardingComplete)) {
      if (state.user) state.user.onboardingComplete = false;
      resetOnboardingData();
      showPage("onboarding-page");
      return;
    }

    currentPage = pageId;

    dom.pages.forEach((page) => {
      page.classList.toggle("active", page.id === pageId);
    });

    dom.navButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.target === pageId);
    });

    dom.topBar.classList.toggle("hidden", isGatePage);

    if (!isGatePage && state.user && state.user.onboardingComplete) {
      dom.bottomNav.classList.remove("hidden");
    } else {
      dom.bottomNav.classList.add("hidden");
    }

    const lang = state.settings.language;
    const titleMap = TRANSLATIONS[lang].pageTitles;
    dom.pageTitle.textContent = titleMap[pageId] || "RYB";

    if (pageId === "onboarding-page") {
      renderOnboardingStep();
    }

    if (pageId === "leaderboard-page") {
      renderLeaderboard();
    }

    if (pageId === "rank-page") {
      renderRankSystem();
    }

    if (!isGatePage) {
      refreshAll();
    }
  }

  function hasValidSession() {
    return Boolean(state.session?.loggedIn && state.user && state.user.email === state.session.email);
  }

  function isUserProfileComplete(user) {
    if (!user) return false;

    const hasName = typeof user.name === "string" && user.name.trim().length > 0;
    const age = Number(user.age);
    const height = Number(user.height);
    const weight = Number(user.weight);
    const hasAge = Number.isFinite(age) && age >= 12 && age <= 90;
    const hasHeight = Number.isFinite(height) && height >= 120 && height <= 230;
    const hasWeight = Number.isFinite(weight) && weight >= 30 && weight <= 250;
    const hasGender = typeof user.gender === "string" && user.gender.trim().length > 0;
    const hasGoal = GOALS.includes(user.goal);
    const hasLocation = TRAINING_LOCATIONS.includes(user.trainingLocation);
    const hasEquipment = typeof user.equipment === "string" && user.equipment.trim().length > 0;
    const hasStyle = TRAINING_STYLES.includes(user.trainingStyle);
    const hasInjuries = Array.isArray(user.injuries) && user.injuries.length > 0;

    return hasName && hasAge && hasGender && hasHeight && hasWeight && hasGoal && hasLocation && hasEquipment && hasStyle && hasInjuries;
  }

  // -----------------------------
  // Auth and session
  // -----------------------------
  function handleAuthSubmit(event) {
    event.preventDefault();
    const email = sanitizeEmail(dom.emailInput.value);

    if (!email || !email.includes("@") || !email.includes(".")) {
      showToast("Please enter a valid email.", "error");
      return;
    }

    if (!state.user || state.user.email !== email) {
      state.user = createEmptyUser(email);
      state.workouts = [];
      state.generatedCount = 0;
      state.notifications = [];
    }

    state.session = {
      loggedIn: true,
      email
    };

    saveState();
    resetOnboardingData();

    showToast("Session saved. Welcome to RYB.", "success");
    playTone(680, 0.07);

    if (isUserProfileComplete(state.user) && state.user.onboardingComplete) {
      showPage("home-page");
    } else {
      state.user.onboardingComplete = false;
      resetOnboardingData();
      showPage("onboarding-page");
    }
  }

  function logout() {
    state.session = {
      loggedIn: false,
      email: ""
    };
    saveState();
    showPage("auth-page");
    showToast("Logged out.", "warn");
  }

  // -----------------------------
  // Onboarding wizard
  // -----------------------------
  function resetOnboardingData() {
    onboardingStep = 1;
    onboardingData = {
      name: state.user?.name || "",
      age: state.user?.age || "",
      gender: state.user?.gender || "",
      height: state.user?.height || "",
      weight: state.user?.weight || "",
      goal: state.user?.goal || GOALS[0],
      trainingLocation: state.user?.trainingLocation || "Home",
      equipment: state.user?.equipment || "none",
      trainingStyle: state.user?.trainingStyle || "Mixed",
      injuries: Array.isArray(state.user?.injuries) ? state.user.injuries : ["none"]
    };
  }

  function handleOnboardingBack() {
    if (onboardingStep <= 1) return;
    onboardingStep -= 1;
    renderOnboardingStep();
  }

  function handleOnboardingNext() {
    try {
      const ok = collectCurrentOnboardingStep();
      if (!ok) return;

      if (onboardingStep < ONBOARDING_STEPS) {
        onboardingStep += 1;
        renderOnboardingStep();
        return;
      }

      completeOnboarding();
    } catch (error) {
      showToast("Could not finish onboarding. Please retry.", "error");
    }
  }

  function renderOnboardingStep() {
    const eqOptions = getEquipmentOptions(onboardingData.trainingLocation);

    let html = "";
    if (onboardingStep === 1) {
      html = `
        <div class="onboarding-step active">
          <label class="field">
            <span>Name</span>
            <input id="ob-name" type="text" placeholder="Your name" value="${escapeHtml(onboardingData.name)}" required />
          </label>
          <label class="field">
            <span>Age</span>
            <input id="ob-age" type="number" min="12" max="90" value="${escapeHtml(String(onboardingData.age || ""))}" required />
          </label>
          <label class="field">
            <span>Gender</span>
            <select id="ob-gender">
              ${renderOptions(GENDERS, onboardingData.gender || "Male")}
            </select>
          </label>
        </div>
      `;
    }

    if (onboardingStep === 2) {
      html = `
        <div class="onboarding-step active">
          <label class="field">
            <span>Height (cm)</span>
            <input id="ob-height" type="number" min="120" max="230" value="${escapeHtml(String(onboardingData.height || ""))}" required />
          </label>
          <label class="field">
            <span>Weight (kg)</span>
            <input id="ob-weight" type="number" min="30" max="250" value="${escapeHtml(String(onboardingData.weight || ""))}" required />
          </label>
          <label class="field">
            <span>Fitness goal</span>
            <select id="ob-goal">
              ${renderOptions(GOALS, onboardingData.goal)}
            </select>
          </label>
        </div>
      `;
    }

    if (onboardingStep === 3) {
      html = `
        <div class="onboarding-step active">
          <label class="field">
            <span>Training location</span>
            <select id="ob-location">
              ${renderOptions(TRAINING_LOCATIONS, onboardingData.trainingLocation)}
            </select>
          </label>
        </div>
      `;
    }

    if (onboardingStep === 4) {
      html = `
        <div class="onboarding-step active">
          <label class="field">
            <span>${onboardingData.trainingLocation} setup</span>
            <select id="ob-equipment">
              ${renderOptions(eqOptions, onboardingData.equipment)}
            </select>
          </label>
          <p class="muted">Selections dynamically adapt to your location.</p>
        </div>
      `;
    }

    if (onboardingStep === 5) {
      html = `
        <div class="onboarding-step active">
          <label class="field">
            <span>Training style</span>
            <select id="ob-style">
              ${renderOptions(TRAINING_STYLES, onboardingData.trainingStyle)}
            </select>
          </label>
        </div>
      `;
    }

    if (onboardingStep === 6) {
      const selectedSet = new Set(onboardingData.injuries || []);
      html = `
        <div class="onboarding-step active">
          <p>Select injuries (multi-select)</p>
          <div class="option-grid">
            ${renderInjuryCheckbox("knee", selectedSet)}
            ${renderInjuryCheckbox("elbow", selectedSet)}
            ${renderInjuryCheckbox("shoulder", selectedSet)}
            ${renderInjuryCheckbox("back", selectedSet)}
            ${renderInjuryCheckbox("none", selectedSet)}
          </div>
        </div>
      `;
    }

    dom.onboardingSteps.innerHTML = html;

    dom.wizardStepLabel.textContent = `Step ${onboardingStep}/${ONBOARDING_STEPS}`;
    dom.wizardProgress.style.width = `${(onboardingStep / ONBOARDING_STEPS) * 100}%`;
    dom.prevStepBtn.disabled = onboardingStep === 1;

    const lang = state.settings.language;
    dom.nextStepBtn.textContent = onboardingStep === ONBOARDING_STEPS ? t("finish", lang) : t("next", lang);
    dom.prevStepBtn.textContent = t("back", lang);

    if (onboardingStep === 3) {
      const locationSelect = document.getElementById("ob-location");
      locationSelect?.addEventListener("change", () => {
        onboardingData.trainingLocation = locationSelect.value;
        onboardingData.equipment = getEquipmentOptions(locationSelect.value)[0];
      });
    }

    if (onboardingStep === 6) {
      const injuryChecks = Array.from(document.querySelectorAll("input[name='injuries']"));
      injuryChecks.forEach((check) => {
        check.addEventListener("change", () => {
          if (check.value === "none" && check.checked) {
            injuryChecks.forEach((other) => {
              if (other.value !== "none") other.checked = false;
            });
          }
          if (check.value !== "none" && check.checked) {
            const noneBox = injuryChecks.find((input) => input.value === "none");
            if (noneBox) noneBox.checked = false;
          }
        });
      });
    }
  }

  function collectCurrentOnboardingStep() {
    if (onboardingStep === 1) {
      const name = valueOf("ob-name");
      const age = Number(valueOf("ob-age"));
      const gender = valueOf("ob-gender");

      if (!name || !age || age < 12 || age > 90) {
        showToast("Please complete Step 1 correctly.", "error");
        return false;
      }

      onboardingData.name = name;
      onboardingData.age = age;
      onboardingData.gender = gender;
      return true;
    }

    if (onboardingStep === 2) {
      const height = Number(valueOf("ob-height"));
      const weight = Number(valueOf("ob-weight"));
      const goal = valueOf("ob-goal");

      if (!height || !weight || height < 120 || weight < 30) {
        showToast("Please complete Step 2 correctly.", "error");
        return false;
      }

      onboardingData.height = height;
      onboardingData.weight = weight;
      onboardingData.goal = goal;
      return true;
    }

    if (onboardingStep === 3) {
      const location = valueOf("ob-location");
      if (!location) {
        showToast("Please select your training location.", "error");
        return false;
      }
      onboardingData.trainingLocation = location;
      onboardingData.equipment = getEquipmentOptions(location)[0];
      return true;
    }

    if (onboardingStep === 4) {
      const equipment = valueOf("ob-equipment");
      if (!equipment) {
        showToast("Please select your setup.", "error");
        return false;
      }
      onboardingData.equipment = equipment;
      return true;
    }

    if (onboardingStep === 5) {
      const style = valueOf("ob-style");
      if (!style) {
        showToast("Please select your training style.", "error");
        return false;
      }
      onboardingData.trainingStyle = style;
      return true;
    }

    if (onboardingStep === 6) {
      const checked = Array.from(document.querySelectorAll("input[name='injuries']:checked")).map(
        (input) => input.value
      );
      onboardingData.injuries = checked.length ? checked : ["none"];
      return true;
    }

    return false;
  }

  function completeOnboarding() {
    const email = state.user?.email || state.session?.email || "user@ryb.app";
    const previousXp = state.user?.xp || 0;
    const previousWorkouts = state.user?.workoutsCompleted || 0;
    const previousStartWeight = state.user?.startWeight;

    state.user = {
      ...createEmptyUser(email),
      ...(state.user || {}),
      name: onboardingData.name,
      age: onboardingData.age,
      gender: onboardingData.gender,
      height: onboardingData.height,
      weight: onboardingData.weight,
      startWeight: previousStartWeight || onboardingData.weight,
      goal: onboardingData.goal,
      trainingLocation: onboardingData.trainingLocation,
      equipment: onboardingData.equipment,
      injuries: onboardingData.injuries,
      trainingStyle: onboardingData.trainingStyle,
      xp: previousXp,
      workoutsCompleted: previousWorkouts,
      onboardingComplete: true
    };

    state.session = {
      loggedIn: true,
      email
    };

    updateUserRankInfo();

    try {
      if (state.workouts.length === 0) {
        createGeneratedWorkout({ ai: false, source: "onboarding", silent: true });
      }
    } catch (error) {
      // Continue routing to home even if workout generation fails.
    }

    addNotification("Onboarding completed. Your profile is ready.", "success", true);
    saveState();

    showToast("Profile saved. Moving to Home.", "success");
    showPage("home-page");
    refreshAll();
  }

  // -----------------------------
  // Workout generation and progress
  // -----------------------------
  function createGeneratedWorkout({ ai, source, silent = false, difficulty = "medium", focus = "full-body" }) {
    if (!state.user || !state.user.onboardingComplete) {
      showToast("Finish onboarding first.", "warn");
      return null;
    }

    const isPremium = state.user.premium;
    if (!isPremium && state.generatedCount >= 1) {
      showToast("Free auto-generated workout already used. Upgrade for unlimited AI plans.", "warn");
      if (source === "workout-page" || source === "ai") {
        showPage("premium-page");
      }
      return null;
    }

    const plan = buildWorkoutPlan({
      user: state.user,
      existingPlans: state.workouts,
      ai,
      difficulty,
      focus
    });

    state.workouts.unshift(plan);
    state.generatedCount += 1;

    addNotification(`${plan.title} created.`, "success");

    if (!silent) {
      showToast(`${plan.title} generated.`, "success");
      playTone(720, 0.06);
    }

    evaluateAchievements();
    saveState();
    refreshAll();

    return plan;
  }

  function handleManualWorkoutSubmit(event) {
    event.preventDefault();
    if (!state.user || !state.user.onboardingComplete) return;

    const title = sanitizeText(dom.manualTitle.value, 64);
    const exercise = sanitizeText(dom.manualExercise.value, 60);
    const sets = Number(dom.manualSets.value);
    const reps = Number(dom.manualReps.value);
    const rest = Number(dom.manualRest.value);

    if (!title || !exercise || !sets || !reps || !rest) {
      showToast("Please fill all workout fields.", "error");
      return;
    }

    const now = Date.now();
    const plan = {
      id: `manual_${now}_${Math.floor(Math.random() * 9999)}`,
      title,
      createdAt: now,
      expiresAt: now + 28 * 24 * 60 * 60 * 1000,
      aiGenerated: false,
      manual: true,
      difficulty: "custom",
      progressiveStep: 0,
      notes: "Manual workout",
      exercises: [
        {
          id: `ex_${now}`,
          name: exercise,
          sets,
          reps: String(reps),
          rest,
          image: exerciseImageDataUri(exercise),
          completed: false
        }
      ],
      completion: 0,
      rewardClaimed: false
    };

    state.workouts.unshift(plan);
    dom.manualWorkoutForm.reset();

    addNotification(`Manual workout '${title}' added.`, "info");
    saveState();
    refreshAll();

    showToast("Manual workout created.", "success");
    playTone(620, 0.05);
  }

  function handleAiGenerateSubmit(event) {
    event.preventDefault();
    if (!state.user || !state.user.onboardingComplete) {
      showToast("Complete onboarding first.", "warn");
      return;
    }

    const difficulty = dom.aiDifficulty.value;
    const focus = dom.aiFocus.value;

    if (!state.user.premium && state.generatedCount >= 1) {
      showToast("AI generation is locked after the free plan. Upgrade to Premium.", "warn");
      showPage("premium-page");
      return;
    }

    const plan = createGeneratedWorkout({ ai: true, source: "ai", difficulty, focus });
    if (!plan) return;

    renderAiOutput(plan);
  }

  function toggleExerciseCompletion(planId, exerciseId, completed) {
    const plan = state.workouts.find((item) => item.id === planId);
    if (!plan) return;

    const exercise = plan.exercises.find((item) => item.id === exerciseId);
    if (!exercise) return;

    exercise.completed = completed;
    const completeCount = plan.exercises.filter((item) => item.completed).length;
    plan.completion = Math.round((completeCount / plan.exercises.length) * 100);

    if (plan.completion === 100 && !plan.rewardClaimed) {
      finalizeWorkoutCompletion(plan);
    }

    saveState();
    refreshAll();
  }

  function finalizeWorkoutCompletion(plan) {
    plan.rewardClaimed = true;

    if (!state.user) return;

    state.user.workoutsCompleted += 1;
    updateStreak();

    const xpGain = calculateWorkoutXp(plan);
    const leveledUp = gainXp(xpGain);

    addNotification(`${plan.title} completed. +${xpGain} XP`, "success");
    showToast(`Workout complete. +${xpGain} XP`, "success");
    playTone(800, 0.08);

    if (leveledUp) {
      addNotification(`Level up! You reached ${state.user.rank}`, "success");
      showToast(`Level up! ${state.user.rank}`, "success");
      pulseLevelBars();
    }

    evaluateAchievements();
  }

  function calculateWorkoutXp(plan) {
    const base = 65;
    const exerciseBonus = plan.exercises.length * 7;
    const difficultyBonus =
      plan.difficulty === "hard" ? 30 : plan.difficulty === "medium" ? 18 : plan.difficulty === "easy" ? 10 : 12;
    const aiBonus = plan.aiGenerated ? 12 : 0;

    return base + exerciseBonus + difficultyBonus + aiBonus;
  }

  function updateStreak() {
    if (!state.user) return;

    const today = isoDate();
    const yesterday = isoDate(-1);

    if (state.user.lastWorkoutDate === today) return;

    if (state.user.lastWorkoutDate === yesterday) {
      state.user.streak += 1;
    } else {
      state.user.streak = 1;
    }

    state.user.lastWorkoutDate = today;
  }

  function buildWorkoutPlan({ user, existingPlans, ai, difficulty, focus }) {
    const diff = difficulty || "medium";
    const selectedFocus = focus || "full-body";

    const progressionStep = Math.floor((user.workoutsCompleted + user.level) / 4);

    const filteredByStyle = EXERCISE_LIBRARY.filter((exercise) => {
      if (user.trainingStyle === "Mixed") return true;
      return exercise.styles.includes(user.trainingStyle);
    });

    const filteredByGoal = filteredByStyle.filter((exercise) => {
      return exercise.goals.includes(user.goal) || exercise.goals.includes("conditioning");
    });

    const filteredByEquipment = filteredByGoal.filter((exercise) => {
      return matchesEquipment(exercise, user.trainingLocation, user.equipment);
    });

    const injuries = (user.injuries || []).map((injury) => injury.toLowerCase());
    const filteredByInjury = filteredByEquipment.filter((exercise) => {
      if (injuries.includes("none") || injuries.length === 0) return true;
      return !exercise.avoidInjuries.some((injury) => injuries.includes(injury));
    });

    const filteredByFocus = filteredByInjury.filter((exercise) => {
      if (selectedFocus === "full-body") return true;
      return exercise.focus.includes(selectedFocus) || exercise.focus.includes("full-body");
    });

    const pool = filteredByFocus.length ? filteredByFocus : filteredByInjury.length ? filteredByInjury : EXERCISE_LIBRARY;

    const recentNames = new Set(
      existingPlans
        .slice(0, 2)
        .flatMap((plan) => plan.exercises.map((exercise) => exercise.name))
    );

    const preferredPool = pool.filter((exercise) => !recentNames.has(exercise.name));
    const finalPool = preferredPool.length >= 4 ? preferredPool : pool;

    const exerciseCount = diff === "hard" ? 7 : diff === "easy" ? 5 : 6;
    const selected = pickRandomUnique(finalPool, Math.min(exerciseCount, finalPool.length));

    const repRange = repRangeForGoal(user.goal, diff, progressionStep);
    const baseSets = diff === "hard" ? 5 : diff === "easy" ? 3 : 4;
    const sets = Math.min(6, baseSets + Math.floor(progressionStep / 5));
    const rest = restForGoal(user.goal, diff);

    const now = Date.now();

    return {
      id: `${ai ? "ai" : "auto"}_${now}_${Math.floor(Math.random() * 10000)}`,
      title: ai ? `AI ${user.goal} Plan` : `${user.goal} Starter Plan`,
      createdAt: now,
      expiresAt: now + 28 * 24 * 60 * 60 * 1000,
      aiGenerated: ai,
      manual: false,
      difficulty: diff,
      progressiveStep: progressionStep,
      notes: ai
        ? "AI rotation + progressive overload applied. Increase load slightly week by week."
        : "Personalized from your profile data.",
      exercises: selected.map((exercise, index) => ({
        id: `${now}_${index}_${Math.floor(Math.random() * 9000)}`,
        name: exercise.name,
        sets,
        reps: repRange,
        rest,
        image: exerciseImageDataUri(exercise.name),
        completed: false
      })),
      completion: 0,
      rewardClaimed: false
    };
  }

  // -----------------------------
  // Rank and XP system
  // -----------------------------
  function gainXp(amount) {
    if (!state.user) return false;

    const oldLevel = state.user.level || 1;
    state.user.xp = Math.max(0, (state.user.xp || 0) + amount);
    updateUserRankInfo();

    return state.user.level > oldLevel;
  }

  function updateUserRankInfo() {
    if (!state.user) return;

    const result = resolveLevelFromXp(state.user.xp || 0);
    state.user.level = result.level;
    state.user.rank = result.rank;
    state.user.xpIntoLevel = result.xpIntoLevel;
    state.user.xpNeededThisLevel = result.xpNeededThisLevel;
  }

  function resolveLevelFromXp(totalXp) {
    let level = 1;
    let remaining = totalXp;

    while (level < RANK_NAMES.length) {
      const needed = xpForLevel(level);
      if (remaining < needed) break;
      remaining -= needed;
      level += 1;
    }

    const rank = RANK_NAMES[level - 1] || RANK_NAMES[RANK_NAMES.length - 1];
    const xpNeededThisLevel = xpForLevel(level);

    return {
      level,
      rank,
      xpIntoLevel: remaining,
      xpNeededThisLevel
    };
  }

  function xpForLevel(level) {
    return 120 + (level - 1) * 28;
  }

  function cumulativeXpUntil(level) {
    let total = 0;
    for (let i = 1; i < level; i += 1) {
      total += xpForLevel(i);
    }
    return total;
  }

  function buildRankNames() {
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
    const groups = ["Beginner", "Intermediate", "Advanced", "Pro", "Elite", "Master"];
    const names = [];

    groups.forEach((group) => {
      roman.forEach((suffix) => {
        names.push(`${group} ${suffix}`);
      });
    });

    return names;
  }

  // -----------------------------
  // Achievements and notifications
  // -----------------------------
  function evaluateAchievements() {
    if (!state.user) return;

    const unlockedSet = new Set(state.user.achievements || []);
    let totalBonus = 0;

    ACHIEVEMENTS.forEach((achievement) => {
      if (!unlockedSet.has(achievement.id) && achievement.check(state)) {
        unlockedSet.add(achievement.id);
        totalBonus += achievement.xpBonus;

        addNotification(`Achievement unlocked: ${achievement.title}`, "success");
        showToast(`Achievement: ${achievement.title}`, "success");
      }
    });

    state.user.achievements = Array.from(unlockedSet);

    if (totalBonus > 0) {
      gainXp(totalBonus);
      addNotification(`Achievement XP bonus +${totalBonus}`, "success");
    }

    saveState();
  }

  function addNotification(message, type = "info", force = false) {
    if (!force && state.settings && state.settings.notifications === false) return;

    const item = {
      id: `n_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      message,
      type,
      read: false,
      timestamp: Date.now()
    };

    state.notifications.unshift(item);
    state.notifications = state.notifications.slice(0, MAX_NOTIFICATIONS);
    renderNotifications();
  }

  function renderNotifications() {
    if (!dom.notificationList) return;

    const list = state.notifications || [];

    if (!list.length) {
      dom.notificationList.innerHTML = `<p class="muted">No notifications yet.</p>`;
      dom.notificationDot.classList.remove("show");
      return;
    }

    dom.notificationList.innerHTML = list
      .map((item) => {
        return `
          <div class="notification-item ${item.read ? "" : "unread"}">
            <p>${escapeHtml(item.message)}</p>
            <small>${formatDateTime(item.timestamp)}</small>
          </div>
        `;
      })
      .join("");

    const unread = list.some((item) => !item.read);
    dom.notificationDot.classList.toggle("show", unread);
  }

  function markAllNotificationsAsRead() {
    state.notifications = (state.notifications || []).map((item) => ({ ...item, read: true }));
    saveState();
    renderNotifications();
    showToast("All notifications marked as read.", "success");
  }

  function openDrawer() {
    dom.drawer.classList.add("open");
    dom.drawerOverlay.classList.add("show");
    dom.drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    dom.drawer.classList.remove("open");
    dom.drawerOverlay.classList.remove("show");
    dom.drawer.setAttribute("aria-hidden", "true");
  }

  // -----------------------------
  // Rendering
  // -----------------------------
  function refreshAll() {
    if (!state.user || !state.user.onboardingComplete) {
      applySettingsToUI();
      renderNotifications();
      return;
    }

    updateUserRankInfo();
    ensureFakeUsers();

    applySettingsToUI();
    updatePremiumUiState();
    renderDashboard();
    renderWorkouts();
    renderAiOutput();
    renderCharacter();
    renderRankSystem();
    renderLeaderboard();
    renderSettings();
    renderAchievementsPreview();
    renderNotifications();

    saveState();
  }

  function renderDashboard() {
    const user = state.user;
    dom.welcomeMessage.textContent = `Ready, ${user.name || "Athlete"}?`;
    dom.homeGoalText.textContent = `Goal: ${user.goal} | Style: ${user.trainingStyle}`;

    dom.streakChip.textContent = `Streak: ${user.streak}`;
    dom.levelChip.textContent = `Lv. ${user.level}`;

    dom.rankLabel.textContent = user.rank;

    const percent = Math.round((user.xpIntoLevel / user.xpNeededThisLevel) * 100);
    dom.xpProgress.style.width = `${percent}%`;
    dom.xpDetail.textContent = `${user.xpIntoLevel} / ${user.xpNeededThisLevel} XP`;

    renderDailyPreview();
    renderWeeklyMomentum();
  }

  function renderDailyPreview() {
    const active = getPrimaryWorkout();

    if (!active) {
      dom.dailyPreview.innerHTML = `<p class="muted">${t("dailyEmpty")}</p>`;
      return;
    }

    const rows = active.exercises.slice(0, 3);
    dom.dailyPreview.innerHTML = rows
      .map((exercise) => {
        return `<div class="preview-row"><span>${escapeHtml(exercise.name)}</span><span>${exercise.sets} x ${escapeHtml(exercise.reps)}</span></div>`;
      })
      .join("");
  }

  function renderWeeklyMomentum() {
    if (!state.user) return;

    const user = state.user;
    const activePlan = getPrimaryWorkout();
    const completedPlans = state.workouts.filter((plan) => plan.rewardClaimed).length;
    const completionRate = state.workouts.length
      ? Math.round((completedPlans / state.workouts.length) * 100)
      : 0;

    dom.weeklyLevelChip.textContent = user.goal;
    dom.weeklyStats.innerHTML = `
      <div class="metric"><span>Plans done</span><strong>${completedPlans}</strong></div>
      <div class="metric"><span>Completion</span><strong>${completionRate}%</strong></div>
      <div class="metric"><span>Generated plans</span><strong>${state.generatedCount}</strong></div>
      <div class="metric"><span>Next expiry</span><strong>${activePlan ? formatDate(activePlan.expiresAt) : "N/A"}</strong></div>
    `;
  }

  function renderWorkouts() {
    if (!state.user) return;

    if (!state.workouts.length) {
      dom.workoutList.innerHTML = `<p class="muted">No workouts yet.</p>`;
    } else {
      dom.workoutList.innerHTML = state.workouts
        .map((plan) => {
          const expired = Date.now() > plan.expiresAt;
          const percent = plan.completion || 0;

          return `
            <article class="workout-card ${expired ? "expired" : ""}">
              <div class="workout-card-head">
                <div>
                  <h4>${escapeHtml(plan.title)}</h4>
                  <p class="workout-meta">
                    ${plan.aiGenerated ? "AI" : plan.manual ? "Manual" : "Personalized"} | Expires ${formatDate(plan.expiresAt)} ${
            expired ? "(expired)" : ""
          }
                  </p>
                </div>
                <span class="chip">${percent}%</span>
              </div>

              <div class="workout-exercises">
                ${plan.exercises
                  .map((exercise) => {
                    return `
                      <div class="exercise-row">
                        <img src="${exercise.image}" alt="${escapeHtml(exercise.name)}" loading="lazy" />
                        <label>
                          <strong>${escapeHtml(exercise.name)}</strong><br />
                          ${exercise.sets} sets | ${escapeHtml(exercise.reps)} reps | ${exercise.rest}s rest
                        </label>
                        <input
                          class="done-check"
                          type="checkbox"
                          data-plan-id="${plan.id}"
                          data-exercise-id="${exercise.id}"
                          ${exercise.completed ? "checked" : ""}
                        />
                      </div>
                    `;
                  })
                  .join("")}
              </div>

              <div class="workout-progress">
                <div class="progress-track">
                  <div class="progress-fill" style="width:${percent}%"></div>
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    const user = state.user;
    if (user.premium) {
      dom.workoutNote.textContent = t("proWorkout");
    } else {
      dom.workoutNote.textContent = state.generatedCount >= 1 ? t("freeWorkoutUsed") : t("freeWorkoutLeft");
    }
  }

  function renderAiOutput(plan = null) {
    if (!state.user) return;

    const latestAi = plan || state.workouts.find((item) => item.aiGenerated);

    if (!latestAi) {
      dom.aiOutput.textContent = "No AI plan generated yet.";
      return;
    }

    dom.aiOutput.innerHTML = `
      <p><strong>${escapeHtml(latestAi.title)}</strong></p>
      <p class="muted">Difficulty: ${escapeHtml(latestAi.difficulty)} | Progression step: ${latestAi.progressiveStep}</p>
      <ul class="ai-result-list">
        ${latestAi.exercises
          .slice(0, 6)
          .map((exercise) => `<li>${escapeHtml(exercise.name)} - ${exercise.sets} x ${escapeHtml(exercise.reps)} (${exercise.rest}s rest)</li>`)
          .join("")}
      </ul>
      <p class="muted">${escapeHtml(latestAi.notes || "")}</p>
    `;
  }

  function renderCharacter() {
    if (!state.user) return;

    const form = getCharacterForm();
    dom.characterModel.dataset.form = form;

    const user = state.user;
    const statusMap = {
      lean: "Foundation stage: keep training to build momentum.",
      fit: "Balanced build: performance is improving steadily.",
      strong: "Power stage: strength and muscle adaptation are visible.",
      elite: "Elite stage: high consistency and advanced progression achieved."
    };

    dom.characterStatus.textContent = statusMap[form];
    const bodyDelta = (user.weight - (user.startWeight || user.weight)).toFixed(1);
    const deltaText = bodyDelta >= 0 ? `+${bodyDelta}` : `${bodyDelta}`;

    dom.characterMetrics.innerHTML = `
      <div class="metric"><span>Weight</span><strong>${user.weight} kg</strong></div>
      <div class="metric"><span>Body delta</span><strong>${deltaText} kg</strong></div>
      <div class="metric"><span>Workouts</span><strong>${user.workoutsCompleted}</strong></div>
      <div class="metric"><span>Current level</span><strong>${user.level}</strong></div>
      <div class="metric"><span>Streak</span><strong>${user.streak} days</strong></div>
    `;
  }

  function renderRankSystem() {
    if (!state.user) return;

    const user = state.user;
    const percent = Math.round((user.xpIntoLevel / user.xpNeededThisLevel) * 100);

    dom.rankCurrent.textContent = `${user.rank} (Level ${user.level})`;
    dom.rankProgress.style.width = `${percent}%`;
    dom.rankProgressText.textContent = `${user.xpIntoLevel} / ${user.xpNeededThisLevel} XP`;

    dom.rankLadder.innerHTML = RANK_NAMES.map((name, index) => {
      const level = index + 1;
      const req = cumulativeXpUntil(level);
      const current = level === user.level;
      return `
        <div class="rank-row ${current ? "current" : ""}">
          <span>Lv ${level} - ${name}</span>
          <span>${req} XP</span>
        </div>
      `;
    }).join("");
  }

  function renderLeaderboard() {
    if (!state.user) return;

    const entries = [
      ...state.fakeUsers.map((fake) => ({ ...fake, you: false })),
      {
        id: "you",
        name: state.user.name || "You",
        xp: state.user.xp,
        rank: state.user.rank,
        you: true
      }
    ]
      .sort((a, b) => b.xp - a.xp)
      .slice(0, 20);

    dom.leaderboardList.innerHTML = entries
      .map((entry, index) => {
        return `
          <div class="leader-row ${entry.you ? "you" : ""}">
            <span>#${index + 1}</span>
            <div>
              <strong>${escapeHtml(entry.name)}</strong>
              <p class="muted">${escapeHtml(entry.rank || resolveLevelFromXp(entry.xp).rank)}</p>
            </div>
            <strong>${entry.xp} XP</strong>
          </div>
        `;
      })
      .join("");
  }

  function renderSettings() {
    if (!state.user) return;

    dom.editName.value = state.user.name || "";
    dom.editWeight.value = state.user.weight || 70;
    dom.editHeight.value = state.user.height || 170;
    dom.languageSelect.value = state.settings.language;
  }

  function renderAchievementsPreview() {
    if (!state.user) return;

    const unlocked = new Set(state.user.achievements || []);
    const top = ACHIEVEMENTS.slice(0, 4);

    dom.achievementPreview.innerHTML = top
      .map((achievement) => {
        const done = unlocked.has(achievement.id);
        return `
          <div class="achievement-item">
            <span>${escapeHtml(achievement.title)}</span>
            <span>${done ? "Unlocked" : "Locked"}</span>
          </div>
        `;
      })
      .join("");
  }

  function showAllAchievementsToast() {
    if (!state.user) return;

    const unlocked = state.user.achievements || [];
    showToast(`Achievements: ${unlocked.length}/${ACHIEVEMENTS.length} unlocked.`, "success");
  }

  function pulseLevelBars() {
    dom.xpProgress.classList.add("level-up");
    dom.rankProgress.classList.add("level-up");

    window.setTimeout(() => {
      dom.xpProgress.classList.remove("level-up");
      dom.rankProgress.classList.remove("level-up");
    }, 1200);
  }

  // -----------------------------
  // Premium, settings, import/export
  // -----------------------------
  function updatePremiumUiState() {
    if (!state.user) return;

    const premium = state.user.premium;
    dom.premiumPill.textContent = premium ? t("pro") : t("free");
    dom.premiumPill.style.background = premium
      ? "linear-gradient(130deg, rgba(255, 184, 39, 0.32), rgba(255, 127, 31, 0.28))"
      : "";

    dom.aiStatusText.textContent = premium ? t("premiumReady") : t("premiumLocked");
    dom.premiumStatus.textContent = premium ? t("premiumProStatus") : t("premiumFreeStatus");

    dom.adHome.classList.toggle("hidden", premium);
    dom.adWorkout.classList.toggle("hidden", premium);

    dom.aiGenerateBtn.textContent = premium ? "Generate Smart Workout" : "Generate Smart Workout";
  }

  function simulatePremiumUpgrade() {
    if (!state.user) return;

    if (state.user.premium) {
      showToast("Premium is already active.", "success");
      return;
    }

    dom.premiumUpgradeBtn.disabled = true;
    const oldLabel = dom.premiumUpgradeBtn.textContent;
    dom.premiumUpgradeBtn.textContent = "Processing payment...";

    window.setTimeout(() => {
      state.user.premium = true;
      dom.premiumUpgradeBtn.disabled = false;
      dom.premiumUpgradeBtn.textContent = oldLabel;

      addNotification("Premium activated successfully.", "success");
      evaluateAchievements();
      saveState();
      refreshAll();

      showToast("Payment simulated. Premium unlocked.", "success");
      playTone(940, 0.09);
    }, 1200);
  }

  function downgradePremium() {
    if (!state.user) return;
    state.user.premium = false;
    addNotification("Switched to free plan.", "warn");
    saveState();
    refreshAll();
    showToast("Premium disabled.", "warn");
  }

  function toggleTheme() {
    state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
    saveState();
    applySettingsToUI();
    showToast(`Theme: ${state.settings.theme}`, "success");
  }

  function handleLanguageChange() {
    state.settings.language = dom.languageSelect.value === "it" ? "it" : "en";
    saveState();
    applySettingsToUI();
    refreshAll();
    showToast(`Language set to ${state.settings.language.toUpperCase()}.`, "success");
  }

  function toggleSound() {
    state.settings.sound = !state.settings.sound;
    saveState();
    applySettingsToUI();
    showToast(state.settings.sound ? "Sound enabled." : "Sound disabled.", "success");
  }

  function toggleNotifications() {
    const current = state.settings.notifications !== false;
    state.settings.notifications = !current;
    saveState();
    applySettingsToUI();
    showToast(state.settings.notifications ? "Notifications enabled." : "Notifications disabled.", "success");
  }

  function handleProfileEditSubmit(event) {
    event.preventDefault();

    if (!state.user) return;

    const name = sanitizeText(dom.editName.value, 42);
    const weight = Number(dom.editWeight.value);
    const height = Number(dom.editHeight.value);

    if (!name || !weight || !height) {
      showToast("Complete all profile fields.", "error");
      return;
    }

    state.user.name = name;
    state.user.weight = weight;
    state.user.height = height;

    saveState();
    refreshAll();
    showToast("Profile updated.", "success");
  }

  function restartOnboardingFromSettings() {
    if (!state.user) return;

    const yes = window.confirm("Restart onboarding questions now?");
    if (!yes) return;

    state.user.onboardingComplete = false;
    saveState();
    resetOnboardingData();
    showPage("onboarding-page");
    showToast("Onboarding restarted.", "warn");
  }

  function exportData() {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "ryb-backup.json";
    link.click();

    URL.revokeObjectURL(url);
    showToast("Data exported.", "success");
  }

  async function importData(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024 * 2) {
      showToast("Import failed: file too large.", "error");
      dom.importDataInput.value = "";
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      state = normalizeState(parsed);
      saveState();

      resetOnboardingData();
      routeInitialView();
      applySettingsToUI();
      refreshAll();

      showToast("Data imported successfully.", "success");
    } catch (error) {
      showToast("Invalid JSON import file.", "error");
    } finally {
      dom.importDataInput.value = "";
    }
  }

  function handleResetData() {
    const yes = window.confirm("This will reset all local app data. Continue?");
    if (!yes) return;

    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();

    saveState();
    resetOnboardingData();
    routeInitialView();
    applySettingsToUI();
    refreshAll();

    showToast("All data reset.", "warn");
  }

  // -----------------------------
  // UI helpers
  // -----------------------------
  function applySettingsToUI() {
    const theme = state.settings.theme === "light" ? "light" : "dark";
    dom.body.dataset.theme = theme;

    const lang = state.settings.language === "it" ? "it" : "en";
    state.settings.language = lang;

    dom.languageSelect.value = lang;

    const themeKey = theme === "dark" ? "themeDark" : "themeLight";
    dom.themeToggle.textContent = t(themeKey, lang);
    dom.soundToggle.textContent = state.settings.sound ? t("soundOn", lang) : t("soundOff", lang);
    const notificationsEnabled = state.settings.notifications !== false;
    dom.notificationsToggle.textContent = notificationsEnabled ? t("notifOn", lang) : t("notifOff", lang);
    dom.logoutBtn.textContent = t("logout", lang);

    const titleMap = TRANSLATIONS[lang].pageTitles;
    dom.pageTitle.textContent = titleMap[currentPage] || "RYB";

    if (currentPage === "onboarding-page") {
      dom.nextStepBtn.textContent = onboardingStep === ONBOARDING_STEPS ? t("finish", lang) : t("next", lang);
      dom.prevStepBtn.textContent = t("back", lang);
    }
  }

  function showToast(message, kind = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${kind}`;
    toast.textContent = message;

    dom.toastRoot.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
    }, 2200);

    window.setTimeout(() => {
      toast.remove();
    }, 2600);
  }

  function playTone(freq = 680, duration = 0.05) {
    if (!state.settings.sound) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const audioCtx = new AudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = 0.015;

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);

    window.setTimeout(() => {
      audioCtx.close();
    }, Math.max(120, duration * 1000 + 50));
  }

  // -----------------------------
  // Storage and normalization
  // -----------------------------
  function defaultState() {
    return {
      user: null,
      session: {
        loggedIn: false,
        email: ""
      },
      settings: {
        theme: "dark",
        language: "en",
        sound: true,
        notifications: true
      },
      workouts: [],
      generatedCount: 0,
      notifications: [],
      fakeUsers: [],
      version: APP_SCHEMA_VERSION
    };
  }

  function createEmptyUser(email) {
    return {
      email,
      name: "",
      age: 18,
      gender: "Male",
      height: 170,
      weight: 70,
      startWeight: 70,
      goal: "Build muscle",
      trainingLocation: "Home",
      equipment: "none",
      injuries: ["none"],
      trainingStyle: "Mixed",
      xp: 0,
      level: 1,
      rank: RANK_NAMES[0],
      workoutsCompleted: 0,
      premium: false,
      streak: 0,
      achievements: [],
      onboardingComplete: false,
      lastWorkoutDate: ""
    };
  }

  function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();

    try {
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (error) {
      return defaultState();
    }
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== "object") return defaultState();

    const base = defaultState();
    const source = isPlainObject(raw) ? raw : {};
    const incomingVersion = Number(source.version || 0);
    const requiresOnboardingMigration = incomingVersion < APP_SCHEMA_VERSION;
    const sessionSource = isPlainObject(source.session) ? source.session : {};
    const settingsSource = isPlainObject(source.settings) ? source.settings : {};
    const userSource = isPlainObject(source.user) ? source.user : null;

    const sanitizedSettings = {
      theme: settingsSource.theme === "light" ? "light" : "dark",
      language: settingsSource.language === "it" ? "it" : "en",
      sound: settingsSource.sound !== false,
      notifications: settingsSource.notifications !== false
    };

    const merged = {
      ...base,
      session: {
        loggedIn: sessionSource.loggedIn === true,
        email: sanitizeEmail(sessionSource.email || "")
      },
      settings: sanitizedSettings,
      workouts: Array.isArray(source.workouts) ? source.workouts.map(sanitizeWorkoutPlan).filter(Boolean).slice(0, MAX_WORKOUTS) : [],
      generatedCount: clampNumber(source.generatedCount, 0, 100000, 0),
      notifications: Array.isArray(source.notifications)
        ? source.notifications.map(sanitizeNotification).filter(Boolean).slice(0, MAX_NOTIFICATIONS)
        : [],
      fakeUsers: Array.isArray(source.fakeUsers)
        ? source.fakeUsers.map(sanitizeFakeUser).filter(Boolean).slice(0, MAX_FAKE_USERS)
        : [],
      version: APP_SCHEMA_VERSION
    };

    if (userSource) {
      merged.user = sanitizeUser(userSource, merged.session.email);
    }

    if (merged.user) {
      const profileComplete = isUserProfileComplete(merged.user);
      merged.user.onboardingComplete = requiresOnboardingMigration
        ? false
        : Boolean(merged.user.onboardingComplete && profileComplete);
    }

    if (merged.user) {
      updateUserRankInfoFromObject(merged.user);
    }

    if (!merged.fakeUsers.length) {
      merged.fakeUsers = generateFakeUsers();
    }

    return merged;
  }

  function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, num));
  }

  function sanitizeText(value, maxLength = 80) {
    const text = String(value || "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return text.slice(0, maxLength);
  }

  function sanitizeEmail(value) {
    const email = sanitizeText(value, 120).toLowerCase();
    if (!email.includes("@") || !email.includes(".")) return "";
    return email;
  }

  function sanitizeUser(userSource, fallbackEmail = "") {
    const baseUser = createEmptyUser(sanitizeEmail(userSource.email || fallbackEmail || "user@ryb.app"));
    const injuries = Array.isArray(userSource.injuries)
      ? userSource.injuries
          .map((item) => sanitizeText(item, 24).toLowerCase())
          .filter((item) => INJURY_OPTIONS.includes(item))
      : ["none"];
    const normalizedInjuries = injuries.length ? Array.from(new Set(injuries)).slice(0, INJURY_OPTIONS.length) : ["none"];
    const goal = GOALS.includes(userSource.goal) ? userSource.goal : baseUser.goal;
    const location = TRAINING_LOCATIONS.includes(userSource.trainingLocation) ? userSource.trainingLocation : baseUser.trainingLocation;
    const equipmentOptions = getEquipmentOptions(location);
    const equipment = equipmentOptions.includes(userSource.equipment) ? userSource.equipment : equipmentOptions[0];
    const trainingStyle = TRAINING_STYLES.includes(userSource.trainingStyle) ? userSource.trainingStyle : baseUser.trainingStyle;
    const name = sanitizeText(userSource.name, 42);

    return {
      ...baseUser,
      email: sanitizeEmail(userSource.email || fallbackEmail) || baseUser.email,
      name,
      age: clampNumber(userSource.age, 12, 90, baseUser.age),
      gender: GENDERS.includes(userSource.gender) ? userSource.gender : baseUser.gender,
      height: clampNumber(userSource.height, 120, 230, baseUser.height),
      weight: clampNumber(userSource.weight, 30, 250, baseUser.weight),
      startWeight: clampNumber(userSource.startWeight || userSource.weight, 30, 250, baseUser.startWeight),
      goal,
      trainingLocation: location,
      equipment,
      injuries: normalizedInjuries,
      trainingStyle,
      xp: clampNumber(userSource.xp, 0, 100000000, 0),
      workoutsCompleted: clampNumber(userSource.workoutsCompleted, 0, 100000, 0),
      premium: Boolean(userSource.premium),
      streak: clampNumber(userSource.streak, 0, 36500, 0),
      achievements: Array.isArray(userSource.achievements)
        ? Array.from(
            new Set(
              userSource.achievements
                .map((item) => sanitizeText(item, 40))
                .filter((id) => ACHIEVEMENTS.some((achievement) => achievement.id === id))
            )
          )
        : [],
      onboardingComplete: userSource.onboardingComplete === true,
      lastWorkoutDate: /^\d{4}-\d{2}-\d{2}$/.test(String(userSource.lastWorkoutDate || "")) ? String(userSource.lastWorkoutDate) : ""
    };
  }

  function sanitizeWorkoutPlan(planSource) {
    if (!isPlainObject(planSource)) return null;

    const title = sanitizeText(planSource.title, 64);
    const createdAt = clampNumber(planSource.createdAt, 0, 4102444800000, Date.now());
    const expiresAt = clampNumber(planSource.expiresAt, createdAt, 4102444800000, createdAt + 28 * 24 * 60 * 60 * 1000);
    const difficulty = ["easy", "medium", "hard", "custom"].includes(planSource.difficulty)
      ? planSource.difficulty
      : "medium";
    const exercises = Array.isArray(planSource.exercises)
      ? planSource.exercises.map(sanitizeExercise).filter(Boolean).slice(0, MAX_EXERCISES_PER_WORKOUT)
      : [];

    if (!exercises.length) return null;

    const completeCount = exercises.filter((exercise) => exercise.completed).length;
    const completion = Math.round((completeCount / exercises.length) * 100);

    return {
      id: sanitizeText(planSource.id, 90) || `plan_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      title: title || "Workout Plan",
      createdAt,
      expiresAt,
      aiGenerated: planSource.aiGenerated === true,
      manual: planSource.manual === true,
      difficulty,
      progressiveStep: clampNumber(planSource.progressiveStep, 0, 10000, 0),
      notes: sanitizeText(planSource.notes, 220),
      exercises,
      completion,
      rewardClaimed: planSource.rewardClaimed === true
    };
  }

  function sanitizeExercise(exerciseSource) {
    if (!isPlainObject(exerciseSource)) return null;

    const name = sanitizeText(exerciseSource.name, 60);
    if (!name) return null;

    const reps = sanitizeText(exerciseSource.reps, 18) || "10";
    const image = sanitizeExerciseImage(exerciseSource.image, name);

    return {
      id: sanitizeText(exerciseSource.id, 90) || `ex_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      name,
      sets: clampNumber(exerciseSource.sets, 1, 10, 3),
      reps,
      rest: clampNumber(exerciseSource.rest, 15, 300, 60),
      image,
      completed: exerciseSource.completed === true
    };
  }

  function sanitizeExerciseImage(imageValue, fallbackName) {
    const image = String(imageValue || "");
    if (image.startsWith("data:image/")) return image.slice(0, 250000);
    if (image.startsWith("https://") || image.startsWith("./")) return image.slice(0, 2048);
    return exerciseImageDataUri(fallbackName);
  }

  function sanitizeNotification(notificationSource) {
    if (!isPlainObject(notificationSource)) return null;
    const message = sanitizeText(notificationSource.message, 180);
    if (!message) return null;

    return {
      id: sanitizeText(notificationSource.id, 90) || `n_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      message,
      type: ["info", "success", "warn", "error"].includes(notificationSource.type) ? notificationSource.type : "info",
      read: notificationSource.read === true,
      timestamp: clampNumber(notificationSource.timestamp, 0, 4102444800000, Date.now())
    };
  }

  function sanitizeFakeUser(fakeSource) {
    if (!isPlainObject(fakeSource)) return null;
    const name = sanitizeText(fakeSource.name, 50);
    if (!name) return null;
    const xp = clampNumber(fakeSource.xp, 0, 100000000, 0);
    return {
      id: sanitizeText(fakeSource.id, 60) || `fake_${Math.floor(Math.random() * 1000000)}`,
      name,
      xp,
      rank: resolveLevelFromXp(xp).rank
    };
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function updateUserRankInfoFromObject(userObj) {
    const info = resolveLevelFromXp(userObj.xp || 0);
    userObj.level = info.level;
    userObj.rank = info.rank;
    userObj.xpIntoLevel = info.xpIntoLevel;
    userObj.xpNeededThisLevel = info.xpNeededThisLevel;
  }

  function ensureFakeUsers() {
    if (!state.fakeUsers || !state.fakeUsers.length) {
      state.fakeUsers = generateFakeUsers();
    }
  }

  function generateFakeUsers() {
    const names = [
      "Kai Jordan",
      "Luna Verdi",
      "Noah Blaze",
      "Ari Stone",
      "Mia Torres",
      "Leo Knox",
      "Emma Rhea",
      "Axel Park",
      "Nina Frost",
      "Rico Hale",
      "Sana Reed",
      "Theo Dawn",
      "Zara Quinn",
      "Milo Voss",
      "Iris Lane"
    ];

    return names.map((name, index) => {
      const xp = 450 + index * 260 + Math.floor(Math.random() * 550);
      return {
        id: `fake_${index + 1}`,
        name,
        xp,
        rank: resolveLevelFromXp(xp).rank
      };
    });
  }

  // -----------------------------
  // Utility helpers
  // -----------------------------
  function getPrimaryWorkout() {
    const active = state.workouts.find((plan) => Date.now() <= plan.expiresAt);
    return active || state.workouts[0] || null;
  }

  function getEquipmentOptions(location) {
    if (location === "Home") return ["dumbbells", "barbell", "bands", "none"];
    if (location === "Gym") return ["full gym", "limited gym"];
    return ["pull-up bars", "parallel bars", "none"];
  }

  function matchesEquipment(exercise, location, equipment) {
    const eq = equipment.toLowerCase();
    const exerciseEq = exercise.equipment.map((item) => item.toLowerCase());

    if (exerciseEq.includes(eq)) return true;

    if (location === "Gym") {
      if (eq === "full gym") {
        return (
          exerciseEq.includes("full gym") ||
          exerciseEq.includes("limited gym") ||
          exerciseEq.includes("barbell") ||
          exerciseEq.includes("dumbbells") ||
          exerciseEq.includes("bands")
        );
      }
      if (eq === "limited gym") {
        return (
          exerciseEq.includes("limited gym") ||
          exerciseEq.includes("dumbbells") ||
          exerciseEq.includes("bands") ||
          exerciseEq.includes("none")
        );
      }
    }

    if (location === "Park") {
      if (eq === "pull-up bars") return exerciseEq.includes("pull-up bars") || exerciseEq.includes("park");
      if (eq === "parallel bars") return exerciseEq.includes("parallel bars") || exerciseEq.includes("park");
      if (eq === "none") return exerciseEq.includes("none") || exerciseEq.includes("park");
    }

    if (location === "Home") {
      if (eq === "none") return exerciseEq.includes("none");
      return exerciseEq.includes(eq) || exerciseEq.includes("none");
    }

    return false;
  }

  function repRangeForGoal(goal, difficulty, progressionStep) {
    const overload = Math.floor(progressionStep / 3);

    if (goal === "Increase strength") {
      const low = Math.max(3, 6 - overload);
      const high = Math.max(low + 1, 8 - overload);
      return `${low}-${high}`;
    }

    if (goal === "Lose weight") {
      const low = 12 + overload;
      const high = 18 + overload;
      return `${low}-${high}`;
    }

    // Build muscle
    const low = 8 + Math.floor(overload / 2);
    const high = 12 + Math.floor(overload / 2);

    if (difficulty === "easy") return `${Math.max(8, low - 2)}-${Math.max(10, high - 2)}`;
    if (difficulty === "hard") return `${low + 1}-${high + 1}`;

    return `${low}-${high}`;
  }

  function restForGoal(goal, difficulty) {
    if (goal === "Increase strength") {
      return difficulty === "hard" ? 120 : 90;
    }
    if (goal === "Lose weight") {
      return difficulty === "easy" ? 45 : 35;
    }
    return difficulty === "hard" ? 75 : 60;
  }

  function pickRandomUnique(array, amount) {
    const copy = [...array];
    const picked = [];

    while (copy.length > 0 && picked.length < amount) {
      const index = Math.floor(Math.random() * copy.length);
      picked.push(copy[index]);
      copy.splice(index, 1);
    }

    return picked;
  }

  function renderOptions(options, selected) {
    return options
      .map((option) => `<option value="${escapeHtml(option)}" ${option === selected ? "selected" : ""}>${escapeHtml(option)}</option>`)
      .join("");
  }

  function renderInjuryCheckbox(value, selectedSet) {
    const label = value.charAt(0).toUpperCase() + value.slice(1);
    return `
      <label class="secondary-btn" style="display:flex;align-items:center;gap:8px;justify-content:flex-start;min-height:44px;">
        <input type="checkbox" name="injuries" value="${value}" ${selectedSet.has(value) ? "checked" : ""} />
        <span>${label}</span>
      </label>
    `;
  }

  function valueOf(id) {
    const el = document.getElementById(id);
    return el ? sanitizeText(el.value, 120) : "";
  }

  function getCharacterForm() {
    if (!state.user) return "lean";

    const weightDelta = Math.abs((state.user.weight || 0) - (state.user.startWeight || state.user.weight || 0));
    const score =
      state.user.workoutsCompleted * 1.35 + state.user.level * 1.7 + state.user.streak * 1.1 + weightDelta * 0.35;

    if (score < 16) return "lean";
    if (score < 36) return "fit";
    if (score < 62) return "strong";
    return "elite";
  }

  function exerciseImageDataUri(exerciseName) {
    const safeName = escapeHtml(exerciseName);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='140'>
      <defs>
        <linearGradient id='g' x1='0' x2='1' y1='0' y2='1'>
          <stop offset='0%' stop-color='#00b8ff'/>
          <stop offset='100%' stop-color='#2be4bb'/>
        </linearGradient>
      </defs>
      <rect width='240' height='140' rx='12' fill='url(#g)'/>
      <rect x='10' y='10' width='220' height='120' rx='10' fill='rgba(0,0,0,0.18)'/>
      <text x='18' y='54' fill='white' font-size='15' font-family='Arial, sans-serif' font-weight='700'>${safeName}</text>
      <text x='18' y='84' fill='white' font-size='12' font-family='Arial, sans-serif'>RYB Exercise</text>
    </svg>`;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function isoDate(offsetDays = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return date.toISOString().slice(0, 10);
  }

  function formatDate(timestamp) {
    const locale = state.settings.language === "it" ? "it-IT" : "en-US";
    return new Date(timestamp).toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function formatDateTime(timestamp) {
    const locale = state.settings.language === "it" ? "it-IT" : "en-US";
    return new Date(timestamp).toLocaleString(locale, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function t(key, lang = state.settings.language) {
    const pack = TRANSLATIONS[lang] || TRANSLATIONS.en;
    return pack[key] || TRANSLATIONS.en[key] || key;
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // Silent failure keeps app functional even where SW cannot register.
    });
  }
})();
