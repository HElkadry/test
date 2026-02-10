const STORAGE_KEY = 'cozy-habit-tracker-v1';

const defaultHabits = [
  'Drink a glass of water',
  'Stretch for 5 minutes',
  'Read 10 pages',
  'Journal one grateful moment',
  'Tidy a small corner'
];

const rewards = [
  { days: 1, label: 'Seedling 🌱' },
  { days: 3, label: 'Cozy Candle 🕯️' },
  { days: 7, label: 'Warm Blanket 🧣' },
  { days: 14, label: 'Golden Glow ✨' },
  { days: 30, label: 'Starlight Crown 👑' }
];

const todayKey = new Date().toISOString().slice(0, 10);

const state = loadState();
const habitList = document.getElementById('habitList');
const template = document.getElementById('habitItemTemplate');
const todayProgress = document.getElementById('todayProgress');
const currentStreak = document.getElementById('currentStreak');
const bestStreak = document.getElementById('bestStreak');
const rewardRail = document.getElementById('rewardRail');
const rewardMessage = document.getElementById('rewardMessage');
const resetBtn = document.getElementById('resetBtn');

ensureDailyState();
render();

resetBtn.addEventListener('click', () => {
  state.days[todayKey] = defaultHabits.map(() => false);
  saveState();
  render();
});

function ensureDailyState() {
  if (!state.days[todayKey]) {
    state.days[todayKey] = defaultHabits.map(() => false);
  }
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      days: parsed.days || {},
      bestStreak: Number(parsed.bestStreak || 0)
    };
  } catch {
    return { days: {}, bestStreak: 0 };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function render() {
  renderHabits();
  const doneCount = state.days[todayKey].filter(Boolean).length;
  const total = defaultHabits.length;
  const streak = calculateCurrentStreak();

  state.bestStreak = Math.max(state.bestStreak, streak);
  saveState();

  todayProgress.textContent = `${doneCount} / ${total}`;
  currentStreak.textContent = `${streak} day${streak === 1 ? '' : 's'}`;
  bestStreak.textContent = `${state.bestStreak} day${state.bestStreak === 1 ? '' : 's'}`;

  renderRewards(streak);
}

function renderHabits() {
  habitList.innerHTML = '';

  defaultHabits.forEach((habit, index) => {
    const node = template.content.firstElementChild.cloneNode(true);
    const button = node.querySelector('.habit-toggle');

    button.textContent = habit;
    button.classList.toggle('done', state.days[todayKey][index]);
    button.setAttribute('aria-pressed', String(state.days[todayKey][index]));

    button.addEventListener('click', () => {
      state.days[todayKey][index] = !state.days[todayKey][index];
      saveState();
      button.classList.add('pop');
      setTimeout(() => button.classList.remove('pop'), 350);
      render();
    });

    habitList.append(node);
  });
}

function calculateCurrentStreak() {
  let streak = 0;
  const cursor = new Date();

  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    const day = state.days[key];
    const complete = Array.isArray(day) && day.length > 0 && day.every(Boolean);

    if (!complete) {
      break;
    }

    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function renderRewards(streak) {
  rewardRail.innerHTML = '';
  let newest = null;

  rewards.forEach((reward) => {
    const unlocked = streak >= reward.days;
    const badge = document.createElement('span');
    badge.className = `reward-badge ${unlocked ? 'unlocked' : ''}`;
    badge.textContent = `${reward.days}d · ${reward.label}`;
    rewardRail.append(badge);

    if (unlocked) {
      newest = reward;
    }
  });

  if (newest) {
    rewardMessage.textContent = `Reward unlocked: ${newest.label}`;
    rewardMessage.classList.add('celebrate');
    setTimeout(() => rewardMessage.classList.remove('celebrate'), 750);
  } else {
    rewardMessage.textContent = 'Complete every habit today to start your streak 🌸';
  }
}
