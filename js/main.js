const focusMinutes = 25;
let remainingSeconds = focusMinutes * 60;
let timerId;
let endTime;
let state = 'idle';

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

const timerElement = document.querySelector('#timer');
const messageElement = document.querySelector('#message');
const startButton = document.querySelector('#start-button');
const giveUpButton = document.querySelector('#give-up-button');
const plantElement = document.querySelector('#plant-image');

function render() {
  timerElement.textContent = formatTime(remainingSeconds);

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
  } else {
    messageElement.textContent = 'Well done! Your plant has grown';
  }

  startButton.hidden = state === 'growing';
  giveUpButton.hidden = state !== 'growing';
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
  timerId = setInterval(tick, 1000);
  render();
}

function finishSession() {
  clearInterval(timerId);
  state = 'done';
  render();
}

function giveUp() {
  clearInterval(timerId);
  state = 'wilted';
  render();
}

startButton.addEventListener('click', startSession);
giveUpButton.addEventListener('click', giveUp);

render();