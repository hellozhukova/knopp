const focusMinutes = 25;

const timerElement = document.querySelector("#timer");
timerElement.textContent = `${focusMinutes}:00`;

const messageElement = document.querySelector("#message");
messageElement.textContent = `Focus for ${focusMinutes} minutes and your plant will grow`;
