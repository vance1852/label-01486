import * as THREE from "three";
import vertexShader from "../../shaders/terrain.vert.glsl?raw";
import fragmentShader from "../../shaders/terrain.frag.glsl?raw";
import { Config } from "./config.js";
import { scene } from "./scene.js";

export let terrain, terrainUniforms;

export function initTerrain() {
  const geo = new THREE.PlaneGeometry(20, 20, 256, 256);
  geo.rotateX(-Math.PI / 2);

  terrainUniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uSubsidenceDepth: { value: Config.subsidenceDepth },
    uErosionIntensity: { value: Config.erosionIntensity },
    uRidgeDensity: { value: Config.ridgeDensity },
    uSedimentThickness: { value: Config.sedimentThickness },
    uAridRate: { value: Config.aridRate },
  };

  terrain = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: terrainUniforms,
      side: THREE.DoubleSide,
    }),
  );

  terrain.receiveShadow = true;
  scene.add(terrain);
}

export function updateTerrainUniforms() {
  if (terrainUniforms) {
    terrainUniforms.uProgress.value = Config.progress;
    terrainUniforms.uSubsidenceDepth.value = Config.subsidenceDepth;
    terrainUniforms.uErosionIntensity.value = Config.erosionIntensity;
    terrainUniforms.uRidgeDensity.value = Config.ridgeDensity;
    terrainUniforms.uSedimentThickness.value = Config.sedimentThickness;
    terrainUniforms.uAridRate.value = Config.aridRate;
  }
}
