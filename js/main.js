const focusMinutes = 0.1;
const collectMinutes = 0.2; // True value: 10
const storageKey = 'knopp-sessions';
const activeKey = 'knopp-active-session';

let remainingSeconds = focusMinutes * 60;
let timerId;
let endTime;
let collectDeadline;
let collectSeconds;

let state = 'idle';
let view = 'timer';
const sessions = loadSessions();

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const minutesText = String(minutes).padStart(2, '0');
  const secondsText = String(seconds).padStart(2, '0');

  return `${minutesText}:${secondsText}`;
}

function getStage(progress) {
  if (progress < 0.25) return 'seed';
  if (progress < 0.5) return 'sprout';
  if (progress < 0.75) return 'leaves';
  if (progress < 1) return 'bud';
  return 'flower';
}

function getSecondsLeft(end, now) {
  const seconds = Math.ceil((end - now) / 1000);
  return Math.max(0, seconds);
}

function getDayStart(now) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function getWeekStart(now) {
  const date = new Date(getDayStart(now));
  const daysSinceMonday = (date. getDay() + 6) % 7;
  date.setDate(date.getDate() - daysSinceMonday);
  return date.getTime();
}

function getMonthStart(now) {
  const date = new Date(getDayStart(now));
  date.setDate(1);
  return date.getTime();
}

function loadSessions() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    console.warn('Could not load sessions', error);
  }
  return [];
}

function saveSessions() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(sessions));
  } catch (error) {
    console.warn('Could not save sessions', error);
  }
}

function saveActiveSession() {
  try {
    localStorage.setItem(activeKey, JSON.stringify({ endTime: endTime }));
  } catch (error) {
    console.warn('Could not save the active session', error);
  }
}

function clearActiveSession() {
  try {
    localStorage.removeItem(activeKey);
  } catch (error) {
    console.warn('Could not clear the active session', error);
  }
}

function loadActiveSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(activeKey));
    if (saved !== null && typeof saved.endTime === 'number') return saved.endTime;
  } catch (error) {
    console.warn('Could now load the active session', error);
  }
  return null;
}

function addSession(result) {
  sessions.push({
    date: Date.now(),
    plant: 'sunflower',
    minutes: focusMinutes,
    result: result,
  });
  saveSessions();
}

function countSessions(result, start) {
  let count = 0;
  for (const session of sessions) {
    if (session.result === result && session.date >= start) count += 1;
  }
  return count;
}

const timerElement = document.querySelector('#timer');
const messageElement = document.querySelector('#message');

const startButton = document.querySelector('#start-button');
const giveUpButton = document.querySelector('#give-up-button');
const collectButton = document.querySelector('#collect-button');

const plantElement = document.querySelector('#plant-image');

const todayElement = document.querySelector('#stats-today');
const weekElement = document.querySelector('#stats-week');
const monthElement = document.querySelector('#stats-month');
const totalElement = document.querySelector('#stats-total');

const timerView = document.querySelector('#timer-view');
const statsView = document.querySelector('#stats-view');
const viewButton = document.querySelector('#view-button');

function renderStats() {
  const now = Date.now();

  todayElement.textContent = countSessions('collected', getDayStart(now));
  weekElement.textContent = countSessions('collected', getWeekStart(now));
  monthElement.textContent = countSessions('collected', getMonthStart(now));
  totalElement.textContent = countSessions('collected', 0);
}

function renderView() {
  timerView.hidden = view !== 'timer';
  statsView.hidden = view !== 'stats';

  if (view === 'timer') {
    viewButton.textContent = 'Statistics';
  } else {
    viewButton.textContent = 'Timer';
  }
}

function switchView() {
  if (view === 'timer') {
    view = 'stats';
  } else {
    view = 'timer';
  }

  render();
}

function getMessage() {
  if (state === 'growing') return 'Stay focused. Your plant is growing';
  if (state === 'ready') return 'Well done! Your flower is ready to collect';
  if (state === 'collected') return 'Flower collected. Plant a new seed when you are ready';
  if (state === 'wilted') return 'Your plant has wilted. Plant a new seed and try again';
  return `Focus for ${focusMinutes} minutes and your plant will grow`;
}

function renderMessage() {
  const message = getMessage();
  if (messageElement.textContent !== message) messageElement.textContent = message;
}

function renderTitle() {
  if (state === 'growing') {
    document.title = `${formatTime(remainingSeconds)} | Knopp`;
  } else if (state === 'ready') {
    document.title = `${formatTime(collectSeconds)} | Collect your flower`;
  } else {
    document.title = 'Knopp';
  }
}

function render() {
  if (state === 'ready') {
    timerElement.textContent = formatTime(collectSeconds);
  } else {
    timerElement.textContent = formatTime(remainingSeconds);
  }

  const sessionSeconds = focusMinutes * 60;
  const progress = (sessionSeconds - remainingSeconds) / sessionSeconds;

  let stage = getStage(progress);
  if (state === 'wilted') stage = 'wilted';
  plantElement.src = `assets/${stage}.png`;
  plantElement.alt = `Plant growth stage: ${stage}`;

  if (state === 'idle') {
    messageElement.textContent = `Focus for ${focusMinutes} minutes and your plant will grow`;
  } else if (state === 'growing') {
    messageElement.textContent = 'Stay focused. Your plant is growing';
  } else if (state === 'wilted') {
    messageElement.textContent = 'Your plant has wilted. Plant a new seed and try again';
  } else if (state === 'ready') {
    messageElement.textContent = 'Well done! Your flower is ready to collect';
  } else {
    messageElement.textContent = 'Flower collected. Plant a new seed when you are ready';
  }

  startButton.hidden = state === 'growing' || state === 'ready';
  giveUpButton.hidden = state !== 'growing';
  collectButton.hidden = state !== 'ready';

  renderMessage();
  renderTitle();
}

function tick() {
  remainingSeconds = getSecondsLeft(endTime, Date.now());
  render();

  if (remainingSeconds === 0) {
    finishSession();
  }
}

function startSession() {
  state = 'growing';
  remainingSeconds = focusMinutes * 60;
  endTime = Date.now() + remainingSeconds * 1000;
  saveActiveSession();
  timerId = setInterval(tick, 1000);
  render();
}

function resumeSession() {
  const savedEndTime = loadActiveSession();
  if (savedEndTime === null) return;

  state = 'growing';
  endTime = savedEndTime;
  timerId = setInterval(tick, 1000);
  tick();
}

function finishSession() {
  clearInterval(timerId);
  state = 'ready';
  view = 'timer';
  collectDeadline = endTime + collectMinutes * 60 * 1000;
  timerId = setInterval(checkFlower, 1000);
  checkFlower();
}

function checkFlower() {
  collectSeconds = getSecondsLeft(collectDeadline, Date.now());
  render();
  if (collectSeconds === 0) wiltPlant();
}

function wiltPlant() {
  clearInterval(timerId);
  state = 'wilted';
  clearActiveSession();
  addSession('wilted');
  render();
}

function giveUp() {
  wiltPlant();
  startButton.focus();
}

function collectFlower() {
  clearInterval(timerId);
  clearActiveSession();
  addSession('collected');
  state = 'collected';
  remainingSeconds = focusMinutes * 60;
  render();
  startButton.focus();
}

startButton.addEventListener('click', startSession);
giveUpButton.addEventListener('click', giveUp);
collectButton.addEventListener('click', collectFlower);
viewButton.addEventListener('click', switchView);

window.addEventListener('focus', render);

render();
resumeSession();