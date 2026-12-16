const CHORD_LIBRARY = {
  Cmaj7: {
    notes: ["C", "E", "G", "B"],
    root: "C",
    quality: "Major Seventh",
    suggestions: ["Amin", "Cadd9"],
  },
  Dmaj: {
    notes: ["D", "F#", "A"],
    root: "D",
    quality: "Major",
    suggestions: ["Gmaj", "Bmin"],
  },
  Emin: {
    notes: ["E", "G", "B"],
    root: "E",
    quality: "Minor",
    suggestions: ["Cmaj7", "Am7"],
  },
  Amaj: {
    notes: ["A", "C#", "E"],
    root: "A",
    quality: "Major",
    suggestions: ["Dmaj", "F#min"],
  },
  Amin: {
    notes: ["A", "C", "E"],
    root: "A",
    quality: "Minor",
    suggestions: ["Fmaj7", "Dmin7"],
  },
  Cadd9: {
    notes: ["C", "E", "G", "D"],
    root: "C",
    quality: "Major Add Ninth",
    suggestions: ["G6", "Amin7"],
  },
};

const historyStack = ["screen-01-home"];
let currentChord = "Cmaj7";
let selectedAudioFile = null;
let listeningTimer = null;

function showScreen(screenId, pushHistory = true) {
  document.querySelectorAll(".screen").forEach((el) => {
    el.classList.remove("active");
  });

  const target = document.getElementById(screenId);
  if (!target) return;

  target.classList.add("active");
  if (pushHistory && historyStack[historyStack.length - 1] !== screenId) {
    historyStack.push(screenId);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goBack() {
  if (listeningTimer) {
    clearTimeout(listeningTimer);
    listeningTimer = null;
  }

  if (historyStack.length > 1) {
    historyStack.pop();
    const previousScreen = historyStack[historyStack.length - 1];
    showScreen(previousScreen, false);
  } else {
    showScreen("screen-01-home", false);
  }
}

function setActiveChord(chordName) {
  if (!CHORD_LIBRARY[chordName]) return;
  currentChord = chordName;

  document.querySelectorAll("[data-chord-name]").forEach((el) => {
    el.textContent = chordName;
  });

  const info = CHORD_LIBRARY[chordName];
  const detailsName = document.getElementById("details-chord-name");
  const detailsRoot = document.getElementById("details-root");
  const detailsQuality = document.getElementById("details-quality");
  const notesGrid = document.getElementById("chord-notes-grid");
  const startingLabel = document.getElementById("starting-chord-label");
  const suggestionButtons = document.querySelectorAll(".suggestion-card");

  if (detailsName) detailsName.textContent = chordName;
  if (detailsRoot) detailsRoot.textContent = `chord root: ${info.root}`;
  if (detailsQuality)
    detailsQuality.textContent = `chord quality: ${info.quality}`;
  if (startingLabel) startingLabel.textContent = `starting chord: ${chordName}`;

  if (notesGrid) {
    notesGrid.innerHTML = info.notes
      .map((note) => `<div class="note-tile">${note}</div>`)
      .join("");
  }

  if (suggestionButtons.length >= 2) {
    suggestionButtons[0].textContent = info.suggestions[0];
    suggestionButtons[0].setAttribute("data-select-chord", info.suggestions[0]);
    suggestionButtons[1].textContent = info.suggestions[1];
    suggestionButtons[1].setAttribute("data-select-chord", info.suggestions[1]);
  }
}

document.addEventListener("click", (event) => {
  const backBtn = event.target.closest("[data-back]");
  if (backBtn) {
    goBack();
    return;
  }

  const chordBtn = event.target.closest("[data-select-chord]");
  if (chordBtn) {
    const pickedChord = chordBtn.getAttribute("data-select-chord");
    setActiveChord(pickedChord);
    showScreen("screen-04-details");
    return;
  }

  const navBtn = event.target.closest("[data-nav]");
  if (navBtn) {
    const destination = navBtn.getAttribute("data-nav");
    if (destination === "screen-01-home") {
      historyStack.length = 0;
      historyStack.push("screen-01-home");
    }
    showScreen(destination);
  }
});

const startListeningBtn = document.getElementById("start-listening-btn");
if (startListeningBtn) {
  startListeningBtn.addEventListener("click", () => {
    showScreen("screen-02-1-listening");
    if (listeningTimer) clearTimeout(listeningTimer);

    listeningTimer = setTimeout(() => {
      setActiveChord("Cmaj7");
      showScreen("screen-03-live-success");
    }, 1800);
  });
}

const simulateLiveErrorBtn = document.getElementById("simulate-live-error-btn");
if (simulateLiveErrorBtn) {
  simulateLiveErrorBtn.addEventListener("click", () => {
    showScreen("screen-02-2-live-error");
  });
}

const audioFileInput = document.getElementById("audio-file-input");
const selectedFileLabel = document.getElementById("selected-file-label");
const analyzeRecordingBtn = document.getElementById("analyze-recording-btn");

if (audioFileInput) {
  audioFileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const validExts = [".mp3", ".wav", ".flac"];
    const lowerName = file.name.toLowerCase();
    const isSupported = validExts.some((ext) => lowerName.endsWith(ext));

    if (!isSupported) {
      selectedAudioFile = null;
      showScreen("screen-05-2-incompatible");
      return;
    }

    selectedAudioFile = file;
    if (selectedFileLabel) {
      selectedFileLabel.textContent = file.name;
    }
  });
}

if (analyzeRecordingBtn) {
  analyzeRecordingBtn.addEventListener("click", () => {
    const fileNameEl = document.getElementById("result-file-name");
    const durationEl = document.getElementById("result-duration");

    if (!selectedAudioFile) {
      if (fileNameEl) fileNameEl.textContent = "your_recording.wav";
      if (durationEl) durationEl.textContent = "duration: 0:20s";
      showScreen("screen-06-recording-success");
      return;
    }

    if (fileNameEl) fileNameEl.textContent = selectedAudioFile.name;
    if (durationEl) durationEl.textContent = "duration: 0:20s";
    showScreen("screen-06-recording-success");
  });
}

setActiveChord("Cmaj7");
