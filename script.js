// ========== script.js ==========

// ----- YOUR CUSTOM QUIZ QUESTIONS -----
const quizQuestions = [
  { q: 'I would like to get a kiss in this part.', a: 'neck' },
  { q: 'My fav part of yours.', a: 'lips' },
  { q: 'My favorite color?', a: 'purple' },
  { q: 'I love it when your hand is in my?', a: 'legs' },
  { q: 'Our anniv in this format MM/DD/YY', a: '040225' }
];

// ----- EDIT: MEMORIES (6 items) -----
const memories = [
  { photo: 'photo1.jpg', caption: 'The first time you gave me flowers.', voice: 'vm1.mp3' },
  { photo: 'photo2.jpg', caption: 'This one is the latest.', voice: 'vm2.mp3' },
  { photo: 'photo3.jpg', caption: 'Captured this when you were playing.', voice: 'vm3.mp3' },
  { photo: 'photo4.jpg', caption: 'My fav bond of us', voice: 'vm4.mp3' },
  { photo: 'photo5.jpg', caption: 'Activity - Date real quick.', voice: 'vm5.mp3' },
  { photo: 'photo6.jpg', caption: 'First quaddate or trio? HAHA', voice: 'vm6.mp3' }
];

// ----------------- App Logic -----------------
const quizScreen = document.getElementById('quiz-screen');
const quizContainer = document.getElementById('quiz-container');
const startBtn = document.getElementById('start-quiz');
const submitBtn = document.getElementById('submit-quiz');
const feedback = document.getElementById('quiz-feedback');

const playerScreen = document.getElementById('player-screen');
const memoryIndexEl = document.getElementById('memory-index');
const memoryCaption = document.getElementById('memory-caption');
const memoryPhoto = document.getElementById('memory-photo');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const playVoiceBtn = document.getElementById('play-voice');
const pauseVoiceBtn = document.getElementById('pause-voice');
const finalMessage = document.getElementById('final-message');
const bgAudio = document.getElementById('bg-audio');
const bgMute = document.getElementById('bg-mute');

let currentMemory = 0;
let voiceAudio = null;

// 💜 Louder background music overall
let bgVolumeBeforeVoice = 0.65; // louder default volume
let fadeInterval = null;

// build quiz DOM
function buildQuiz() {
  quizContainer.innerHTML = '';
  quizQuestions.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'quiz-item';
    div.innerHTML = `
      <label for="q${idx}"><strong>Q${idx + 1}:</strong> ${item.q}</label>
      <input id="q${idx}" type="text" placeholder="Your answer here">
      <div class="quiz-note" id="note${idx}" style="margin-top:6px;font-size:13px;opacity:0.95"></div>
    `;
    quizContainer.appendChild(div);
  });
}

startBtn.addEventListener('click', () => {
  buildQuiz();
  startBtn.classList.add('hidden');
  submitBtn.classList.remove('hidden');
  feedback.textContent = '';
});

submitBtn.addEventListener('click', () => {
  const inputs = Array.from(quizContainer.querySelectorAll('input'));
  const wrongIndices = [];

  for (let i = 0; i < inputs.length; i++) {
    const val = inputs[i].value.trim().toLowerCase();
    const correct = (quizQuestions[i].a || '').trim().toLowerCase();
    const noteEl = document.getElementById(`note${i}`);

    if (val === '') {
      wrongIndices.push(i);
      inputs[i].style.borderColor = '#ff6b81';
      noteEl.textContent = 'No answer provided.';
      noteEl.style.color = '#ffb3c6';
    } else if (val !== correct) {
      wrongIndices.push(i);
      inputs[i].style.borderColor = '#ff6b81';
      noteEl.textContent = 'Incorrect — try again.';
      noteEl.style.color = '#ffb3c6';
    } else {
      inputs[i].style.borderColor = '#8ef5b0';
      noteEl.textContent = 'Correct ✓';
      noteEl.style.color = '#c8ffd6';
    }
  }

  if (wrongIndices.length === 0) {
    feedback.textContent = 'Access granted 💖';
    feedback.style.color = '#d6ffd9';
    setTimeout(() => unlockPlayer(), 700);
  } else {
    const humanList = wrongIndices.map(i => `Q${i + 1}`).join(', ');
    feedback.textContent = `Incorrect answers: ${humanList}. Try again, my love 😘`;
    feedback.style.color = '#ffd3e8';
  }
});

