(() => {
  const CUSTOM_QUOTES_KEY = "daily-muse.custom-quotes.v1";

  const DEFAULT_QUOTES = [
    // Motivational
    {
      text: "The secret of getting ahead is getting started.",
      author: "Mark Twain",
      category: "Motivational"
    },
    {
      text: "It always seems impossible until it's done.",
      author: "Nelson Mandela",
      category: "Motivational"
    },
    {
      text: "Don't watch the clock; do what it does. Keep going.",
      author: "Sam Levenson",
      category: "Motivational"
    },
    {
      text: "Success is the sum of small efforts, repeated day in and day out.",
      author: "Robert Collier",
      category: "Motivational"
    },
    {
      text: "Action is the foundational key to all success.",
      author: "Pablo Picasso",
      category: "Motivational"
    },
    {
      text: "Hardships often prepare ordinary people for an extraordinary destiny.",
      author: "C.S. Lewis",
      category: "Motivational"
    },
    {
      text: "You miss 100% of the shots you don't take.",
      author: "Wayne Gretzky",
      category: "Motivational"
    },
    {
      text: "Start where you are. Use what you have. Do what you can.",
      author: "Arthur Ashe",
      category: "Motivational"
    },
    {
      text: "Discipline is the bridge between goals and accomplishment.",
      author: "Jim Rohn",
      category: "Motivational"
    },
    {
      text: "Do something today that your future self will thank you for.",
      author: "Sean Patrick Flanery",
      category: "Motivational"
    },
    {
      text: "Small progress is still progress. Keep moving forward.",
      author: "Anonymous",
      category: "Motivational"
    },
    {
      text: "Opportunities don't happen. You create them.",
      author: "Chris Grosser",
      category: "Motivational"
    },

    // Inspirational
    {
      text: "In the middle of every difficulty lies opportunity.",
      author: "Albert Einstein",
      category: "Inspirational"
    },
    {
      text: "Be the change that you wish to see in the world.",
      author: "Mahatma Gandhi",
      category: "Inspirational"
    },
    {
      text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.",
      author: "Ralph Waldo Emerson",
      category: "Inspirational"
    },
    {
      text: "The future belongs to those who believe in the beauty of their dreams.",
      author: "Eleanor Roosevelt",
      category: "Inspirational"
    },
    {
      text: "Keep your face always toward the sunshine—and shadows will fall behind you.",
      author: "Walt Whitman",
      category: "Inspirational"
    },
    {
      text: "Act as if what you do makes a difference. It does.",
      author: "William James",
      category: "Inspirational"
    },
    {
      text: "Happiness is not something ready-made. It comes from your own actions.",
      author: "Dalai Lama",
      category: "Inspirational"
    },
    {
      text: "Turn your wounds into wisdom.",
      author: "Oprah Winfrey",
      category: "Inspirational"
    },
    {
      text: "Nothing is impossible, the word itself says 'I'm possible'!",
      author: "Audrey Hepburn",
      category: "Inspirational"
    },
    {
      text: "Believe you can and you're halfway there.",
      author: "Theodore Roosevelt",
      category: "Inspirational"
    },
    {
      text: "The only limit to our realization of tomorrow will be our doubts of today.",
      author: "Franklin D. Roosevelt",
      category: "Inspirational"
    },
    {
      text: "Stay hungry, stay foolish.",
      author: "Steve Jobs",
      category: "Inspirational"
    },

    // Educational
    {
      text: "Education is the most powerful weapon which you can use to change the world.",
      author: "Nelson Mandela",
      category: "Educational"
    },
    {
      text: "Tell me and I forget. Teach me and I remember. Involve me and I learn.",
      author: "Benjamin Franklin",
      category: "Educational"
    },
    {
      text: "Live as if you were to die tomorrow. Learn as if you were to live forever.",
      author: "Mahatma Gandhi",
      category: "Educational"
    },
    {
      text: "The beautiful thing about learning is that nobody can take it away from you.",
      author: "B.B. King",
      category: "Educational"
    },
    {
      text: "An investment in knowledge pays the best interest.",
      author: "Benjamin Franklin",
      category: "Educational"
    },
    {
      text: "Education is not the filling of a pail, but the lighting of a fire.",
      author: "William Butler Yeats",
      category: "Educational"
    },
    {
      text: "The expert in anything was once a beginner.",
      author: "Helen Hayes",
      category: "Educational"
    },
    {
      text: "Curiosity is the wick in the candle of learning.",
      author: "William Arthur Ward",
      category: "Educational"
    },
    {
      text: "Wisdom is not a product of schooling but of the lifelong attempt to acquire it.",
      author: "Albert Einstein",
      category: "Educational"
    },
    {
      text: "Mistakes are proof that you are trying.",
      author: "Jennifer Lim",
      category: "Educational"
    },
    {
      text: "Reading is to the mind what exercise is to the body.",
      author: "Joseph Addison",
      category: "Educational"
    },
    {
      text: "Knowing is not enough; we must apply. Willing is not enough; we must do.",
      author: "Johann Wolfgang von Goethe",
      category: "Educational"
    }
  ];

  const quoteContentEl = document.getElementById("quoteContent");
  const quoteCategoryEl = document.getElementById("quoteCategory");
  const customQuoteBadgeEl = document.getElementById("customQuoteBadge");
  const quoteTextEl = document.getElementById("quoteText");
  const quoteAuthorEl = document.getElementById("quoteAuthor");
  const newQuoteBtn = document.getElementById("newQuoteBtn");
  const copyQuoteBtn = document.getElementById("copyQuoteBtn");
  const copyBtnLabelEl = document.getElementById("copyBtnLabel");
  const openAddQuoteBtn = document.getElementById("openAddQuoteBtn");
  const deleteCustomQuoteBtn = document.getElementById("deleteCustomQuoteBtn");
  const quotePoolCountEl = document.getElementById("quotePoolCount");

  const addQuoteBackdropEl = document.getElementById("addQuoteBackdrop");
  const closeAddModalBtn = document.getElementById("closeAddModalBtn");
  const cancelAddModalBtn = document.getElementById("cancelAddModalBtn");
  const addQuoteFormEl = document.getElementById("addQuoteForm");
  const newQuoteTextInputEl = document.getElementById("newQuoteTextInput");
  const newQuoteAuthorInputEl = document.getElementById("newQuoteAuthorInput");
  const newQuoteCategoryInputEl = document.getElementById("newQuoteCategoryInput");
  const addQuoteErrorEl = document.getElementById("addQuoteError");
  const toastEl = document.getElementById("toast");

  let customQuotes = loadCustomQuotes();
  let quotes = [...DEFAULT_QUOTES, ...customQuotes];
  let currentIndex = -1;
  let transitionTimer = null;
  let copyTimer = null;
  let toastTimer = null;

  function loadCustomQuotes() {
    try {
      const raw = localStorage.getItem(CUSTOM_QUOTES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.text === "string" && typeof item.author === "string")
        .map((item) => ({
          id: typeof item.id === "string" ? item.id : createId(),
          text: item.text.trim(),
          author: item.author.trim(),
          category: typeof item.category === "string" && item.category.trim() ? item.category.trim() : "Personal",
          isCustom: true
        }))
        .filter((item) => item.text && item.author);
    } catch {
      return [];
    }
  }

  function saveCustomQuotes() {
    try {
      localStorage.setItem(CUSTOM_QUOTES_KEY, JSON.stringify(customQuotes));
    } catch {
      // Ignore storage quota errors
    }
  }

  function createId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "custom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
  }

  function refreshPool() {
    quotes = [...DEFAULT_QUOTES, ...customQuotes];
    quotePoolCountEl.textContent = `${quotes.length} quotes`;
  }

  function getRandomIndex() {
    if (quotes.length <= 1) return 0;
    let nextIndex;
    do {
      nextIndex = Math.floor(Math.random() * quotes.length);
    } while (nextIndex === currentIndex);
    return nextIndex;
  }

  function renderQuote(index) {
    const quote = quotes[index];
    if (!quote) return;
    currentIndex = index;
    quoteCategoryEl.textContent = quote.category;
    quoteTextEl.textContent = quote.text;
    quoteAuthorEl.textContent = quote.author;

    const isCustom = Boolean(quote.isCustom);
    customQuoteBadgeEl.classList.toggle("hidden", !isCustom);
    deleteCustomQuoteBtn.classList.toggle("hidden", !isCustom);
  }

  function showNewQuote(animate = true, forcedIndex = null) {
    const nextIndex = forcedIndex !== null ? forcedIndex : getRandomIndex();

    if (!animate) {
      renderQuote(nextIndex);
      return;
    }

    if (transitionTimer) {
      clearTimeout(transitionTimer);
    }

    quoteContentEl.classList.add("is-transitioning");
    transitionTimer = setTimeout(() => {
      renderQuote(nextIndex);
      quoteContentEl.classList.remove("is-transitioning");
    }, 180);
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 2400);
  }

  function openAddModal() {
    addQuoteErrorEl.classList.add("hidden");
    newQuoteTextInputEl.value = "";
    newQuoteAuthorInputEl.value = "";
    newQuoteCategoryInputEl.value = "Motivational";
    addQuoteBackdropEl.classList.remove("hidden");
    newQuoteTextInputEl.focus();
  }

  function closeAddModal() {
    addQuoteBackdropEl.classList.add("hidden");
  }

  function handleAddQuoteSubmit(event) {
    event.preventDefault();
    const text = newQuoteTextInputEl.value.trim();
    const author = newQuoteAuthorInputEl.value.trim();
    const category = newQuoteCategoryInputEl.value || "Personal";

    if (!text || !author) {
      addQuoteErrorEl.textContent = "Please enter both the quote text and the author's name.";
      addQuoteErrorEl.classList.remove("hidden");
      return;
    }

    const newQuote = {
      id: createId(),
      text,
      author,
      category,
      isCustom: true
    };

    customQuotes.push(newQuote);
    saveCustomQuotes();
    refreshPool();
    closeAddModal();
    showNewQuote(true, quotes.length - 1);
    showToast("Quote added!");
  }

  function deleteCurrentCustomQuote() {
    const current = quotes[currentIndex];
    if (!current || !current.isCustom) return;

    customQuotes = customQuotes.filter((q) => q.id !== current.id);
    saveCustomQuotes();
    refreshPool();
    currentIndex = -1;
    showNewQuote(true);
    showToast("Custom quote deleted.");
  }

  async function copyCurrentQuote() {
    if (currentIndex < 0) return;
    const quote = quotes[currentIndex];
    const formatted = `"${quote.text}" — ${quote.author}`;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(formatted);
      } else {
        const temp = document.createElement("textarea");
        temp.value = formatted;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }

      copyBtnLabelEl.textContent = "Copied!";
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtnLabelEl.textContent = "Copy";
      }, 1800);
    } catch {
      copyBtnLabelEl.textContent = "Failed";
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtnLabelEl.textContent = "Copy";
      }, 1800);
    }
  }

  newQuoteBtn.addEventListener("click", () => showNewQuote(true));
  copyQuoteBtn.addEventListener("click", copyCurrentQuote);
  openAddQuoteBtn.addEventListener("click", openAddModal);
  deleteCustomQuoteBtn.addEventListener("click", deleteCurrentCustomQuote);

  closeAddModalBtn.addEventListener("click", closeAddModal);
  cancelAddModalBtn.addEventListener("click", closeAddModal);
  addQuoteBackdropEl.addEventListener("click", (event) => {
    if (event.target === addQuoteBackdropEl) closeAddModal();
  });
  addQuoteFormEl.addEventListener("submit", handleAddQuoteSubmit);

  document.addEventListener("keydown", (event) => {
    const modalOpen = !addQuoteBackdropEl.classList.contains("hidden");
    if (event.key === "Escape" && modalOpen) {
      closeAddModal();
      return;
    }

    const activeTag = document.activeElement?.tagName;
    if (modalOpen || activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") {
      return;
    }

    if (event.key === " " && document.activeElement !== newQuoteBtn && document.activeElement !== copyQuoteBtn && document.activeElement !== openAddQuoteBtn) {
      event.preventDefault();
      showNewQuote(true);
    } else if (event.key.toLowerCase() === "n") {
      showNewQuote(true);
    }
  });

  // Display a random quote immediately on page load / refresh
  refreshPool();
  showNewQuote(false);
})();
