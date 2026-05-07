import { Config, stageData, stageThresholds } from "./config.js";

let isPlaying = false;
let autoRotate = false;

export function getIsPlaying() {
  return isPlaying;
}
export function getAutoRotate() {
  return autoRotate;
}

export function togglePlay() {
  isPlaying = !isPlaying;
  document.getElementById("playBtn").textContent = isPlaying
    ? "⏸ 暂停"
    : "▶ 播放";
  document.getElementById("playBtn").classList.toggle("active", isPlaying);
}

export function resetSim() {
  isPlaying = false;
  Config.progress = 0;
  document.getElementById("progress-slider").value = 0;
  document.getElementById("playBtn").textContent = "▶ 播放";
  document.getElementById("playBtn").classList.remove("active");
  updateUI();
}

export function tickPlay() {
  if (isPlaying && Config.progress < 1) {
    Config.progress += 0.0006;
    document.getElementById("progress-slider").value = Config.progress * 100;
    updateUI();
  }
}

export function toggleRotate() {
  autoRotate = !autoRotate;
  document.getElementById("rotateBtn").classList.toggle("active", autoRotate);
}

export function applyAutoRotate(camera, time) {
  if (autoRotate) {
    const a = time * 0.2;
    camera.position.x = Math.sin(a) * 18;
    camera.position.z = Math.cos(a) * 18;
    camera.lookAt(0, 0, 0);
  }
}

export function updateUI() {
  const p = Config.progress;
  document.getElementById("progress-val").textContent =
    Math.round(p * 100) + "%";
  document.getElementById("sim-time").textContent =
    Math.round(p * 500) + " 万年";
  let stage = 0;
  if (p >= 0.75) stage = 4;
  else if (p >= 0.52) stage = 3;
  else if (p >= 0.35) stage = 2;
  else if (p >= 0.15) stage = 1;
  const data = stageData[stage];
  document.getElementById("sim-stage").textContent = data.name;
  document.getElementById("explanation-box").innerHTML =
    "<b>当前：</b>" + data.name + "<br><br>" + data.text;

  const tempAdjust = stage >= 3 ? (Config.aridRate - 1) * 8 : 0;
  const humidAdjust = stage >= 3 ? (Config.aridRate - 1) * -10 : 0;
  const temp = Math.round(data.baseTemp + tempAdjust);
  const humid = Math.max(5, Math.round(data.baseHumid + humidAdjust));

  document.getElementById("temp-val").textContent = temp + "°C";
  document.getElementById("humid-val").textContent = humid + "%";
  document.getElementById("wind-val").textContent = data.wind + " m/s";

  document.querySelectorAll(".stage-dot").forEach(function (dot, i) {
    dot.classList.remove("active", "completed");
    if (i < stage) dot.classList.add("completed");
    else if (i === stage) dot.classList.add("active");
  });
}

export function setupUI() {
  document
    .getElementById("progress-slider")
    .addEventListener("input", function (e) {
      Config.progress = parseFloat(e.target.value) / 100;
      updateUI();
    });
  document
    .getElementById("subsidence-slider")
    .addEventListener("input", function (e) {
      Config.subsidenceDepth = parseFloat(e.target.value);
      document.getElementById("subsidence-val").textContent =
        e.target.value + "m";
    });
  document
    .getElementById("water-slider")
    .addEventListener("input", function (e) {
      Config.waterLevel = parseFloat(e.target.value);
      document.getElementById("water-val").textContent = e.target.value + "m";
    });
  document
    .getElementById("sediment-slider")
    .addEventListener("input", function (e) {
      Config.sedimentThickness = parseFloat(e.target.value);
      document.getElementById("sediment-val").textContent =
        e.target.value + "m";
    });
  document
    .getElementById("arid-slider")
    .addEventListener("input", function (e) {
      Config.aridRate = parseFloat(e.target.value);
      document.getElementById("arid-val").textContent = e.target.value + "x";
    });
  document
    .getElementById("erosion-slider")
    .addEventListener("input", function (e) {
      Config.erosionIntensity = parseFloat(e.target.value);
      document.getElementById("erosion-val").textContent = e.target.value;
    });
  document
    .getElementById("density-slider")
    .addEventListener("input", function (e) {
      Config.ridgeDensity = parseInt(e.target.value);
      document.getElementById("density-val").textContent = e.target.value;
    });
  document.getElementById("playBtn").addEventListener("click", togglePlay);
  document.getElementById("resetBtn").addEventListener("click", resetSim);
  document.querySelectorAll(".stage-dot").forEach(function (dot) {
    dot.addEventListener("click", function () {
      const s = parseInt(dot.dataset.stage);
      Config.progress = stageThresholds[s];
      document.getElementById("progress-slider").value = Config.progress * 100;
      updateUI();
    });
  });
}

export function setView(view, camera) {
  document.querySelectorAll(".view-btn").forEach(function (b) {
    b.classList.remove("active");
  });
  event.target.classList.add("active");
  const t = {
    top: { x: 0, y: 25, z: 0.1 },
    front: { x: 0, y: 8, z: 20 },
    side: { x: 20, y: 8, z: 0 },
    free: { x: 15, y: 12, z: 15 },
  }[view];
  animateCam(t, camera);
}

function animateCam(t, camera) {
  const s = {
    x: camera.position.x,
    y: camera.position.y,
    z: camera.position.z,
  };
  const st = Date.now();
  (function u() {
    const e = Math.min(1, (Date.now() - st) / 800);
    const ez = 1 - Math.pow(1 - e, 3);
    camera.position.set(
      s.x + (t.x - s.x) * ez,
      s.y + (t.y - s.y) * ez,
      s.z + (t.z - s.z) * ez,
    );
    camera.lookAt(0, 0, 0);
    if (e < 1) requestAnimationFrame(u);
  })();
}
