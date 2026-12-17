import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { OBJExporter } from "three/addons/exporters/OBJExporter.js";

import { createMaterials } from "./materials.js";
import { buildArchitecture } from "./architecture.js";
import { buildFurniture } from "./furniture.js";
import { setupLighting } from "./lighting.js";

const container = document.getElementById("canvas-wrap");

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.2, 300);
camera.position.set(16, 11, 44);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.02;
controls.minDistance = 4;
controls.maxDistance = 95;
controls.target.set(0, 4, 2);

// Post-processing Composer with MSAA RenderTarget
const renderTarget = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
  type: THREE.HalfFloatType,
  samples: 4,
});
const composer = new EffectComposer(renderer, renderTarget);
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.22, 0.45, 0.92);
composer.addPass(bloomPass);
composer.addPass(new SMAAPass());
composer.addPass(new OutputPass());

// Build Scene
const mats = createMaterials();
const { houseGroup, roofGroup } = buildArchitecture(scene, mats);
const furnitureGroup = buildFurniture(scene, roofGroup, mats);
const { setMode } = setupLighting(scene, renderer);

// Camera Presets
const CAMERAS = {
  front: {
    pos: [12, 8.5, 42],
    target: [0, 4.5, 4],
    roof: true,
    label: "Front Elevation View",
  },
  aerial: {
    pos: [0, 52, 26],
    target: [0, 0, 0],
    roof: true,
    label: "Top 3D Aerial View",
  },
  cutaway: {
    pos: [32, 32, 34],
    target: [-1, 2, -1],
    roof: false,
    label: "Isometric Cutaway View",
  },
  living: {
    pos: [-1.8, 5.8, 9.2],
    target: [8.5, 3.8, -1.0],
    roof: true,
    label: "Interior Living Hall",
  },
  bedroom: {
    pos: [-4.2, 5.5, -8.5],
    target: [-11.5, 3.0, -14.2],
    roof: true,
    label: "Master Bedroom View",
  },
  kitchen: {
    pos: [-1.5, 5.8, -11.8],
    target: [4.2, 3.5, -18.2],
    roof: true,
    label: "Modular Kitchen View",
  },
};

let roofVisible = true;
const roofBtn = document.getElementById("btn-roof");
const viewButtons = document.querySelectorAll("[data-view]");
const lightButtons = document.querySelectorAll("[data-light]");

function setRoof(visible) {
  roofVisible = visible;
  roofGroup.visible = visible;
  roofBtn.classList.toggle("active", !visible);
  roofBtn.textContent = visible ? "Cutaway: Roof On" : "Cutaway: Roof Off";
}

let animCam = null;

function goToView(key) {
  const preset = CAMERAS[key];
  if (!preset) return;
  setRoof(preset.roof);
  viewButtons.forEach((b) => b.classList.toggle("active", b.dataset.view === key));

  animCam = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...preset.pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...preset.target),
    t: 0,
  };
}

viewButtons.forEach((btn) => {
  btn.addEventListener("click", () => goToView(btn.dataset.view));
});

roofBtn.addEventListener("click", () => setRoof(!roofVisible));

lightButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.light;
    setMode(mode);
    bloomPass.strength = mode === "evening" ? 0.42 : 0.2;
    lightButtons.forEach((b) => b.classList.toggle("active", b.dataset.light === mode));
  });
});

// 3D .OBJ Export
document.getElementById("btn-obj").addEventListener("click", () => {
  const exporter = new OBJExporter();
  const exportGroup = new THREE.Group();
  exportGroup.name = "Modern_30x40_House";
  exportGroup.add(houseGroup.clone());
  exportGroup.add(furnitureGroup.clone());
  const objText = exporter.parse(exportGroup);
  const blob = new Blob([objText], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = "house_30x40.obj";
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
});

// 4K Render Export
document.getElementById("btn-export").addEventListener("click", () => {
  const prevW = window.innerWidth;
  const prevH = window.innerHeight;
  const prevPR = renderer.getPixelRatio();

  renderer.setPixelRatio(1);
  renderer.setSize(3840, 2160, false);
  composer.setSize(3840, 2160);
  camera.aspect = 3840 / 2160;
  camera.updateProjectionMatrix();
  composer.render();

  const link = document.createElement("a");
  link.download = "modern-30x40-house-4k.png";
  link.href = renderer.domElement.toDataURL("image/png");
  link.click();

  // Restore viewport
  renderer.setPixelRatio(prevPR);
  renderer.setSize(prevW, prevH);
  composer.setSize(prevW, prevH);
  camera.aspect = prevW / prevH;
  camera.updateProjectionMatrix();
});

// Keyboard Shortcuts 1-6
window.addEventListener("keydown", (e) => {
  const keys = ["front", "aerial", "cutaway", "living", "bedroom", "kitchen"];
  const idx = Number(e.key) - 1;
  if (idx >= 0 && idx < keys.length) {
    goToView(keys[idx]);
  } else if (e.key.toLowerCase() === "r") {
    setRoof(!roofVisible);
  }
});

window.addEventListener("resize", () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
});

const timer = new THREE.Timer();
timer.connect(document);

function animate() {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);

  if (animCam) {
    animCam.t = Math.min(1, animCam.t + dt * 1.6);
    const ease = 1 - Math.pow(1 - animCam.t, 3);
    camera.position.lerpVectors(animCam.startPos, animCam.endPos, ease);
    controls.target.lerpVectors(animCam.startTarget, animCam.endTarget, ease);
    if (animCam.t >= 1) animCam = null;
  }

  controls.update();
  composer.render();
}

renderer.setAnimationLoop(animate);
