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

let words = [];
let currentWordIndex = 0;
let currentCharIndex = 0;
let timer = 0;
let started = false;
let timerInterval;
let correctChars = 0;
let totalTyped = 0;
let finished = false;
let duration = parseInt(timeSelect.value);
let lastSentence = ""; // ✅ Remember last used sentence

function getRandomSentence() {
  let newSentence;
  do {
    newSentence = sentences[Math.floor(Math.random() * sentences.length)];
  } while (newSentence === lastSentence && sentences.length > 1);
  lastSentence = newSentence;
  return newSentence;
}
function addSentence() {
  const sentence = getRandomSentence();
  const wordList = sentence.split(" ").map(word => word.split(""));
  wordList.forEach((chars, i) => {
    const wordSpan = document.createElement("span");
    wordSpan.classList.add("word");
    chars.forEach(char => {
      const charSpan = document.createElement("span");
      charSpan.textContent = char;
      wordSpan.appendChild(charSpan);
    });
    typingBox.appendChild(wordSpan);

    // Add a space after each word (except last in sentence)
    if (i < wordList.length - 1) {
      const space = document.createElement("span");
      space.textContent = " ";
      typingBox.appendChild(space);
    }
  });

  // ✅ Add a space AFTER the sentence ends
  const endSpace = document.createElement("span");
  endSpace.textContent = " ";
  typingBox.appendChild(endSpace);
}


function loadText() {
  typingBox.innerHTML = "";
  addSentence();
  addSentence(); // preload 2 sentences
  currentWordIndex = 0;
  currentCharIndex = 0;
  started = false;
  finished = false;
  timer = duration;
  correctChars = 0;
  totalTyped = 0;
  updateStats();
  setActive();
}

function setActive() {
  document.querySelectorAll(".word span").forEach(span => span.classList.remove("active"));
  const activeWord = typingBox.querySelectorAll(".word")[currentWordIndex];
  if (activeWord) activeWord.children[currentCharIndex]?.classList.add("active");
}

function updateStats() {
  timerEl.textContent = timer;
  const minutes = (duration - timer) / 60;
  const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
  const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;
  wpmEl.textContent = wpm;
  accEl.textContent = accuracy;
}

function finishTest() {
  clearInterval(timerInterval);
  finished = true;
  typingBox.blur();
  updateStats();

  finalTime.textContent = duration;
  finalWPM.textContent = wpmEl.textContent;
  finalAccuracy.textContent = accEl.textContent;
  modal.style.display = "flex";
}

typingBox.addEventListener("keydown", e => {
  if (finished) return;

  if (!started) {
    started = true;
    clearInterval(timerInterval); // ✅ fix double-timer bug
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
    } else if (currentWordIndex > 0) {
      currentWordIndex--;
      const prevWord = wordsList[currentWordIndex];
      currentCharIndex = prevWord.children.length - 1;
    }
    const currentWord = wordsList[currentWordIndex];
    const currentChar = currentWord.children[currentCharIndex];
    if (currentChar) currentChar.classList.remove("correct", "wrong");
    setActive();
  } else if (e.key === " ") {
    e.preventDefault();
    if (currentCharIndex === chars.length) {
      currentWordIndex++;
      currentCharIndex = 0;

      // ✅ Scroll upward smoothly instead of replacing
      const scrollHeight = typingBox.scrollTopMax || typingBox.scrollHeight;
      typingBox.scrollBy({ top: 30, behavior: "smooth" });

      if (currentWordIndex >= wordsList.length - 5) {
        addSentence(); // preload new text
      }

      setActive();
    }
  }

  updateStats();
});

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

timeSelect.addEventListener("change", () => {
  clearInterval(timerInterval);
  duration = parseInt(timeSelect.value);
  loadText();
  typingBox.focus();
});

window.onload = () => {
  duration = parseInt(timeSelect.value);
  loadText();
  typingBox.focus();
};
