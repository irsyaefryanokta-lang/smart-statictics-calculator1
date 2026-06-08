// MENU
function showSection(sectionId) {

  document.getElementById('menuScreen')
    .classList.add('hidden');

  document.querySelectorAll('.section')
    .forEach(section => {
      section.classList.add('hidden');
    });

  document.getElementById(sectionId)
    .classList.remove('hidden');

  const summaryEl = document.getElementById('challengeSummary');
  if (summaryEl) summaryEl.classList.add('hidden');

  // if opening challenge, reset game to avoid stale Game Over state
  if (sectionId === 'challengeSection') {
    // reset any running timers and stale state (do not auto-start)
    clearInterval(interval);
    clearTimeout(criticalTimeout);
    score = 0;
    combo = 0;
    correctCount = 0;
    wrongCount = 0;
    maxCombo = 0;
    lives = maxLives;
    questionIndex = 0;
    totalSeconds = 0;
    gameQuestions = [];

    document.getElementById('score').innerText = score;
    document.getElementById('combo').innerText = 'x0';
    document.getElementById('lives').innerText = lives;
    document.getElementById('message').innerText = '';
    document.getElementById('time').innerText = 15;
    const tf = document.getElementById('timerFill');
    if (tf) tf.style.width = '100%';
    updateLiveStats();

    const startBtn = document.getElementById('startBtn');
    const submitBtn = document.querySelector('.submit-btn');
    const answerInput = document.getElementById('answerInput');
    if (startBtn) startBtn.classList.remove('hidden');
    if (submitBtn) submitBtn.classList.add('hidden');
    if (answerInput) {
      answerInput.disabled = true;
      answerInput.value = '';
    }
  }
}

function startGame() {
  isPlaying = true;
  restartGame();
}

function backMenu() {

  document.querySelectorAll('.section')
    .forEach(section => {
      section.classList.add('hidden');
    });

  document.getElementById('menuScreen')
    .classList.remove('hidden');
}

// CALCULATOR
let display = document.getElementById('display');

function appendValue(value) {
  display.innerText += value;
}

function clearDisplay() {
  display.innerText = '';
}

function deleteLast() {
  display.innerText =
    display.innerText.slice(0, -1);
}

function calculate() {

  try {
    display.innerText =
      eval(display.innerText);

  } catch {

    display.innerText = 'Error';
  }
}

// STATISTICS
function getNumbers() {

  return document.getElementById('statsInput')
    .value
    .split(',')
    .map(num => parseFloat(num.trim()))
    .filter(num => !isNaN(num));
}

function calculateMean() {

  const nums = getNumbers();

  const mean =
    nums.reduce((a,b)=>a+b,0) / nums.length;

  document.getElementById('statsResult')
    .innerHTML =
    `<b>Mean:</b> ${mean}`;
}

function calculateMedian() {

  const nums =
    getNumbers().sort((a,b)=>a-b);

  let median;

  if(nums.length % 2 === 0) {

    median =
      (nums[nums.length/2 - 1] +
      nums[nums.length/2]) / 2;

  } else {

    median =
      nums[Math.floor(nums.length/2)];
  }

  document.getElementById('statsResult')
    .innerHTML =
    `<b>Median:</b> ${median}`;
}

function calculateMode() {

  const nums = getNumbers();

  const freq = {};

  let maxFreq = 0;
  let mode = [];

  nums.forEach(num => {

    freq[num] =
      (freq[num] || 0) + 1;

    if(freq[num] > maxFreq) {
      maxFreq = freq[num];
    }
  });

  for(let key in freq) {

    if(freq[key] === maxFreq) {
      mode.push(key);
    }
  }

  document.getElementById('statsResult')
    .innerHTML =
    `<b>Modus:</b> ${mode.join(', ')}`;
}

// GAME
let score = 0;
let combo = 0;
let correctCount = 0;
let wrongCount = 0;
let maxCombo = 0;
let maxLives = 3;
let lives = maxLives;

