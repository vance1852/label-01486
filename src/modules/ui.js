import {
  Config,
  stageData,
  stageProgressValues,
  viewPresets,
} from "./config.js";
import { camera } from "./scene.js";

export let isPlaying = false;
export let autoRotate = false;

let onPlayToggleCallback = null;
let onResetCallback = null;
let onProgressChangeCallback = null;

export function setCallbacks(callbacks) {
  onPlayToggleCallback = callbacks.onPlayToggle;
  onResetCallback = callbacks.onReset;
  onProgressChangeCallback = callbacks.onProgressChange;
}

export function setupUI() {
  document
    .getElementById("progress-slider")
    .addEventListener("input", function (e) {
      Config.progress = parseFloat(e.target.value) / 100;
      updateUI();
      if (onProgressChangeCallback) onProgressChangeCallback();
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
      Config.progress = stageProgressValues[s];
      document.getElementById("progress-slider").value = Config.progress * 100;
      updateUI();
      if (onProgressChangeCallback) onProgressChangeCallback();
    });
  });

  document.querySelectorAll(".view-btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      if (btn.id === "rotateBtn") {
        toggleRotate();
      } else {
        setView(btn.dataset.view, e);
      }
    });
  });
}

function togglePlay() {
  isPlaying = !isPlaying;
  document.getElementById("playBtn").textContent = isPlaying
    ? "⏸ 暂停"
    : "▶ 播放";
  document.getElementById("playBtn").classList.toggle("active", isPlaying);
  if (onPlayToggleCallback) onPlayToggleCallback(isPlaying);
}

function resetSim() {
  isPlaying = false;
  Config.progress = 0;
  document.getElementById("progress-slider").value = 0;
  document.getElementById("playBtn").textContent = "▶ 播放";
  document.getElementById("playBtn").classList.remove("active");
  updateUI();
  if (onResetCallback) onResetCallback();
  if (onProgressChangeCallback) onProgressChangeCallback();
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

function setView(view, event) {
  document.querySelectorAll(".view-btn").forEach(function (b) {
    if (b.id !== "rotateBtn") b.classList.remove("active");
  });
  const target = event.target.closest(".view-btn");
  if (target) target.classList.add("active");

  const t = viewPresets[view];
  animateCam(t);
}

function animateCam(target) {
  const start = {
    x: camera.position.x,
    y: camera.position.y,
    z: camera.position.z,
  };
  const st = Date.now();

  (function u() {
    const e = Math.min(1, (Date.now() - st) / 800);
    const ez = 1 - Math.pow(1 - e, 3);
    camera.position.set(
      start.x + (target.x - start.x) * ez,
      start.y + (target.y - start.y) * ez,
      start.z + (target.z - start.z) * ez,
    );
    camera.lookAt(0, 0, 0);
    if (e < 1) requestAnimationFrame(u);
  })();
}

function toggleRotate() {
  autoRotate = !autoRotate;
  document.getElementById("rotateBtn").classList.toggle("active", autoRotate);
}

export function setIsPlaying(value) {
  isPlaying = value;
}
