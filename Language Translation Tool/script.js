// Select all required DOM elements
const inputText = document.getElementById("input-text");
const outputText = document.getElementById("output-text");
const sourceLang = document.getElementById("source-lang");
const targetLang = document.getElementById("target-lang");
const translateBtn = document.getElementById("translate-btn");
const swapBtn = document.getElementById("swap-btn");
const copyBtn = document.getElementById("copy-btn");
const clearBtn = document.getElementById("clear-btn");
const speakInputBtn = document.getElementById("speak-input-btn");
const speakOutputBtn = document.getElementById("speak-output-btn");
const charCount = document.getElementById("char-count");
const statusMsg = document.getElementById("status-msg");
const errorBox = document.getElementById("error-box");
const btnText = document.getElementById("btn-text");
const spinner = document.getElementById("spinner");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history-btn");

const HISTORY_STORAGE_KEY = "ai_translator_history_v1";
const MAX_HISTORY_ITEMS = 10;

// RTL language codes and script classes
const RTL_CONFIG = {
    "ur-PK": "rtl-urdu",
    "ar-SA": "rtl-arabic"
};

// Detect RTL characters as a fallback when Auto Detect is active
function hasRtlCharacters(text) {
    return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
}

// Apply direction, alignment, and font class to a textarea
function applyTextDirection(element, langCode, textSample = "") {
    element.classList.remove("rtl-urdu", "rtl-arabic");

    let rtlClass = RTL_CONFIG[langCode] || null;
    if (!rtlClass && langCode === "autodetect" && hasRtlCharacters(textSample)) {
        rtlClass = "rtl-arabic";
    }

    if (rtlClass) {
        element.dir = "rtl";
        element.style.textAlign = "right";
        element.classList.add(rtlClass);
    } else {
        element.dir = "ltr";
        element.style.textAlign = "left";
    }
}

// Load saved history from localStorage
function loadHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

// Persist history to localStorage
function saveHistory(items) {
    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
    } catch {
        // Ignore storage quota errors
    }
}

// Add a new entry to the top of history (deduplicated)
function addToHistory(entry) {
    const current = loadHistory().filter(
        (item) =>
            !(
                item.source === entry.source &&
                item.target === entry.target &&
                item.input.toLowerCase() === entry.input.toLowerCase()
            )
    );

    const updated = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);
    saveHistory(updated);
    renderHistory();
}

// Render history cards in the DOM
function renderHistory() {
    const items = loadHistory();
    historyList.innerHTML = "";
    clearHistoryBtn.disabled = items.length === 0;

    if (items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "history-empty";
        empty.textContent = "No translations saved yet. Translate text to build your history.";
        historyList.appendChild(empty);
        return;
    }

    items.forEach((item) => {
        const card = document.createElement("div");
        card.className = "history-item";
        card.title = "Click to restore this translation";

        const meta = document.createElement("div");
        meta.className = "history-meta";
        meta.textContent = `${item.sourceLabel} → ${item.targetLabel}`;

        const inputLine = document.createElement("div");
        inputLine.className = "history-text";
        inputLine.textContent = item.input;
        if (RTL_CONFIG[item.source] || (item.source === "autodetect" && hasRtlCharacters(item.input))) {
            inputLine.dir = "rtl";
            inputLine.style.textAlign = "right";
            inputLine.classList.add(RTL_CONFIG[item.source] || "rtl-arabic");
        }

        const outputLine = document.createElement("div");
        outputLine.className = "history-translation";
        outputLine.textContent = item.output;
        if (RTL_CONFIG[item.target]) {
            outputLine.dir = "rtl";
            outputLine.style.textAlign = "right";
            outputLine.classList.add(RTL_CONFIG[item.target]);
        }

        card.append(meta, inputLine, outputLine);

        card.addEventListener("click", () => {
            sourceLang.value = item.source;
            targetLang.value = item.target;
            inputText.value = item.input;
            outputText.value = item.output;
            charCount.textContent = `${inputText.value.length} / 500`;
            applyTextDirection(inputText, sourceLang.value, inputText.value);
            applyTextDirection(outputText, targetLang.value, outputText.value);
            hideError();
            statusMsg.textContent = "Restored from history";
            setTimeout(() => (statusMsg.textContent = ""), 2000);
        });

        historyList.appendChild(card);
    });
}

// Update character counter and RTL auto-detection as user types
inputText.addEventListener("input", () => {
    const length = inputText.value.length;
    charCount.textContent = `${length} / 500`;
    applyTextDirection(inputText, sourceLang.value, inputText.value);
    hideError();
});