const TOTAL_QUESTIONS = 10;
let questionIndex = 0;
let gameQuestions = [];
let totalSeconds = 0;

let highscore = Number(localStorage.getItem('highscore')) || 0;

document.getElementById('highscore').innerText = highscore;
document.getElementById('lives').innerText = lives;
let isPlaying = false;

let correctAnswer;
let timer = 15;
let interval;
let criticalTimeout;

function buildQuestionSet() {
  const questions = new Set();
  const result = [];

  while (result.length < TOTAL_QUESTIONS) {
    const a = Math.floor(Math.random() * 20) + 1;
    const b = Math.floor(Math.random() * 20) + 1;
    const operators = ['+', '-', '*'];
    const op = operators[Math.floor(Math.random() * operators.length)];
    const text = `${a} ${op} ${b} = ?`;
    if (questions.has(text)) continue;
    questions.add(text);

    let answer;
    if (op === '+') answer = a + b;
    if (op === '-') answer = a - b;
    if (op === '*') answer = a * b;

    result.push({ text, answer });
  }

  return result;
}

function generateQuestion() {
  clearInterval(interval);

  if (!gameQuestions.length) {
    gameQuestions = buildQuestionSet();
    questionIndex = 0;
  }

  if (questionIndex >= TOTAL_QUESTIONS) {
    endGame(true);
    return;
  }

  const q = gameQuestions[questionIndex];
  correctAnswer = q.answer;
  document.getElementById('question').innerText = q.text;

  timer = 15;
  document.getElementById('time').innerText = timer;
  document.getElementById('timerFill').style.width = '100%';

  interval = setInterval(updateTimer, 1000);
}

function updateTimer() {

  timer--;
  totalSeconds++;

  document.getElementById('time')
    .innerText = timer;

  let percent = (timer / 15) * 100;

document.getElementById('timerFill')
  .style.width = percent + '%';

  if(timer <= 3) {

    document.getElementById('timerFill')
      .style.background = '#ff5252';

  } 
  else {

    document.getElementById('timerFill')
      .style.background = '#4caf50';
  }

  if(timer <= 0) {

    clearInterval(interval);

    combo = 0;

    document.getElementById('combo')
      .innerText = 'x0';

    document.getElementById('message')
      .innerText =
      '⏰ WAKTU HABIS!';

    // kasih jeda 1 detik sebelum soal baru
    setTimeout(() => {
        wrongCount++;
        lives--;
        document.getElementById('lives').innerText = lives;
        questionIndex++;

        if (lives <= 0) {
          endGame();
        } else if (questionIndex >= TOTAL_QUESTIONS) {
          endGame(true);
        } else {
          generateQuestion();
        }
    }, 1000);
  }
}

function checkAnswer() {



  const userAnswer =
    Number(document.getElementById('answerInput').value);

  if(userAnswer === correctAnswer) {
    correctCount++;
    combo++;

    if(combo > maxCombo) {
      maxCombo = combo;
    }

    score += 100 + (combo * 10);

    // show the correct message first, then elevate to critical only after 3+ beruntun
    document.getElementById('message').innerText = '✅ BENAR!';
    clearTimeout(criticalTimeout);

    if(timer >= 8 && combo >= 3) {
      score += 50;
      criticalTimeout = setTimeout(() => {
        document.getElementById('message').innerText = '⚡ CRITICAL!';
      }, 700);
    }

  } 
  else {
    combo = 0;
    score -= 50;
    wrongCount++;

    document.getElementById('message').innerText = '❌ SALAH!';

    // decrement lives; show game over only when lives reach 0
    lives--;
    document.getElementById('lives').innerText = lives;

    if (lives <= 0) {
      endGame();
      return;
    }
  }

  if(score > highscore) {

    highscore = score;

    localStorage.setItem(
      'highscore',
      highscore
    );
  }

  document.getElementById('score')
    .innerText = score;

  document.getElementById('combo')
    .innerText = 'x' + combo;

  document.getElementById('highscore')
    .innerText = highscore;

  document.getElementById('answerInput')
    .value = '';

  updateLiveStats();

  clearTimeout(criticalTimeout);
  questionIndex++;
  if (questionIndex >= TOTAL_QUESTIONS) {
    endGame(true);
    return;
  }
  generateQuestion();
}

