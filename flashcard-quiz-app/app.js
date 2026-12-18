(() => {
  const STORAGE_KEY = "flashcard-quiz-app.cards.v1";
  const THEME_STORAGE_KEY = "flashcard-quiz-app.theme.v1";
  const QUIZ_SCORE_KEY = "flashcard-quiz-app.last-quiz.v1";

  const VALID_COLORS = ["indigo", "emerald", "rose", "amber", "violet", "cyan"];
  const VALID_THEMES = ["indigo", "sunset", "emerald", "violet"];

  const SAMPLE_CARDS = [
    {
      id: "sample-1",
      question: "What does HTTP stand for?",
      answer: "HyperText Transfer Protocol — the foundation of data communication on the Web.",
      distractors: [
        "Hyperlink Text Transmission Process",
        "High Transfer Text Program",
        "Host Terminal Transport Protocol"
      ],
      category: "Web Dev",
      color: "indigo",
      mastered: false
    },
    {
      id: "sample-2",
      question: "What is spaced repetition?",
      answer: "A learning technique that reviews material at increasing intervals to strengthen long-term memory.",
      distractors: [
        "Reading notes continuously in one long session without breaks",
        "Memorizing only the first letter of each paragraph",
        "Testing yourself once right before an exam and never again"
      ],
      category: "Study Skills",
      color: "emerald",
      mastered: true
    },
    {
      id: "sample-3",
      question: "What is the time complexity of binary search on a sorted array?",
      answer: "O(log n), because the search interval is halved on every comparison.",
      distractors: [
        "O(n^2), because every element is compared with all others",
        "O(1), because it always checks a single index",
        "O(n log n), because it sorts the array on each lookup"
      ],
      category: "Algorithms",
      color: "violet",
      mastered: false
    },
    {
      id: "sample-4",
      question: "In CSS, what is the difference between margin and padding?",
      answer: "Padding is space inside an element's border; margin is space outside the border separating neighboring elements.",
      distractors: [
        "Margin adds color to text while padding changes the font size",
        "Padding only works on flexbox containers while margin only works on tables",
        "Margin is always inside the border and padding is outside the border"
      ],
      category: "Web Dev",
      color: "cyan",
      mastered: false
    },
    {
      id: "sample-5",
      question: "Which planet in our solar system has the most moons?",
      answer: "Saturn, with over 140 confirmed moons.",
      distractors: [
        "Mars, with 2 confirmed moons",
        "Venus, with zero moons",
        "Mercury, the closest planet to the Sun"
      ],
      category: "Science",
      color: "amber",
      mastered: false
    },
    {
      id: "sample-6",
      question: "What is the powerhouse organelle of a eukaryotic cell?",
      answer: "Mitochondria — it produces most of the cell's supply of ATP energy.",
      distractors: [
        "Ribosome — responsible for protein synthesis",
        "Golgi Apparatus — packages and ships proteins",
        "Lysosome — breaks down cellular waste"
      ],
      category: "Science",
      color: "rose",
      mastered: false
    }
  ];

  // State
  let cards = loadCards();
  let activeView = "home";
  let studyCategory = "all";
  let studyIndex = 0;
  let isFlipped = false;

  let manageSearch = "";
  let manageCategory = "all";

  let createColor = "indigo";
  let editColor = "indigo";
  let editingCardId = null;

  let quizMode = "mcq"; // "mcq" | "typed"
  let quizDeck = [];
  let quizIndex = 0;
  let quizCorrect = 0;
  let quizMissed = 0;
  let quizAnswered = false;
  let quizWasCorrect = false;
  let quizCurrentOptions = [];
  let quizSelectedOption = null;
  let quizTypedValue = "";
  let lastQuizScore = loadLastQuizScore();

  let lastDeleted = null;
  let toastTimer = null;

  // DOM References
  const navTabs = Array.from(document.querySelectorAll(".nav-tab"));
  const viewSections = {
    home: document.getElementById("view-home"),
    study: document.getElementById("view-study"),
    quiz: document.getElementById("view-quiz"),
    create: document.getElementById("view-create"),
    manage: document.getElementById("view-manage")
  };

  const brandHomeBtn = document.getElementById("brandHomeBtn");
  const navTotalCountEl = document.getElementById("navTotalCount");
  const themeDots = Array.from(document.querySelectorAll(".theme-dot"));

  // Home Elements
  const heroStudyBtn = document.getElementById("heroStudyBtn");
  const heroQuizBtn = document.getElementById("heroQuizBtn");
  const heroCreateBtn = document.getElementById("heroCreateBtn");
  const statTotalCardsEl = document.getElementById("statTotalCards");
  const statMasteredCardsEl = document.getElementById("statMasteredCards");
  const statTopicsCountEl = document.getElementById("statTopicsCount");
  const statLastQuizEl = document.getElementById("statLastQuiz");
  const featureTiles = Array.from(document.querySelectorAll(".feature-tile"));

  // Study Elements
  const studyCategoryFilterEl = document.getElementById("studyCategoryFilter");
  const shuffleBtn = document.getElementById("shuffleBtn");
  const studyQuickAddBtn = document.getElementById("studyQuickAddBtn");
  const studyProgressWrapEl = document.getElementById("studyProgressWrap");
  const cardCounterEl = document.getElementById("cardCounter");
  const studyCardCategoryEl = document.getElementById("studyCardCategory");
  const cardSideBadgeEl = document.getElementById("cardSideBadge");
  const progressTrackEl = document.getElementById("progressTrack");
  const progressFillEl = document.getElementById("progressFill");
  const cardViewportEl = document.getElementById("cardViewport");
  const flashcardEl = document.getElementById("flashcard");
  const questionTextEl = document.getElementById("questionText");
  const answerTextEl = document.getElementById("answerText");
  const editCurrentFrontBtn = document.getElementById("editCurrentFrontBtn");
  const deleteCurrentFrontBtn = document.getElementById("deleteCurrentFrontBtn");
  const editCurrentBackBtn = document.getElementById("editCurrentBackBtn");
  const deleteCurrentBackBtn = document.getElementById("deleteCurrentBackBtn");
  const studyEmptyStateEl = document.getElementById("studyEmptyState");
  const emptyAddBtn = document.getElementById("emptyAddBtn");
  const loadSamplesBtn = document.getElementById("loadSamplesBtn");
  const controlsBarEl = document.getElementById("controlsBar");
  const prevBtn = document.getElementById("prevBtn");
  const showAnswerBtn = document.getElementById("showAnswerBtn");
  const nextBtn = document.getElementById("nextBtn");
  const confidenceBarEl = document.getElementById("confidenceBar");
  const markLearningBtn = document.getElementById("markLearningBtn");
  const markMasteredBtn = document.getElementById("markMasteredBtn");
  const keyboardHintEl = document.getElementById("keyboardHint");

  // Quiz Elements
  const quizModeMcqBtn = document.getElementById("quizModeMcqBtn");
  const quizModeTypedBtn = document.getElementById("quizModeTypedBtn");
  const restartQuizBtn = document.getElementById("restartQuizBtn");
  const quizActiveWrapEl = document.getElementById("quizActiveWrap");
  const quizSummaryWrapEl = document.getElementById("quizSummaryWrap");
  const quizEmptyStateEl = document.getElementById("quizEmptyState");
  const quizCounterEl = document.getElementById("quizCounter");
  const quizCorrectCountEl = document.getElementById("quizCorrectCount");
  const quizMissedCountEl = document.getElementById("quizMissedCount");
  const quizProgressFillEl = document.getElementById("quizProgressFill");
  const quizCardEl = document.getElementById("quizCard");
  const quizCardCategoryEl = document.getElementById("quizCardCategory");
  const quizCardStatusEl = document.getElementById("quizCardStatus");
  const quizQuestionTextEl = document.getElementById("quizQuestionText");
  const quizMcqAreaEl = document.getElementById("quizMcqArea");
  const quizOptionsListEl = document.getElementById("quizOptionsList");
  const quizTypedAreaEl = document.getElementById("quizTypedArea");
  const quizAnswerInputEl = document.getElementById("quizAnswerInput");
  const quizSkipTypedBtn = document.getElementById("quizSkipTypedBtn");
  const quizFeedbackBannerEl = document.getElementById("quizFeedbackBanner");
  const quizAnswerRevealEl = document.getElementById("quizAnswerReveal");
  const quizUserSubmittedWrapEl = document.getElementById("quizUserSubmittedWrap");
  const quizUserAnswerTextEl = document.getElementById("quizUserAnswerText");
  const quizAnswerTextEl = document.getElementById("quizAnswerText");
  const quizNextRowEl = document.getElementById("quizNextRow");
  const quizOverrideCorrectBtn = document.getElementById("quizOverrideCorrectBtn");
  const quizNextBtn = document.getElementById("quizNextBtn");
  const quizFinalPctEl = document.getElementById("quizFinalPct");
  const quizSummaryTextEl = document.getElementById("quizSummaryText");
  const quizRetakeBtn = document.getElementById("quizRetakeBtn");
  const quizBackStudyBtn = document.getElementById("quizBackStudyBtn");
  const quizGoCreateBtn = document.getElementById("quizGoCreateBtn");

  // Create Studio Elements
  const createCardFormEl = document.getElementById("createCardForm");
  const createQuestionInputEl = document.getElementById("createQuestionInput");
  const createAnswerInputEl = document.getElementById("createAnswerInput");
  const createCategoryInputEl = document.getElementById("createCategoryInput");
  const createDistractorsInputEl = document.getElementById("createDistractorsInput");
  const createColorSwatchesEl = document.getElementById("createColorSwatches");
  const createFormErrorEl = document.getElementById("createFormError");
  const createClearBtn = document.getElementById("createClearBtn");
  const livePreviewCardEl = document.getElementById("livePreviewCard");
  const previewCategoryEl = document.getElementById("previewCategory");
  const previewQuestionEl = document.getElementById("previewQuestion");
  const previewAnswerEl = document.getElementById("previewAnswer");

  // Manage Elements
  const resetDeckBtn = document.getElementById("resetDeckBtn");
  const manageAddBtn = document.getElementById("manageAddBtn");
  const manageSearchInputEl = document.getElementById("manageSearchInput");
  const manageCategoryChipsEl = document.getElementById("manageCategoryChips");
  const deckGridEl = document.getElementById("deckGrid");

  // Edit Modal Elements
  const editModalBackdropEl = document.getElementById("editModalBackdrop");
  const closeEditModalBtn = document.getElementById("closeEditModalBtn");
  const cancelEditModalBtn = document.getElementById("cancelEditModalBtn");
  const editCardFormEl = document.getElementById("editCardForm");
  const editQuestionInputEl = document.getElementById("editQuestionInput");
  const editAnswerInputEl = document.getElementById("editAnswerInput");
  const editCategoryInputEl = document.getElementById("editCategoryInput");
  const editDistractorsInputEl = document.getElementById("editDistractorsInput");
  const editColorSwatchesEl = document.getElementById("editColorSwatches");
  const editFormErrorEl = document.getElementById("editFormError");

  // Toast
  const toastEl = document.getElementById("toast");
  const toastMessageEl = document.getElementById("toastMessage");
  const toastUndoBtn = document.getElementById("toastUndoBtn");

  // ==================== STORAGE & HELPERS ====================
  function normalizeCard(item, idx = 0) {
    const color = VALID_COLORS.includes(item?.color)
      ? item.color
      : VALID_COLORS[idx % VALID_COLORS.length];
    const category =
      typeof item?.category === "string" && item.category.trim()
        ? item.category.trim()
        : "General";
    const distractors = Array.isArray(item?.distractors)
      ? item.distractors.map((d) => String(d).trim()).filter(Boolean)
      : [];
    return {
      id: typeof item?.id === "string" && item.id ? item.id : createId(),
      question: typeof item?.question === "string" ? item.question : "",
      answer: typeof item?.answer === "string" ? item.answer : "",
      distractors,
      category,
      color,
      mastered: Boolean(item?.mastered)
    };
  }

  function parseDistractors(raw) {
    return String(raw || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function loadCards() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return SAMPLE_CARDS.map((c, i) => normalizeCard(c, i));
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return SAMPLE_CARDS.map((c, i) => normalizeCard(c, i));
      return parsed
        .filter((item) => item && typeof item.question === "string" && typeof item.answer === "string")
        .map((item, i) => normalizeCard(item, i));
    } catch {
      return SAMPLE_CARDS.map((c, i) => normalizeCard(c, i));
    }
  }

  function saveCards() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // Ignore storage errors
    }
  }

  function loadLastQuizScore() {
    try {
      return localStorage.getItem(QUIZ_SCORE_KEY);
    } catch {
      return null;
    }
  }

  function saveLastQuizScore(scoreText) {
    lastQuizScore = scoreText;
    try {
      localStorage.setItem(QUIZ_SCORE_KEY, scoreText);
    } catch {
      // Ignore
    }
  }

  function applyTheme(theme) {
    const chosen = VALID_THEMES.includes(theme) ? theme : "indigo";
    document.documentElement.setAttribute("data-theme", chosen);
    themeDots.forEach((dot) => {
      dot.classList.toggle("is-selected", dot.dataset.themeChoice === chosen);
    });
    try {
      localStorage.setItem(THEME_STORAGE_KEY, chosen);
    } catch {
      // Ignore
    }
  }

  function initTheme() {
    let saved = "indigo";
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY) || "indigo";
    } catch {
      saved = "indigo";
    }
    applyTheme(saved);
  }

  function createId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "card-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  }

  function getCategories() {
    const set = new Set();
    cards.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  function setAccentClass(el, color) {
    VALID_COLORS.forEach((c) => el.classList.remove(`accent-${c}`));
    const chosen = VALID_COLORS.includes(color) ? color : "indigo";
    el.classList.add(`accent-${chosen}`);
  }

  // ==================== NAVIGATION ====================
  function switchView(viewName) {
    if (!viewSections[viewName]) return;
    activeView = viewName;

    Object.entries(viewSections).forEach(([key, section]) => {
      section.classList.toggle("hidden", key !== viewName);
    });

    navTabs.forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.nav === viewName);
    });

    if (viewName === "quiz" && quizDeck.length === 0 && cards.length > 0) {
      startQuiz();
    } else {
      renderAll();
    }
  }

  // ==================== STUDY LOGIC ====================
  function getStudyDeck() {
    if (studyCategory === "all") return cards;
    return cards.filter((c) => c.category === studyCategory);
  }

  function renderStudy() {
    const categories = getCategories();
    if (studyCategory !== "all" && !categories.includes(studyCategory)) {
      studyCategory = "all";
    }

    studyCategoryFilterEl.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = `All Categories (${cards.length})`;
    studyCategoryFilterEl.appendChild(allOpt);
    categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      studyCategoryFilterEl.appendChild(opt);
    });
    studyCategoryFilterEl.value = studyCategory;

    const deck = getStudyDeck();
    const hasCards = deck.length > 0;

    studyProgressWrapEl.classList.toggle("hidden", !hasCards);
    cardViewportEl.classList.toggle("hidden", !hasCards);
    controlsBarEl.classList.toggle("hidden", !hasCards);
    confidenceBarEl.classList.toggle("hidden", !hasCards);
    keyboardHintEl.classList.toggle("hidden", !hasCards);
    studyEmptyStateEl.classList.toggle("hidden", hasCards);
    shuffleBtn.disabled = cards.length < 2;

    if (!hasCards) return;

    if (studyIndex < 0) studyIndex = 0;
    if (studyIndex >= deck.length) studyIndex = deck.length - 1;

    const card = deck[studyIndex];
    setAccentClass(flashcardEl, card.color);
    questionTextEl.textContent = card.question;
    answerTextEl.textContent = card.answer;
    studyCardCategoryEl.textContent = card.category;

    flashcardEl.classList.toggle("is-flipped", isFlipped);
    showAnswerBtn.textContent = isFlipped ? "Hide Answer" : "Show Answer";
    cardSideBadgeEl.textContent = isFlipped ? "Answer" : "Question";
    cardSideBadgeEl.classList.toggle("is-answer", isFlipped);

    const pos = studyIndex + 1;
    const total = deck.length;
    const pct = Math.round((pos / total) * 100);
    cardCounterEl.textContent = `Card ${pos} of ${total}`;
    progressFillEl.style.width = `${pct}%`;
    progressTrackEl.setAttribute("aria-valuenow", String(pct));

    prevBtn.disabled = studyIndex === 0;
    nextBtn.disabled = studyIndex === total - 1;
  }

  function toggleFlip() {
    const deck = getStudyDeck();
    if (deck.length === 0) return;
    isFlipped = !isFlipped;
    renderStudy();
  }

  function goToPrev() {
    if (studyIndex > 0) {
      studyIndex -= 1;
      isFlipped = false;
      renderStudy();
    }
  }

  function goToNext() {
    const deck = getStudyDeck();
    if (studyIndex < deck.length - 1) {
      studyIndex += 1;
      isFlipped = false;
      renderStudy();
    }
  }

  function shuffleDeck() {
    if (cards.length < 2) return;
    for (let i = cards.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    studyIndex = 0;
    isFlipped = false;
    saveCards();
    renderAll();
    showToast("Deck shuffled!");
  }

  function markConfidence(mastered) {
    const deck = getStudyDeck();
    const current = deck[studyIndex];
    if (!current) return;
    current.mastered = mastered;
    saveCards();
    renderOverviewStats();
    renderManage();
    showToast(mastered ? "Marked as Got It!" : "Marked for extra practice.");
    if (studyIndex < deck.length - 1) {
      goToNext();
    }
  }

  // ==================== QUIZ LOGIC ====================
  function shuffleList(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildMcqOptions(card) {
    const options = [card.answer];
    const seen = new Set([card.answer.trim().toLowerCase()]);

    const addIfUnique = (text) => {
      const clean = String(text || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!seen.has(key) && options.length < 4) {
        seen.add(key);
        options.push(clean);
      }
    };

    if (Array.isArray(card.distractors)) {
      card.distractors.forEach(addIfUnique);
    }

    const otherAnswers = shuffleList(
      cards.filter((c) => c.id !== card.id).map((c) => c.answer)
    );
    otherAnswers.forEach(addIfUnique);

    const fallbacks = [
      "None of the above",
      "All of the above",
      "Not specified in this deck"
    ];
    fallbacks.forEach(addIfUnique);

    return shuffleList(options);
  }

  function normalizeTextForCompare(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isTypedAnswerCorrect(typed, expected) {
    const cleanTyped = normalizeTextForCompare(typed);
    if (!cleanTyped) return false;

    const fullExpected = normalizeTextForCompare(expected);
    if (cleanTyped === fullExpected) return true;

    const primarySegment = String(expected || "").split(/[—\-:(]/)[0];
    const cleanPrimary = normalizeTextForCompare(primarySegment);
    if (cleanPrimary && cleanTyped === cleanPrimary) return true;

    return false;
  }

  function prepareCurrentQuizQuestion() {
    quizAnswered = false;
    quizWasCorrect = false;
    quizSelectedOption = null;
    quizTypedValue = "";
    quizAnswerInputEl.value = "";

    if (quizIndex < quizDeck.length) {
      quizCurrentOptions = buildMcqOptions(quizDeck[quizIndex]);
    } else {
      quizCurrentOptions = [];
    }
  }

  function setQuizMode(mode) {
    quizMode = mode === "typed" ? "typed" : "mcq";
    quizModeMcqBtn.classList.toggle("is-active", quizMode === "mcq");
    quizModeTypedBtn.classList.toggle("is-active", quizMode === "typed");
    if (!quizAnswered && quizIndex < quizDeck.length) {
      renderQuiz();
      if (quizMode === "typed") {
        quizAnswerInputEl.focus();
      }
    } else {
      startQuiz();
    }
  }

  function startQuiz() {
    if (cards.length === 0) {
      quizDeck = [];
      renderQuiz();
      return;
    }
    quizDeck = shuffleList(cards.map((c) => ({ ...c })));
    quizIndex = 0;
    quizCorrect = 0;
    quizMissed = 0;
    prepareCurrentQuizQuestion();
    renderQuiz();
  }

  function renderQuiz() {
    const hasCards = cards.length > 0;
    quizEmptyStateEl.classList.toggle("hidden", hasCards);
    quizModeMcqBtn.classList.toggle("is-active", quizMode === "mcq");
    quizModeTypedBtn.classList.toggle("is-active", quizMode === "typed");

    if (!hasCards) {
      quizActiveWrapEl.classList.add("hidden");
      quizSummaryWrapEl.classList.add("hidden");
      return;
    }

    if (quizDeck.length === 0) {
      startQuiz();
      return;
    }

    const finished = quizIndex >= quizDeck.length;
    quizActiveWrapEl.classList.toggle("hidden", finished);
    quizSummaryWrapEl.classList.toggle("hidden", !finished);

    if (finished) {
      const total = quizDeck.length;
      const pct = Math.round((quizCorrect / total) * 100);
      quizFinalPctEl.textContent = `${pct}%`;
      quizSummaryTextEl.textContent = `You answered ${quizCorrect} out of ${total} flashcards correctly.`;
      saveLastQuizScore(`${pct}%`);
      renderOverviewStats();
      return;
    }

    const card = quizDeck[quizIndex];
    setAccentClass(quizCardEl, card.color);
    quizCounterEl.textContent = `Question ${quizIndex + 1} of ${quizDeck.length}`;
    quizCorrectCountEl.textContent = String(quizCorrect);
    quizMissedCountEl.textContent = String(quizMissed);

    const pct = Math.round((quizIndex / quizDeck.length) * 100);
    quizProgressFillEl.style.width = `${pct}%`;

    quizCardCategoryEl.textContent = card.category;
    quizCardStatusEl.textContent = quizAnswered
      ? quizWasCorrect
        ? "Correct"
        : "Needs Practice"
      : quizMode === "mcq"
        ? "Multiple Choice"
        : "Type Answer";
    quizCardStatusEl.classList.toggle("is-answer", quizAnswered && quizWasCorrect);
    quizQuestionTextEl.textContent = card.question;

    const isMcq = quizMode === "mcq";
    quizMcqAreaEl.classList.toggle("hidden", !isMcq);
    quizTypedAreaEl.classList.toggle("hidden", isMcq);

    if (isMcq) {
      renderMcqOptions(card);
    }

    quizFeedbackBannerEl.classList.toggle("hidden", !quizAnswered);
    quizAnswerRevealEl.classList.toggle("hidden", !quizAnswered);
    quizNextRowEl.classList.toggle("hidden", !quizAnswered);

    if (quizAnswered) {
      quizFeedbackBannerEl.className =
        "quiz-feedback " + (quizWasCorrect ? "is-correct" : "is-wrong");
      quizFeedbackBannerEl.textContent = quizWasCorrect
        ? "Correct! Great job."
        : "Not quite — review the correct answer below.";

      const showTypedUser = !isMcq && quizTypedValue.trim().length > 0;
      quizUserSubmittedWrapEl.classList.toggle("hidden", !showTypedUser);
      quizUserAnswerTextEl.textContent = quizTypedValue;
      quizAnswerTextEl.textContent = card.answer;

      quizOverrideCorrectBtn.classList.toggle("hidden", isMcq || quizWasCorrect);
      quizNextBtn.textContent =
        quizIndex === quizDeck.length - 1 ? "Finish Quiz →" : "Next Question →";
    }
  }

  function renderMcqOptions(card) {
    quizOptionsListEl.innerHTML = "";
    const letters = ["A", "B", "C", "D"];

    quizCurrentOptions.forEach((optionText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mcq-option";
      btn.disabled = quizAnswered;

      if (quizAnswered) {
        if (optionText === card.answer) {
          btn.classList.add("is-correct");
        } else if (optionText === quizSelectedOption) {
          btn.classList.add("is-wrong");
        }
      }

      const letterSpan = document.createElement("span");
      letterSpan.className = "mcq-letter";
      letterSpan.textContent = letters[idx] || String(idx + 1);

      const textSpan = document.createElement("span");
      textSpan.className = "mcq-option-text";
      textSpan.textContent = optionText;

      btn.appendChild(letterSpan);
      btn.appendChild(textSpan);

      btn.addEventListener("click", () => handleMcqChoice(optionText));
      quizOptionsListEl.appendChild(btn);
    });
  }

  function recordQuizOutcome(card, isCorrect) {
    quizAnswered = true;
    quizWasCorrect = isCorrect;

    if (isCorrect) quizCorrect += 1;
    else quizMissed += 1;

    const target = cards.find((c) => c.id === card.id);
    if (target) {
      target.mastered = isCorrect;
      saveCards();
    }
  }

  function handleMcqChoice(chosenOption) {
    if (quizAnswered || quizIndex >= quizDeck.length) return;
    const card = quizDeck[quizIndex];
    quizSelectedOption = chosenOption;
    recordQuizOutcome(card, chosenOption === card.answer);
    renderAll();
  }

  function handleTypedSubmit(event) {
    event.preventDefault();
    if (quizAnswered || quizIndex >= quizDeck.length) return;
    const card = quizDeck[quizIndex];
    const typed = quizAnswerInputEl.value.trim();
    if (!typed) {
      quizAnswerInputEl.focus();
      showToast("Please type an answer or click Show Answer.");
      return;
    }
    quizTypedValue = typed;
    recordQuizOutcome(card, isTypedAnswerCorrect(typed, card.answer));
    renderAll();
  }

  function handleSkipTyped() {
    if (quizAnswered || quizIndex >= quizDeck.length) return;
    const card = quizDeck[quizIndex];
    quizTypedValue = quizAnswerInputEl.value.trim();
    recordQuizOutcome(card, false);
    renderAll();
  }

  function overrideTypedAsCorrect() {
    if (!quizAnswered || quizWasCorrect || quizIndex >= quizDeck.length) return;
    const card = quizDeck[quizIndex];
    quizWasCorrect = true;
    quizCorrect += 1;
    quizMissed = Math.max(0, quizMissed - 1);
    const target = cards.find((c) => c.id === card.id);
    if (target) {
      target.mastered = true;
      saveCards();
    }
    renderAll();
    showToast("Counted as correct!");
  }

  function advanceQuizQuestion() {
    if (!quizAnswered) return;
    quizIndex += 1;
    prepareCurrentQuizQuestion();
    renderAll();
  }

  // ==================== CREATE STUDIO LOGIC ====================
  function updateLivePreview() {
    const q = createQuestionInputEl.value.trim();
    const a = createAnswerInputEl.value.trim();
    const cat = createCategoryInputEl.value.trim() || "General";

    previewQuestionEl.textContent = q || "Your question will appear here...";
    previewAnswerEl.textContent = a || "Your answer will appear here...";
    previewCategoryEl.textContent = cat;
    setAccentClass(livePreviewCardEl, createColor);
  }

  function selectSwatch(container, chosenColor) {
    Array.from(container.querySelectorAll(".swatch")).forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.color === chosenColor);
    });
  }

  function handleCreateSubmit(event) {
    event.preventDefault();
    const question = createQuestionInputEl.value.trim();
    const answer = createAnswerInputEl.value.trim();
    const category = createCategoryInputEl.value.trim() || "General";

    if (!question || !answer) {
      createFormErrorEl.textContent = "Please enter both a question and an answer.";
      createFormErrorEl.classList.remove("hidden");
      return;
    }

    createFormErrorEl.classList.add("hidden");
    const newCard = {
      id: createId(),
      question,
      answer,
      distractors: parseDistractors(createDistractorsInputEl.value),
      category,
      color: createColor,
      mastered: false
    };

    cards.push(newCard);
    studyCategory = "all";
    studyIndex = cards.length - 1;
    isFlipped = false;
    saveCards();

    createQuestionInputEl.value = "";
    createAnswerInputEl.value = "";
    createDistractorsInputEl.value = "";
    updateLivePreview();
    renderAll();
    showToast("New flashcard saved!");
  }

  // ==================== MANAGE LIBRARY LOGIC ====================
  function renderManage() {
    const categories = getCategories();
    if (manageCategory !== "all" && !categories.includes(manageCategory)) {
      manageCategory = "all";
    }

    manageCategoryChipsEl.innerHTML = "";
    const allChip = document.createElement("button");
    allChip.type = "button";
    allChip.className = "filter-chip" + (manageCategory === "all" ? " is-active" : "");
    allChip.textContent = `All (${cards.length})`;
    allChip.addEventListener("click", () => {
      manageCategory = "all";
      renderManage();
    });
    manageCategoryChipsEl.appendChild(allChip);

    categories.forEach((cat) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "filter-chip" + (manageCategory === cat ? " is-active" : "");
      chip.textContent = cat;
      chip.addEventListener("click", () => {
        manageCategory = cat;
        renderManage();
      });
      manageCategoryChipsEl.appendChild(chip);
    });

    const query = manageSearchInputEl.value.trim().toLowerCase();
    const filtered = cards.filter((c) => {
      const catOk = manageCategory === "all" || c.category === manageCategory;
      const textOk =
        !query ||
        c.question.toLowerCase().includes(query) ||
        c.answer.toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query);
      return catOk && textOk;
    });

    deckGridEl.innerHTML = "";

    if (filtered.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "empty-state";
      emptyBox.innerHTML =
        "<h3>No matching flashcards</h3><p>Try a different search term or create a new flashcard.</p>";
      deckGridEl.appendChild(emptyBox);
      return;
    }

    filtered.forEach((card) => {
      const article = document.createElement("article");
      article.className = `library-card accent-${card.color}`;

      const top = document.createElement("div");
      const meta = document.createElement("div");
      meta.className = "library-card-meta";

      const catChip = document.createElement("span");
      catChip.className = "category-chip";
      catChip.textContent = card.category;

      const mastery = document.createElement("span");
      mastery.className = "mastery-tag " + (card.mastered ? "is-mastered" : "is-learning");
      mastery.textContent = card.mastered ? "Got It" : "Learning";

      meta.appendChild(catChip);
      meta.appendChild(mastery);

      const qEl = document.createElement("h3");
      qEl.className = "library-card-q";
      qEl.textContent = card.question;

      const aEl = document.createElement("p");
      aEl.className = "library-card-a";
      aEl.textContent = card.answer;

      top.appendChild(meta);
      top.appendChild(qEl);
      top.appendChild(aEl);

      const actions = document.createElement("div");
      actions.className = "library-card-actions";

      const studyBtn = document.createElement("button");
      studyBtn.type = "button";
      studyBtn.className = "btn btn-soft";
      studyBtn.textContent = "Study";
      studyBtn.addEventListener("click", () => {
        studyCategory = "all";
        studyIndex = cards.findIndex((c) => c.id === card.id);
        isFlipped = false;
        switchView("study");
      });

      const rightBtns = document.createElement("div");
      rightBtns.className = "library-card-actions-right";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "icon-btn";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => openEditModal(card.id));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "icon-btn icon-btn-danger";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => deleteCardById(card.id));

      rightBtns.appendChild(editBtn);
      rightBtns.appendChild(delBtn);

      actions.appendChild(studyBtn);
      actions.appendChild(rightBtns);

      article.appendChild(top);
      article.appendChild(actions);
      deckGridEl.appendChild(article);
    });
  }

  // ==================== EDIT & DELETE ====================
  function openEditModal(cardId) {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;
    editingCardId = card.id;
    editQuestionInputEl.value = card.question;
    editAnswerInputEl.value = card.answer;
    editCategoryInputEl.value = card.category;
    editDistractorsInputEl.value = Array.isArray(card.distractors)
      ? card.distractors.join(", ")
      : "";
    editColor = card.color || "indigo";
    selectSwatch(editColorSwatchesEl, editColor);
    editFormErrorEl.classList.add("hidden");
    editModalBackdropEl.classList.remove("hidden");
    editQuestionInputEl.focus();
  }

  function closeEditModal() {
    editModalBackdropEl.classList.add("hidden");
    editingCardId = null;
  }

  function handleEditSubmit(event) {
    event.preventDefault();
    const question = editQuestionInputEl.value.trim();
    const answer = editAnswerInputEl.value.trim();
    const category = editCategoryInputEl.value.trim() || "General";

    if (!question || !answer) {
      editFormErrorEl.textContent = "Please fill in both the question and the answer.";
      editFormErrorEl.classList.remove("hidden");
      return;
    }

    const idx = cards.findIndex((c) => c.id === editingCardId);
    if (idx !== -1) {
      cards[idx] = {
        ...cards[idx],
        question,
        answer,
        distractors: parseDistractors(editDistractorsInputEl.value),
        category,
        color: editColor
      };
      saveCards();
      renderAll();
      showToast("Flashcard updated!");
    }
    closeEditModal();
  }

  function deleteCardById(cardId) {
    const idx = cards.findIndex((c) => c.id === cardId);
    if (idx === -1) return;

    const [removed] = cards.splice(idx, 1);
    lastDeleted = { card: removed, index: idx };

    if (studyIndex >= cards.length) {
      studyIndex = Math.max(0, cards.length - 1);
    } else if (idx < studyIndex) {
      studyIndex -= 1;
    }

    isFlipped = false;
    quizDeck = [];
    saveCards();
    renderAll();
    showToast("Flashcard deleted.", true);
  }

  function undoDelete() {
    if (!lastDeleted) return;
    const { card, index } = lastDeleted;
    const insertAt = Math.min(index, cards.length);
    cards.splice(insertAt, 0, card);
    studyIndex = insertAt;
    isFlipped = false;
    lastDeleted = null;
    saveCards();
    renderAll();
    hideToast();
  }

  function resetToSamples() {
    cards = SAMPLE_CARDS.map((c, i) => normalizeCard({ ...c, id: createId() }, i));
    studyCategory = "all";
    studyIndex = 0;
    isFlipped = false;
    quizDeck = [];
    lastDeleted = null;
    saveCards();
    renderAll();
    showToast("Colorful sample deck loaded!");
  }

  // ==================== OVERVIEW & GLOBAL RENDER ====================
  function renderOverviewStats() {
    const total = cards.length;
    const mastered = cards.filter((c) => c.mastered).length;
    const topics = getCategories().length;

    navTotalCountEl.textContent = String(total);
    statTotalCardsEl.textContent = String(total);
    statMasteredCardsEl.textContent = String(mastered);
    statTopicsCountEl.textContent = String(topics);
    statLastQuizEl.textContent = lastQuizScore || "--";
  }

  function renderAll() {
    renderOverviewStats();
    renderStudy();
    renderQuiz();
    renderManage();
  }

  // ==================== TOAST ====================
  function showToast(message, canUndo = false) {
    toastMessageEl.textContent = message;
    toastUndoBtn.classList.toggle("hidden", !canUndo);
    toastEl.classList.remove("hidden");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, canUndo ? 5000 : 2500);
  }

  function hideToast() {
    toastEl.classList.add("hidden");
    toastUndoBtn.classList.add("hidden");
    lastDeleted = null;
  }

  // ==================== EVENT LISTENERS ====================
  brandHomeBtn.addEventListener("click", () => switchView("home"));

  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.dataset.nav));
  });

  featureTiles.forEach((tile) => {
    tile.addEventListener("click", () => switchView(tile.dataset.go));
  });

  heroStudyBtn.addEventListener("click", () => switchView("study"));
  heroQuizBtn.addEventListener("click", () => {
    startQuiz();
    switchView("quiz");
  });
  heroCreateBtn.addEventListener("click", () => switchView("create"));

  themeDots.forEach((dot) => {
    dot.addEventListener("click", () => applyTheme(dot.dataset.themeChoice));
  });

  // Study Events
  studyCategoryFilterEl.addEventListener("change", () => {
    studyCategory = studyCategoryFilterEl.value;
    studyIndex = 0;
    isFlipped = false;
    renderStudy();
  });
  shuffleBtn.addEventListener("click", shuffleDeck);
  studyQuickAddBtn.addEventListener("click", () => switchView("create"));
  emptyAddBtn.addEventListener("click", () => switchView("create"));
  loadSamplesBtn.addEventListener("click", resetToSamples);

  showAnswerBtn.addEventListener("click", toggleFlip);
  prevBtn.addEventListener("click", goToPrev);
  nextBtn.addEventListener("click", goToNext);

  flashcardEl.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    toggleFlip();
  });
  flashcardEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      if (event.target.closest("button")) return;
      event.preventDefault();
      toggleFlip();
    }
  });

  editCurrentFrontBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const card = getStudyDeck()[studyIndex];
    if (card) openEditModal(card.id);
  });
  editCurrentBackBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const card = getStudyDeck()[studyIndex];
    if (card) openEditModal(card.id);
  });
  deleteCurrentFrontBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const card = getStudyDeck()[studyIndex];
    if (card) deleteCardById(card.id);
  });
  deleteCurrentBackBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const card = getStudyDeck()[studyIndex];
    if (card) deleteCardById(card.id);
  });

  markLearningBtn.addEventListener("click", () => markConfidence(false));
  markMasteredBtn.addEventListener("click", () => markConfidence(true));

  // Quiz Events
  quizModeMcqBtn.addEventListener("click", () => setQuizMode("mcq"));
  quizModeTypedBtn.addEventListener("click", () => setQuizMode("typed"));
  restartQuizBtn.addEventListener("click", startQuiz);
  quizRetakeBtn.addEventListener("click", startQuiz);
  quizBackStudyBtn.addEventListener("click", () => switchView("study"));
  quizGoCreateBtn.addEventListener("click", () => switchView("create"));
  quizTypedAreaEl.addEventListener("submit", handleTypedSubmit);
  quizSkipTypedBtn.addEventListener("click", handleSkipTyped);
  quizOverrideCorrectBtn.addEventListener("click", overrideTypedAsCorrect);
  quizNextBtn.addEventListener("click", advanceQuizQuestion);

  // Create Studio Events
  createQuestionInputEl.addEventListener("input", updateLivePreview);
  createAnswerInputEl.addEventListener("input", updateLivePreview);
  createCategoryInputEl.addEventListener("input", updateLivePreview);
  createColorSwatchesEl.addEventListener("click", (event) => {
    const swatch = event.target.closest(".swatch");
    if (!swatch) return;
    createColor = swatch.dataset.color;
    selectSwatch(createColorSwatchesEl, createColor);
    updateLivePreview();
  });
  createClearBtn.addEventListener("click", () => {
    createQuestionInputEl.value = "";
    createAnswerInputEl.value = "";
    createCategoryInputEl.value = "General";
    createDistractorsInputEl.value = "";
    createColor = "indigo";
    selectSwatch(createColorSwatchesEl, createColor);
    createFormErrorEl.classList.add("hidden");
    updateLivePreview();
  });
  createCardFormEl.addEventListener("submit", handleCreateSubmit);

  // Manage Events
  manageSearchInputEl.addEventListener("input", renderManage);
  resetDeckBtn.addEventListener("click", resetToSamples);
  manageAddBtn.addEventListener("click", () => switchView("create"));

  // Edit Modal Events
  editColorSwatchesEl.addEventListener("click", (event) => {
    const swatch = event.target.closest(".swatch");
    if (!swatch) return;
    editColor = swatch.dataset.color;
    selectSwatch(editColorSwatchesEl, editColor);
  });
  editCardFormEl.addEventListener("submit", handleEditSubmit);
  closeEditModalBtn.addEventListener("click", closeEditModal);
  cancelEditModalBtn.addEventListener("click", closeEditModal);
  editModalBackdropEl.addEventListener("click", (event) => {
    if (event.target === editModalBackdropEl) closeEditModal();
  });

  toastUndoBtn.addEventListener("click", undoDelete);

  // Keyboard Shortcuts
  document.addEventListener("keydown", (event) => {
    const modalOpen = !editModalBackdropEl.classList.contains("hidden");
    if (event.key === "Escape" && modalOpen) {
      closeEditModal();
      return;
    }

    const activeTag = document.activeElement?.tagName;
    if (modalOpen || activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") {
      return;
    }

    if (activeView === "study") {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
      } else if (event.key === " " && document.activeElement !== flashcardEl && document.activeElement?.tagName !== "BUTTON") {
        event.preventDefault();
        toggleFlip();
      }
    }
  });

  // Init
  initTheme();
  updateLivePreview();
  renderAll();
})();