// React to language selector changes
sourceLang.addEventListener("change", () => {
    applyTextDirection(inputText, sourceLang.value, inputText.value);
    hideError();
});

targetLang.addEventListener("change", () => {
    applyTextDirection(outputText, targetLang.value, outputText.value);
    hideError();
});

// Show error message helper function
function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}

// Hide error message helper function
function hideError() {
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
}

// Toggle loading state on the Translate button
function setLoading(isLoading) {
    if (isLoading) {
        translateBtn.disabled = true;
        btnText.textContent = "Translating...";
        spinner.classList.remove("hidden");
        statusMsg.textContent = "Connecting to AI API...";
    } else {
        translateBtn.disabled = false;
        btnText.textContent = "Translate Text";
        spinner.classList.add("hidden");
    }
}

// Main translation function using MyMemory API
async function translateText() {
    const text = inputText.value.trim();
    const from = sourceLang.value;
    const to = targetLang.value;

    hideError();

    if (!text) {
        showError("Please enter some text to translate.");
        return;
    }

    if (from === to) {
        showError("Source and target languages cannot be the same.");
        return;
    }

    setLoading(true);
    outputText.value = "";

    const apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;

    try {
        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error("Network error. Please try again later.");
        }

        const data = await response.json();

        if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
            const translated = data.responseData.translatedText;
            outputText.value = translated;
            applyTextDirection(outputText, to, translated);

            addToHistory({
                source: from,
                target: to,
                sourceLabel: sourceLang.options[sourceLang.selectedIndex].text,
                targetLabel: targetLang.options[targetLang.selectedIndex].text,
                input: text,
                output: translated,
                timestamp: Date.now()
            });

            statusMsg.textContent = "Translation complete!";
            setTimeout(() => (statusMsg.textContent = ""), 3000);
        } else {
            throw new Error(data.responseDetails || "Could not translate text. Try another language pair.");
        }
    } catch (error) {
        showError(`Error: ${error.message}`);
        statusMsg.textContent = "";
    } finally {
        setLoading(false);
    }
}

// Translate button click event
translateBtn.addEventListener("click", translateText);

// Swap Languages button
swapBtn.addEventListener("click", () => {
    if (sourceLang.value === "autodetect") {
        showError("Cannot swap when 'Auto Detect' is selected. Choose a source language first.");
        return;
    }

    hideError();

    const tempLang = sourceLang.value;
    sourceLang.value = targetLang.value;
    targetLang.value = tempLang;

    const tempText = inputText.value;
    inputText.value = outputText.value;
    outputText.value = tempText;

    charCount.textContent = `${inputText.value.length} / 500`;
    applyTextDirection(inputText, sourceLang.value, inputText.value);
    applyTextDirection(outputText, targetLang.value, outputText.value);
});

// Copy Translation button
copyBtn.addEventListener("click", () => {
    const text = outputText.value.trim();
    if (!text) {
        showError("Nothing to copy yet!");
        return;
    }

    navigator.clipboard.writeText(text).then(() => {
        statusMsg.textContent = "Copied to clipboard!";
        setTimeout(() => (statusMsg.textContent = ""), 2500);
    }).catch(() => {
        showError("Failed to copy text.");
    });
});

// Clear input/output button
clearBtn.addEventListener("click", () => {
    inputText.value = "";
    outputText.value = "";
    charCount.textContent = "0 / 500";
    statusMsg.textContent = "";
    applyTextDirection(inputText, sourceLang.value, "");
    applyTextDirection(outputText, targetLang.value, "");
    hideError();
});

// Clear history button
clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    renderHistory();
});

// Text-to-Speech helper function (Web Speech API)
function speakText(text, langCode) {
    if (!text.trim()) {
        showError("No text available to read aloud.");
        return;
    }

    if (!("speechSynthesis" in window)) {
        showError("Text-to-speech is not supported in your browser.");
        return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (langCode !== "autodetect") {
        utterance.lang = langCode;
    }
    window.speechSynthesis.speak(utterance);
}

speakInputBtn.addEventListener("click", () => speakText(inputText.value, sourceLang.value));
speakOutputBtn.addEventListener("click", () => speakText(outputText.value, targetLang.value));

// Initialize directions and history on page load
applyTextDirection(inputText, sourceLang.value, inputText.value);
applyTextDirection(outputText, targetLang.value, outputText.value);
renderHistory();