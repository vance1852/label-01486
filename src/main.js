import "./style.css";
import * as THREE from "three";
import { Config } from "./modules/config.js";
import {
  initScene,
  scene,
  camera,
  renderer,
  controls,
  onResize,
} from "./modules/scene.js";
import {
  initTerrain,
  terrainUniforms,
  updateTerrainUniforms,
} from "./modules/terrain.js";
import { initWater, updateWater } from "./modules/water.js";
import { initWeatherEffects, updateWeatherEffects } from "./modules/weather.js";
import {
  setupUI,
  updateUI,
  isPlaying,
  autoRotate,
  setCallbacks,
} from "./modules/ui.js";

const clock = new THREE.Clock();

function init() {
  initScene();
  initTerrain();
  initWater();
  initWeatherEffects();

  setCallbacks({
    onProgressChange: updateTerrainUniforms,
  });
  setupUI();
  updateUI();

  document.getElementById("loading").style.display = "none";

  window.addEventListener("resize", onResize);

  animate();
}

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  if (terrainUniforms) terrainUniforms.uTime.value = time;

  if (isPlaying && Config.progress < 1) {
    Config.progress += 0.0006;
    document.getElementById("progress-slider").value = Config.progress * 100;
    updateUI();
  }

  if (autoRotate) {
    const a = time * 0.2;
    camera.position.x = Math.sin(a) * 18;
    camera.position.z = Math.cos(a) * 18;
    camera.lookAt(0, 0, 0);
  }

  updateTerrainUniforms();
  updateWater();
  updateWeatherEffects();

  controls.update();
  renderer.render(scene, camera);
}

init();
