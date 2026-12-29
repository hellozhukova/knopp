const focusMinutes = 25;
let remainingSeconds = focusMinutes * 60;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const minutesText = String(minutes).padStart(2, "0");
  const secondsText = String(seconds).padStart(2, "0");

  return `${minutesText}:${secondsText}`;
}

const timerElement = document.querySelector("#timer");
timerElement.textContent = formatTime(remainingSeconds);

const messageElement = document.querySelector("#message");
messageElement.textContent = `Focus for ${focusMinutes} minutes and your plant will grow`;

const startButton = document.querySelector("#start-button");

function tick() {
  remainingSeconds = remainingSeconds - 1;
  timerElement.textContent = formatTime(remainingSeconds);
}

function startSession() {
  startButton.disabled = true;
  setInterval(tick, 1000);
}

startButton.addEventListener("click", startSession);
