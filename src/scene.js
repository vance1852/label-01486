import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function initScene(container) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x020408, 0.012);

  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    1000,
  );
  camera.position.set(15, 12, 15);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minDistance = 5;
  controls.maxDistance = 50;

  setupLights(scene);
  setupStars(scene);

  return { scene, camera, renderer, controls };
}

function setupLights(scene) {
  scene.add(new THREE.AmbientLight(0x404050, 1.2));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
  dirLight.position.set(-10, 20, 10);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  scene.add(dirLight);
  const p1 = new THREE.PointLight(0xffaa00, 0.6, 100);
  p1.position.set(20, 15, -20);
  scene.add(p1);
  const p2 = new THREE.PointLight(0x00f3ff, 0.4, 50);
  p2.position.set(-15, 5, 15);
  scene.add(p2);
}

function setupStars(scene) {
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(400 * 3);
  for (let i = 0; i < 400; i++) {
    const t = Math.random() * Math.PI * 2,
      p = Math.random() * Math.PI,
      r = 70 + Math.random() * 30;
    starPos[i * 3] = r * Math.sin(p) * Math.cos(t);
    starPos[i * 3 + 1] = r * Math.cos(p) * 0.5 + 15;
    starPos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  scene.add(
    new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0x8ab4f8, size: 0.4 }),
    ),
  );
}
