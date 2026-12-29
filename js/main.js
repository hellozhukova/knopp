const focusMinutes = 0.1;
let remainingSeconds = focusMinutes * 60;
let timerId;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const minutesText = String(minutes).padStart(2, '0');
  const secondsText = String(seconds).padStart(2, '0');

  return `${minutesText}:${secondsText}`;
}

const timerElement = document.querySelector('#timer');
timerElement.textContent = formatTime(remainingSeconds);

const messageElement = document.querySelector('#message');
messageElement.textContent = `Focus for ${focusMinutes} minutes and your plant will grow`;

const startButton = document.querySelector('#start-button');

function tick() {
  remainingSeconds = remainingSeconds - 1;
  timerElement.textContent = formatTime(remainingSeconds);

  if (remainingSeconds === 0) {
    finishSession();
  }
}

function startSession() {
  startButton.disabled = true;
  remainingSeconds = focusMinutes * 60;
  timerElement.textContent = formatTime(remainingSeconds);
  messageElement.textContent = 'Stay focused. Your plant is growing';
  timerId = setInterval(tick, 1000);
}

function finishSession() {
  clearInterval(timerId);
  messageElement.textContent = 'Well done! Your plant has grown';
  startButton.disabled = false;
}

startButton.addEventListener('click', startSession);
