import { createBasicScene } from "./scenes/basicScene.js";
import { clampCameraSpeedSetting, estimateMouseDpi } from "./utils/sensitivity.js";
import { calculateHitRate } from "./utils/stats.js";

const root = document.getElementById("app");

if (!root) {
  throw new Error("缺少 #app 容器，无法初始化 Three.js 场景。");
}

const hud = document.createElement("div");
hud.className = "hud";
hud.innerHTML = `
  <h1>Three.js FPS 场景（手枪模型）</h1>
  <p>点击画面锁定鼠标。WASD 平移，E 上升，Q/Ctrl 下降，Shift 加速。镜头速度默认 1，可按 DPI 补偿调节。</p>
`;
document.body.append(hud);

const crosshair = document.createElement("div");
crosshair.className = "crosshair";
document.body.append(crosshair);

const gameStartPanel = document.createElement("div");
gameStartPanel.className = "hud hud-start";
gameStartPanel.innerHTML = `
  <button id="game-start-btn" type="button">开始挑战（60秒）</button>
  <span id="game-timer-text">未开始</span>
`;
document.body.append(gameStartPanel);

const statsPanel = document.createElement("div");
statsPanel.className = "hud hud-stats";
statsPanel.innerHTML = `
  <div><strong>点击次数：</strong><span id="shots-count">0</span></div>
  <div><strong>命中次数：</strong><span id="hits-count">0</span></div>
  <div><strong>命中率：</strong><span id="hit-rate">0.00%</span></div>
`;
document.body.append(statsPanel);

const crosshairPanel = document.createElement("div");
crosshairPanel.className = "hud hud-controls";
crosshairPanel.innerHTML = `
  <div class="hud-control-row">
    <label for="crosshair-size">准星大小</label>
    <input id="crosshair-size" type="range" min="8" max="54" value="18" step="1" />
    <span id="crosshair-size-value">18px</span>
  </div>
`;
document.body.append(crosshairPanel);

const circlePanel = document.createElement("div");
circlePanel.className = "hud hud-controls hud-circles";
circlePanel.innerHTML = `
  <div class="hud-control-row">
    <label for="circle-size">圆半径</label>
    <input id="circle-size" type="range" min="0.08" max="1.2" value="0.24" step="0.01" />
    <span id="circle-size-value">0.24</span>
  </div>
  <div class="hud-control-row">
    <label for="circle-count">圆形数量</label>
    <input id="circle-count" type="range" min="1" max="160" value="10" step="1" />
    <span id="circle-count-value">10</span>
  </div>
`;
document.body.append(circlePanel);

const cameraPanel = document.createElement("div");
cameraPanel.className = "hud hud-controls hud-camera";
cameraPanel.innerHTML = `
  <div class="hud-control-row">
    <label for="camera-speed-slider">镜头速度</label>
    <input id="camera-speed-slider" type="range" min="0.2" max="3" value="1" step="0.05" />
    <input id="camera-speed-input" type="number" min="0.2" max="3" value="1" step="0.05" />
  </div>
  <div class="hud-control-row hud-note">
    <span id="camera-speed-dpi">DPI: 96</span>
  </div>
`;
document.body.append(cameraPanel);

const crosshairSizeInput = crosshairPanel.querySelector("#crosshair-size");
const crosshairSizeValue = crosshairPanel.querySelector("#crosshair-size-value");
const circleSizeInput = circlePanel.querySelector("#circle-size");
const circleSizeValue = circlePanel.querySelector("#circle-size-value");
const circleCountInput = circlePanel.querySelector("#circle-count");
const circleCountValue = circlePanel.querySelector("#circle-count-value");
const cameraSpeedSlider = cameraPanel.querySelector("#camera-speed-slider");
const cameraSpeedInput = cameraPanel.querySelector("#camera-speed-input");
const cameraSpeedDpi = cameraPanel.querySelector("#camera-speed-dpi");
const gameStartButton = gameStartPanel.querySelector("#game-start-btn");
const gameTimerText = gameStartPanel.querySelector("#game-timer-text");
const shotsCountText = statsPanel.querySelector("#shots-count");
const hitsCountText = statsPanel.querySelector("#hits-count");
const hitRateText = statsPanel.querySelector("#hit-rate");

if (crosshairSizeInput instanceof HTMLInputElement && crosshairSizeValue instanceof HTMLSpanElement) {
  const updateCrosshairSize = () => {
    const size = Number.parseInt(crosshairSizeInput.value, 10);
    document.documentElement.style.setProperty("--crosshair-size", `${size}px`);
    crosshairSizeValue.textContent = `${size}px`;
  };

  crosshairSizeInput.addEventListener("input", updateCrosshairSize);
  updateCrosshairSize();
}

