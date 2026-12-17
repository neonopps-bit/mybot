const mineflayer = require("mineflayer");

const config = {
  host: process.env.MC_HOST,
  port: Number(process.env.MC_PORT || 25565),
  username: process.env.MC_USERNAME,
  auth: (process.env.MC_AUTH || "microsoft").toLowerCase(),
  version: process.env.MC_VERSION || false,
  minMoveSeconds: Number(process.env.MIN_MOVE_SECONDS || 45),
  maxMoveSeconds: Number(process.env.MAX_MOVE_SECONDS || 90),
  reconnect: process.env.MC_RECONNECT !== "false",
  serverAuthMode: (process.env.MC_SERVER_AUTH_MODE || "login").toLowerCase(),
  serverAuthPassword: process.env.MC_SERVER_AUTH_PASSWORD,
};

if (!config.host || !config.username) {
  console.error("Missing MC_HOST or MC_USERNAME environment variable.");
  process.exit(1);
}

if (!["login", "register"].includes(config.serverAuthMode)) {
  console.error('MC_SERVER_AUTH_MODE must be either "login" or "register".');
  process.exit(1);
}

if (!config.serverAuthPassword) {
  console.error("Missing MC_SERVER_AUTH_PASSWORD environment variable.");
  process.exit(1);
}

if (config.serverAuthPassword.length < 8) {
  console.error("The server authentication password must be at least 8 characters.");
  process.exit(1);
}

if (!["microsoft", "offline"].includes(config.auth)) {
  console.error('MC_AUTH must be either "microsoft" or "offline".');
  process.exit(1);
}

let bot;
let reconnectTimer;
let movementTimer;
let reconnectDelay = 5000;
let shuttingDown = false;

function log(message) {
  console.log(new Date().toISOString(), message);
}

function clearMovement() {
  if (movementTimer) clearTimeout(movementTimer);
  movementTimer = undefined;
}

function scheduleMovement() {
  clearMovement();
  if (!bot || !bot.entity || shuttingDown) return;

  const min = Math.max(10, config.minMoveSeconds);
  const max = Math.max(min, config.maxMoveSeconds);
  const delay = (min + Math.random() * (max - min)) * 1000;

  movementTimer = setTimeout(() => {
    if (!bot || !bot.entity || shuttingDown) return;

    // Turn occasionally, then take a very short step in a random direction.
    const yaw = Math.random() * Math.PI * 2;
    bot.look(yaw, 0, true);

    const controls = ["forward", "back", "left", "right"];
    const control = controls[Math.floor(Math.random() * controls.length)];
    bot.setControlState(control, true);

    setTimeout(() => {
      if (bot) bot.setControlState(control, false);
      scheduleMovement();
    }, 700 + Math.floor(Math.random() * 500));
  }, delay);
}

function connect() {
  if (shuttingDown) return;

  log(`Connecting to ${config.host}:${config.port}...`);

  bot = mineflayer.createBot({
    host: config.host,
    port: config.port,
    username: config.username,
    auth: config.auth,
    ...(config.version ? { version: config.version } : {}),
    hideErrors: false,
  });

  bot.once("login", () => {
    log("Logged in successfully.");
    reconnectDelay = 5000;
  });

  bot.once("spawn", () => {
    log("Spawned. Sending the Simple Login authentication command...");
    setTimeout(() => {
      if (!bot || !bot.entity || shuttingDown) return;
      const command = config.serverAuthMode === "register"
        ? `/register ${config.serverAuthPassword} ${config.serverAuthPassword}`
        : `/login ${config.serverAuthPassword}`;
      bot.chat(command);
      log(`Sent /${config.serverAuthMode} command. Check the server response in these logs.`);
      // Give the server a moment to process authentication before moving.
      setTimeout(() => {
        if (!bot || !bot.entity || shuttingDown) return;
        log("Starting occasional movement.");
        scheduleMovement();
      }, 2500);
    }, 1800);
  });

  bot.on("kicked", (reason) => {
    log(`Kicked: ${JSON.stringify(reason)}`);
  });

  bot.on("error", (error) => {
    log(`Bot error: ${error.message}`);
  });

  bot.on("end", () => {
    log("Connection ended.");
    clearMovement();

    if (!config.reconnect || shuttingDown) return;
    clearTimeout(reconnectTimer);
    const delay = reconnectDelay;
    reconnectDelay = Math.min(reconnectDelay * 2, 60000);
    log(`Reconnecting in ${Math.round(delay / 1000)} seconds...`);
    reconnectTimer = setTimeout(connect, delay);
  });
}

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  clearMovement();
  clearTimeout(reconnectTimer);
  log("Shutting down...");
  if (bot) bot.quit("Bot process stopping");
  setTimeout(() => process.exit(0), 1000);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

connect();
