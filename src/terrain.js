import * as THREE from "three";
import { Config } from "./config.js";
import terrainVert from "./shaders/terrain.vert.glsl?raw";
import terrainFrag from "./shaders/terrain.frag.glsl?raw";

export function createTerrain(scene) {
  const geo = new THREE.PlaneGeometry(20, 20, 256, 256);
  geo.rotateX(-Math.PI / 2);

  const uniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uSubsidenceDepth: { value: Config.subsidenceDepth },
    uErosionIntensity: { value: Config.erosionIntensity },
    uRidgeDensity: { value: Config.ridgeDensity },
    uSedimentThickness: { value: Config.sedimentThickness },
    uAridRate: { value: Config.aridRate },
  };

  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      vertexShader: terrainVert,
      fragmentShader: terrainFrag,
      uniforms,
      side: THREE.DoubleSide,
    }),
  );
  mesh.receiveShadow = true;
  scene.add(mesh);

  return { mesh, uniforms };
}

export function updateTerrainUniforms(uniforms) {
  uniforms.uProgress.value = Config.progress;
  uniforms.uSubsidenceDepth.value = Config.subsidenceDepth;
  uniforms.uErosionIntensity.value = Config.erosionIntensity;
  uniforms.uRidgeDensity.value = Config.ridgeDensity;
  uniforms.uSedimentThickness.value = Config.sedimentThickness;
  uniforms.uAridRate.value = Config.aridRate;
}
