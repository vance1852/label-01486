import "./style.css";
import * as THREE from "three";
import { initScene } from "./scene.js";
import { createTerrain, updateTerrainUniforms } from "./terrain.js";
import { createWater, updateWater } from "./water.js";
import { createWeatherEffects, updateWeatherEffects } from "./weather.js";
import {
  setupUI,
  updateUI,
  tickPlay,
  applyAutoRotate,
  setView,
  toggleRotate,
} from "./animation.js";

let scene, camera, renderer, controls;
let terrainUniforms, water, rainParticles, windParticles;
const clock = new THREE.Clock();

function init() {
  const container = document.getElementById("right-panel");

  const ctx = initScene(container);
  scene = ctx.scene;
  camera = ctx.camera;
  renderer = ctx.renderer;
  controls = ctx.controls;

  const terrainCtx = createTerrain(scene);
  terrainUniforms = terrainCtx.uniforms;

  water = createWater(scene);

  const weatherCtx = createWeatherEffects(scene);
  rainParticles = weatherCtx.rainParticles;
  windParticles = weatherCtx.windParticles;

  document.getElementById("loading").style.display = "none";
  window.addEventListener("resize", onResize);

  window.setView = (view) => setView(view, camera);
  window.toggleRotate = toggleRotate;

  setupUI();
  animate();
}

function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();
  if (terrainUniforms) {
    terrainUniforms.uTime.value = time;
    updateTerrainUniforms(terrainUniforms);
  }
  tickPlay();
  applyAutoRotate(camera, time);
  updateWater(water);
  updateWeatherEffects(rainParticles, windParticles);
  controls.update();
  renderer.render(scene, camera);
}

function onResize() {
  const c = document.getElementById("right-panel");
  camera.aspect = c.clientWidth / c.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(c.clientWidth, c.clientHeight);
}

init();
