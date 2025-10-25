const sentences = [
  "The quick brown fox jumps over the lazy dog.",
  "Typing tests help improve speed and accuracy.",
  "JavaScript makes websites dynamic and interactive.",
  "Consistent practice builds better typing habits.",
  "Learning to type faster can save valuable time.",
  "Front-end developers love working with HTML, CSS, and JavaScript.",
  "React and Vue are powerful tools for building modern web apps.",
  "Typing is a skill that improves with consistent effort."
];

const typingBox = document.getElementById("typingBox");
const typingContainer = document.getElementById("typingContainer");
const timerEl = document.getElementById("timer");
const wpmEl = document.getElementById("wpm");
const accEl = document.getElementById("accuracy");
const restartBtn = document.getElementById("restart");
const toggleBtn = document.getElementById("toggleTheme");
const timeSelect = document.getElementById("timeSelect");

const modal = document.getElementById("resultModal");
const closeModal = document.getElementById("closeModal");
const finalTime = document.getElementById("finalTime");
const finalWPM = document.getElementById("finalWPM");
const finalAccuracy = document.getElementById("finalAccuracy");

// --- Shuffle + cycle logic ---
let shuffledSentences = [];
let currentIndex = 0;

function shuffleArray(array) {
  return array.sort(() => Math.random() - 0.5);
}

function getNextSentence() {
  if (shuffledSentences.length === 0 || currentIndex >= shuffledSentences.length) {
    shuffledSentences = shuffleArray([...sentences]);
    currentIndex = 0;
  }
  return shuffledSentences[currentIndex++];
}

// --- Typing test variables ---
let currentWordIndex = 0;
let currentCharIndex = 0;
let timer = 0;
let started = false;
let timerInterval;
let correctChars = 0;
let totalTyped = 0;
let finished = false;
let duration = parseInt(timeSelect.value);

// --- Format seconds as mm:ss ---
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}s` : `${secs}s`;
}

// --- Add sentence to typing box ---
function addSentence() {
  const sentence = getNextSentence();
  const wordList = sentence.split(" ").map(word => word.split(""));
  wordList.forEach((chars, i) => {
    const wordSpan = document.createElement("span");
    wordSpan.classList.add("word");
    chars.forEach(char => {
      const charSpan = document.createElement("span");
      charSpan.textContent = char;
      charSpan.classList.add("pending");
      wordSpan.appendChild(charSpan);
    });
    typingBox.appendChild(wordSpan);

    if (i < wordList.length - 1) {
      const space = document.createElement("span");
      space.textContent = " ";
      space.classList.add("pending");
      typingBox.appendChild(space);
    }
  });

  const endSpace = document.createElement("span");
  endSpace.textContent = " ";
  typingBox.appendChild(endSpace);
}

// --- Load text ---
function loadText() {
  typingBox.innerHTML = "";
  addSentence();
  addSentence(); // preload
  currentWordIndex = 0;
  currentCharIndex = 0;
  started = false;
  finished = false;
  timer = duration;
  correctChars = 0;
  totalTyped = 0;
  typingBox.style.transform = "translateY(0)";
  updateStats();
  setActive();
}

// --- Set active word ---
function setActive() {
  document.querySelectorAll(".word span").forEach(span => span.classList.remove("active"));
  const activeWord = typingBox.querySelectorAll(".word")[currentWordIndex];
  if (activeWord) activeWord.children[currentCharIndex]?.classList.add("active");
}

// --- Update stats ---
function updateStats() {
  timerEl.textContent = formatTime(timer); // 👈 format applied here
  const minutes = (duration - timer) / 60;
  const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
  const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;
  wpmEl.textContent = wpm;
  accEl.textContent = accuracy;
}

// --- Finish test ---
function finishTest() {
  clearInterval(timerInterval);
  finished = true;
  typingBox.blur();
  updateStats();

  finalTime.textContent = formatTime(duration - timer); // 👈 final formatted time
  finalWPM.textContent = wpmEl.textContent;
  finalAccuracy.textContent = accEl.textContent;
  modal.style.display = "flex";
}

// --- Typing logic ---
typingBox.addEventListener("keydown", e => {
  if (finished) return;

  if (!started) {
    started = true;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      timer--;
      updateStats();
      if (timer <= 0) finishTest();
    }, 1000);
  }

  const wordsList = typingBox.querySelectorAll(".word");
  let activeWord = wordsList[currentWordIndex];
  if (!activeWord) return;
  const chars = activeWord.children;

  if (e.key.length === 1 && e.key !== " ") {
    totalTyped++;
    if (currentCharIndex < chars.length) {
      const currentChar = chars[currentCharIndex];
      currentChar.classList.remove("pending");
      if (e.key === currentChar.textContent) {
        currentChar.classList.add("correct");
        correctChars++;
      } else {
        currentChar.classList.add("wrong");
      }
      currentChar.classList.remove("active");
      currentCharIndex++;
      if (currentCharIndex < chars.length) {
        chars[currentCharIndex].classList.add("active");
      }
    }
  } else if (e.key === "Backspace") {
    e.preventDefault();
    if (currentCharIndex > 0) {
      currentCharIndex--;
      const currentChar = chars[currentCharIndex];
      currentChar.classList.remove("correct", "wrong");
      currentChar.classList.add("pending");
    } else if (currentWordIndex > 0) {
      currentWordIndex--;
      const prevWord = wordsList[currentWordIndex];
      currentCharIndex = prevWord.children.length - 1;
    }
    setActive();
  } else if (e.key === " ") {
    e.preventDefault();
    if (currentCharIndex === chars.length) {
      currentWordIndex++;
      currentCharIndex = 0;

      if (currentWordIndex >= wordsList.length - 5) {
        addSentence();
      }

      const boxBottom = typingBox.getBoundingClientRect().bottom;
      const containerBottom = typingContainer.getBoundingClientRect().bottom;
      if (boxBottom > containerBottom - 20) {
        const currentY = parseFloat(typingBox.style.transform.replace("translateY(", "").replace("px)", "")) || 0;
        typingBox.style.transform = `translateY(${currentY - 32}px)`;
      }

      setActive();
    }
  }

  updateStats();
});

// --- Buttons ---
restartBtn.addEventListener("click", () => {
  clearInterval(timerInterval);
  modal.style.display = "none";
  duration = parseInt(timeSelect.value);
  loadText();
  typingBox.focus();
});

closeModal.addEventListener("click", () => {
  modal.style.display = "none";
  duration = parseInt(timeSelect.value);
  loadText();
  typingBox.focus();
});

// --- Theme toggle ---
toggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  toggleBtn.textContent = isDark ? "☀️ Light" : "🌙 Dark";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark");
  toggleBtn.textContent = "☀️ Light";
}

// --- Time select ---
timeSelect.addEventListener("change", () => {
  clearInterval(timerInterval);
  duration = parseInt(timeSelect.value);
  loadText();
  typingBox.focus();
});

// --- Init ---
window.onload = () => {
  duration = parseInt(timeSelect.value);
  loadText();
  typingBox.focus();
};
