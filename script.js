const sentences = [
  "The quick brown fox jumps over the lazy dog.",
  "Typing tests help improve speed and accuracy.",
  "JavaScript makes websites dynamic and interactive.",
  "Consistent practice builds better typing habits."
];

const typingBox = document.getElementById("typingBox");
const timerEl = document.getElementById("timer");
const wpmEl = document.getElementById("wpm");
const accEl = document.getElementById("accuracy");
const restartBtn = document.getElementById("restart");
const toggleBtn = document.getElementById("toggleTheme");

const modal = document.getElementById("resultModal");
const closeModal = document.getElementById("closeModal");
const finalTime = document.getElementById("finalTime");
const finalWPM = document.getElementById("finalWPM");
const finalAccuracy = document.getElementById("finalAccuracy");

let words = [];
let currentWordIndex = 0;
let currentCharIndex = 0;
let timer = 0;
let started = false;
let timerInterval;
let correctChars = 0;
let totalTyped = 0;
let finished = false;

function loadText() {
  typingBox.innerHTML = "";
  const sentence = sentences[Math.floor(Math.random() * sentences.length)];
  words = sentence.split(" ").map((word) => word.split(""));
  words.forEach((chars, i) => {
    const wordSpan = document.createElement("span");
    wordSpan.classList.add("word");
    chars.forEach((char) => {
      const charSpan = document.createElement("span");
      charSpan.textContent = char;
      wordSpan.appendChild(charSpan);
    });
    typingBox.appendChild(wordSpan);
    if (i < words.length - 1) {
      const spaceSpan = document.createElement("span");
      spaceSpan.textContent = " ";
      spaceSpan.classList.add("space");
      typingBox.appendChild(spaceSpan);
    }
  });

  currentWordIndex = 0;
  currentCharIndex = 0;
  started = false;
  finished = false;
  timer = 0;
  correctChars = 0;
  totalTyped = 0;
  updateStats();
  setActive();
}

function setActive() {
  document
    .querySelectorAll(".word span")
    .forEach((span) => span.classList.remove("active"));
  const activeWord = typingBox.querySelectorAll(".word")[currentWordIndex];
  if (activeWord) activeWord.children[currentCharIndex]?.classList.add("active");
}

function updateStats() {
  timerEl.textContent = timer;
  const minutes = timer / 60;
  const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
  const accuracy =
    totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 0;
  wpmEl.textContent = wpm;
  accEl.textContent = accuracy;
}

function finishTest() {
  clearInterval(timerInterval);
  finished = true;
  typingBox.blur();
  updateStats();

  finalTime.textContent = timer;
  finalWPM.textContent = wpmEl.textContent;
  finalAccuracy.textContent = accEl.textContent;

  modal.style.display = "flex";
}

typingBox.addEventListener("keydown", (e) => {
  if (finished) return; // disable after completion

  if (!started) {
    started = true;
    timerInterval = setInterval(() => {
      timer++;
      updateStats();
    }, 1000);
  }

  const wordsList = typingBox.querySelectorAll(".word");
  let activeWord = wordsList[currentWordIndex];
  if (!activeWord) return;
  const chars = activeWord.children;

  // Regular key (letters, punctuation, etc.)
  if (e.key.length === 1 && e.key !== " ") {
    totalTyped++;
    if (currentCharIndex < chars.length) {
      const currentChar = chars[currentCharIndex];
      if (e.key === currentChar.textContent) {
        currentChar.classList.add("correct");
        correctChars++;
      } else {
        currentChar.classList.add("wrong");
      }
      currentChar.classList.remove("active");
      currentCharIndex++;

      if (
        currentWordIndex === wordsList.length - 1 &&
        currentCharIndex === chars.length
      ) {
        finishTest();
        return;
      }

      if (currentCharIndex < chars.length) {
        chars[currentCharIndex].classList.add("active");
      }
    }
  }

  // Backspace
  else if (e.key === "Backspace") {
    e.preventDefault();
    if (currentCharIndex > 0) {
      currentCharIndex--;
    } else if (currentWordIndex > 0) {
      currentWordIndex--;
      const prevWord = wordsList[currentWordIndex];
      currentCharIndex = prevWord.children.length - 1;
    }

    const currentWord = wordsList[currentWordIndex];
    const currentChar = currentWord.children[currentCharIndex];
    if (currentChar) {
      if (currentChar.classList.contains("correct")) correctChars--;
      currentChar.classList.remove("correct", "wrong");
    }
    setActive();
  }

  // Space
  else if (e.key === " ") {
    e.preventDefault();
    if (currentCharIndex === chars.length) {
      currentWordIndex++;
      currentCharIndex = 0;

      if (currentWordIndex >= wordsList.length) {
        finishTest();
        return;
      }
      setActive();
    }
  }

  updateStats();
});

restartBtn.addEventListener("click", () => {
  clearInterval(timerInterval);
  modal.style.display = "none";
  loadText();
});

closeModal.addEventListener("click", () => {
  modal.style.display = "none";
  loadText();
});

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

window.onload = loadText;