function unlockPlayer() {
  quizScreen.classList.add('hidden');
  playerScreen.classList.remove('hidden');
  initPlayer();
}

// player init
function initPlayer() {
  bgAudio.volume = bgVolumeBeforeVoice;
  if (!bgMute.checked) bgAudio.play().catch(() => {});
  renderMemory(currentMemory);
  createHearts();
}

function renderMemory(i) {
  const m = memories[i];
  memoryIndexEl.textContent = i + 1;
  memoryCaption.textContent = m.caption;
  memoryPhoto.src = m.photo;

  if (voiceAudio) {
    voiceAudio.pause();
    voiceAudio = null;
    playVoiceBtn.classList.remove('hidden');
    pauseVoiceBtn.classList.add('hidden');
  }
}

prevBtn.addEventListener('click', () => {
  currentMemory = (currentMemory - 1 + memories.length) % memories.length;
  renderMemory(currentMemory);
});

nextBtn.addEventListener('click', () => {
  currentMemory = (currentMemory + 1) % memories.length;
  renderMemory(currentMemory);
});

playVoiceBtn.addEventListener('click', () => {
  playVoice(currentMemory);
});

// 💜 FIX: bg music fades back when paused
pauseVoiceBtn.addEventListener('click', () => {
  if (voiceAudio) voiceAudio.pause();
  playVoiceBtn.classList.remove('hidden');
  pauseVoiceBtn.classList.add('hidden');
  // Restore bg volume immediately after pausing
  fadeVolume(bgAudio, bgAudio.volume, bgVolumeBeforeVoice, 400);
});

bgMute.addEventListener('change', () => {
  if (bgMute.checked) {
    bgAudio.pause();
  } else {
    bgAudio.play().catch(() => {});
  }
});

function playVoice(index) {
  const src = memories[index].voice;
  if (!src) return;

  if (voiceAudio) {
    voiceAudio.pause();
    voiceAudio = null;
  }

  voiceAudio = new Audio(src);
  voiceAudio.volume = 1.0;

  const lowVolume = 0.1; // bgm slightly lowered
  fadeVolume(bgAudio, bgVolumeBeforeVoice, lowVolume, 300);

  voiceAudio.play().catch(() => {});
  playVoiceBtn.classList.add('hidden');
  pauseVoiceBtn.classList.remove('hidden');

  voiceAudio.addEventListener('ended', () => {
    playVoiceBtn.classList.remove('hidden');
    pauseVoiceBtn.classList.add('hidden');
    fadeVolume(bgAudio, lowVolume, bgVolumeBeforeVoice, 500);
    if (index === memories.length - 1) {
  // Fade out bg music
  fadeVolume(bgAudio, bgAudio.volume, 0, 1000);

  // Play special ending music
  const finalMusic = document.getElementById('final-music');
  const finalVoice = document.getElementById('final-voice');

  setTimeout(() => {
    finalMusic.volume = 0.2; // gentle music bed
    finalMusic.play().catch(() => {});
  }, 1200);

  // Play your recorded voice after 1.5s
  setTimeout(() => {
    finalVoice.volume = 0.9;
    finalVoice.play().catch(() => {});
  }, 1500);

  // Show the message after 2 seconds
  setTimeout(() => {
    finalMessage.classList.remove('hidden');
    finalMessage.classList.add('show');
  }, 2000);
}


  });
}

// utility: fade audio volume from a->b over ms milliseconds
function fadeVolume(audioEl, from, to, ms) {
  if (!audioEl) return;
  clearInterval(fadeInterval);
  const steps = 20;
  const stepTime = ms / steps;
  let step = 0;
  audioEl.volume = from;
  const diff = to - from;
  fadeInterval = setInterval(() => {
    step++;
    const v = from + diff * (step / steps);
    audioEl.volume = Math.max(0, Math.min(1, v));
    if (step >= steps) clearInterval(fadeInterval);
  }, stepTime);
}

// floating hearts generator
function createHearts() {
  const container = document.querySelector('.hearts');
  container.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('div');
    el.className = 'heart';
    el.textContent = '💜';
    el.style.left = Math.random() * 100 + '%';
    el.style.fontSize = 12 + Math.random() * 28 + 'px';
    el.style.animationDelay = Math.random() * 6 + 's';
    container.appendChild(el);
  }
}