let app = null;
const session = {
  running: false,
  endAtMs: 0,
  shots: 0,
  hits: 0,
  timerId: null
};

function renderStats() {
  if (shotsCountText instanceof HTMLSpanElement) {
    shotsCountText.textContent = String(session.shots);
  }
  if (hitsCountText instanceof HTMLSpanElement) {
    hitsCountText.textContent = String(session.hits);
  }
  if (hitRateText instanceof HTMLSpanElement) {
    hitRateText.textContent = `${calculateHitRate(session.shots, session.hits).toFixed(2)}%`;
  }
}

function stopSession() {
  session.running = false;
  if (session.timerId !== null) {
    window.clearInterval(session.timerId);
    session.timerId = null;
  }
  if (gameStartButton instanceof HTMLButtonElement) {
    gameStartButton.disabled = false;
    gameStartButton.textContent = "重新开始（60秒）";
  }
  if (gameTimerText instanceof HTMLSpanElement) {
    gameTimerText.textContent = "已结束";
  }
}

function startSession() {
  session.running = true;
  session.shots = 0;
  session.hits = 0;
  session.endAtMs = performance.now() + 60_000;
  renderStats();

  if (gameStartButton instanceof HTMLButtonElement) {
    gameStartButton.disabled = true;
    gameStartButton.textContent = "挑战中...";
  }

  const tick = () => {
    const remainMs = session.endAtMs - performance.now();
    if (remainMs <= 0) {
      stopSession();
      return;
    }

    if (gameTimerText instanceof HTMLSpanElement) {
      gameTimerText.textContent = `剩余 ${Math.ceil(remainMs / 1000)}s`;
    }
  };

  tick();
  session.timerId = window.setInterval(tick, 120);
}

if (gameStartButton instanceof HTMLButtonElement) {
  gameStartButton.addEventListener("click", () => {
    startSession();
  });
}

try {
  app = createBasicScene(root, {
    onShot(hit) {
      if (!session.running) {
        return;
      }

      session.shots += 1;
      if (hit) {
        session.hits += 1;
      }
      renderStats();
    }
  });
  app.start();
  renderStats();

  if (
    circleSizeInput instanceof HTMLInputElement &&
    circleSizeValue instanceof HTMLSpanElement &&
    circleCountInput instanceof HTMLInputElement &&
    circleCountValue instanceof HTMLSpanElement
  ) {
    const updateCircleField = () => {
      const radius = Number.parseFloat(circleSizeInput.value);
      const count = Number.parseInt(circleCountInput.value, 10);

      circleSizeValue.textContent = radius.toFixed(2);
      circleCountValue.textContent = String(count);

      app.setCircleRadius(radius);
      app.setCircleCount(count);
    };

    circleSizeInput.addEventListener("input", updateCircleField);
    circleCountInput.addEventListener("input", updateCircleField);
    updateCircleField();
  }

  if (
    cameraSpeedSlider instanceof HTMLInputElement &&
    cameraSpeedInput instanceof HTMLInputElement &&
    cameraSpeedDpi instanceof HTMLSpanElement
  ) {
    const dpi = estimateMouseDpi(window.devicePixelRatio || 1);
    cameraSpeedDpi.textContent = `DPI: ${dpi.toFixed(0)}`;

    const applyCameraSpeed = (rawValue) => {
      const speed = clampCameraSpeedSetting(Number.parseFloat(rawValue));
      cameraSpeedSlider.value = speed.toFixed(2);
      cameraSpeedInput.value = speed.toFixed(2);
      app.setCameraSpeedSetting(speed);
    };

    cameraSpeedSlider.addEventListener("input", () => applyCameraSpeed(cameraSpeedSlider.value));
    cameraSpeedInput.addEventListener("change", () => applyCameraSpeed(cameraSpeedInput.value));
    applyCameraSpeed(1);
  }
} catch (error) {
  const errorBlock = document.createElement("div");
  errorBlock.className = "hud";
  errorBlock.style.top = "96px";
  errorBlock.innerHTML = `
    <h1>场景初始化失败</h1>
    <p>${error instanceof Error ? error.message : String(error)}</p>
  `;
  document.body.append(errorBlock);
  // Keep console evidence for debugging.
  console.error("Three.js startup error:", error);
}

window.addEventListener("beforeunload", () => {
  if (session.timerId !== null) {
    window.clearInterval(session.timerId);
  }
  if (app) {
    app.destroy();
  }
});
