const focusMinutes = 25;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const minutesText = String(minutes).padStart(2, "0");
  const secondsText = String(seconds).padStart(2, "0");

  return `${minutesText}:${secondsText}`;
}

const timerElement = document.querySelector("#timer");
timerElement.textContent = formatTime(focusMinutes * 60);

const messageElement = document.querySelector("#message");
messageElement.textContent = `Focus for ${focusMinutes} minutes and your plant will grow`;