function endGame(completed = false) {
  clearInterval(interval);
  clearTimeout(criticalTimeout);
  isPlaying = false;
  document.getElementById('answerInput').disabled = true;
  const submitBtn = document.querySelector('.submit-btn');
  if (submitBtn) submitBtn.classList.add('hidden');

  if (completed) {
    document.getElementById('message').innerText = '🏁 10 soal selesai!';
  } else {
    document.getElementById('message').innerText = '❌ Nyawa habis! Game selesai.';
  }
  document.getElementById('question').innerText = 'Tekan Mulai untuk bermain lagi.';

  showSummary(completed);
  updateLiveStats();
}

function showSummary(completed) {
  const overlay = document.getElementById('challengeSummary');
  if (!overlay) return;

  document.getElementById('summaryTitle').textContent =
    completed ? 'Selamat!' : 'Game Over';
  document.getElementById('summarySubtitle').textContent =
    completed ? 'Semua soal telah selesai.' : 'Permainan berakhir. Coba lagi!';
  document.getElementById('summaryTime').textContent = fmtT(totalSeconds);
  document.getElementById('summaryScore').textContent = score;
  document.getElementById('summaryCorrect').textContent = correctCount;
  document.getElementById('summaryWrong').textContent = wrongCount;
  document.getElementById('summaryCombo').textContent = maxCombo;

  overlay.classList.remove('hidden');
}

function fmtT(secs) {
  const minutes = Math.floor(secs / 60);
  const seconds = secs % 60;
  return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

function closeSummary() {
  const overlay = document.getElementById('challengeSummary');
  if (overlay) overlay.classList.add('hidden');
  backMenu();
}

function restartGame() {
  isPlaying = true;
  score = 0;
  combo = 0;
  correctCount = 0;
  wrongCount = 0;
  maxCombo = 0;
  lives = maxLives;
  questionIndex = 0;
  totalSeconds = 0;
  gameQuestions = buildQuestionSet();

  const startBtn = document.getElementById('startBtn');
  const submitBtn = document.querySelector('.submit-btn');
  const summaryEl = document.getElementById('challengeSummary');
  const answerInput = document.getElementById('answerInput');

  if (startBtn) startBtn.classList.add('hidden');
  if (submitBtn) submitBtn.classList.remove('hidden');
  if (summaryEl) summaryEl.classList.add('hidden');
  if (answerInput) {
    answerInput.disabled = false;
    answerInput.value = '';
  }

  document.getElementById('score').innerText = score;
  document.getElementById('combo').innerText = 'x0';
  document.getElementById('lives').innerText = lives;
  document.getElementById('message').innerText = '';

  generateQuestion();

  const answerInputAfter = document.getElementById('answerInput');
  if (answerInputAfter) answerInputAfter.focus();

  // update live stats after reset
  updateLiveStats();
}

function updateLiveStats() {
  const elCorrect = document.getElementById('liveCorrect');
  const elWrong = document.getElementById('liveWrong');
  const elMax = document.getElementById('liveMaxCombo');
  if (elCorrect) elCorrect.innerText = correctCount;
  if (elWrong) elWrong.innerText = wrongCount;
  if (elMax) elMax.innerText = maxCombo;
}

// submit with Enter key when typing in answer input
const answerInputEl = document.getElementById('answerInput');
if (answerInputEl) {
  answerInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!answerInputEl.disabled) checkAnswer();
    }
  });
}

