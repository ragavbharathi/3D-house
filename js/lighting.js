import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function setupLighting(scene, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const hemi = new THREE.HemisphereLight(0xdff0ff, 0x9c8b75, 0.75);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5e4, 2.8);
  sun.position.set(28, 36, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -28;
  sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 28;
  sun.shadow.camera.bottom = -28;
  sun.shadow.camera.near = 5;
  sun.shadow.camera.far = 110;
  sun.shadow.normalBias = 0.03;
  sun.shadow.bias = -0.0002;
  sun.shadow.radius = 2.5;
  scene.add(sun);

  // Interior & Exterior Architectural Lights
  const archLights = [];
  const addPoint = (color, intensity, distance, x, y, z) => {
    const l = new THREE.PointLight(color, intensity, distance, 1.8);
    l.position.set(x, y, z);
    scene.add(l);
    archLights.push({ light: l, base: intensity });
  };

  // Living Hall
  addPoint(0xffdfb4, 38, 28, 6.2, 8.2, 0.2);
  // Kitchen
  addPoint(0xfff0d8, 28, 20, 3.0, 8.8, -15.2);
  // Bedroom 1 & 2
  addPoint(0xffd7a3, 26, 20, -8.8, 8.5, -13.3);
  addPoint(0xffd7a3, 26, 20, -8.8, 8.5, 9.9);
  // Toilets
  addPoint(0xfff2e0, 16, 14, -10.8, 8.5, -4.4);
  addPoint(0xfff2e0, 16, 14, -10.8, 8.5, 1.0);
  // Porch & Front Garden Accent
  addPoint(0xffcf87, 32, 22, 0.85, 8.8, 15.0);
  addPoint(0xffcf87, 18, 16, 9.5, 3.2, 16.5);

  function setMode(mode) {
    if (mode === "day") {
      scene.background = new THREE.Color(0xdce8f2);
      scene.fog = new THREE.Fog(0xdce8f2, 70, 165);
      sun.color.setHex(0xfff6e8);
      sun.intensity = 2.9;
      sun.position.set(28, 38, 30);
      hemi.color.setHex(0xdff0ff);
      hemi.groundColor.setHex(0x9c8b75);
      hemi.intensity = 0.8;
      scene.environmentIntensity = 0.55;
      renderer.toneMappingExposure = 1.05;
      archLights.forEach(({ light, base }) => (light.intensity = base * 0.45));
    } else if (mode === "golden") {
      scene.background = new THREE.Color(0xf0cba8);
      scene.fog = new THREE.Fog(0xf0cba8, 65, 160);
      sun.color.setHex(0xffb469);
      sun.intensity = 3.2;
      sun.position.set(36, 14, 24);
      hemi.color.setHex(0xffd7b0);
      hemi.groundColor.setHex(0x6e5544);
      hemi.intensity = 0.65;
      scene.environmentIntensity = 0.42;
      renderer.toneMappingExposure = 1.08;
      archLights.forEach(({ light, base }) => (light.intensity = base * 1.1));
    } else {
      // evening
      scene.background = new THREE.Color(0x131a26);
      scene.fog = new THREE.Fog(0x131a26, 60, 155);
      sun.color.setHex(0x6b88b8);
      sun.intensity = 0.55;
      sun.position.set(-22, 32, 26);
      hemi.color.setHex(0x283852);
      hemi.groundColor.setHex(0x1a1714);
      hemi.intensity = 0.45;
      scene.environmentIntensity = 0.25;
      renderer.toneMappingExposure = 1.18;
      archLights.forEach(({ light, base }) => (light.intensity = base * 1.75));
    }
  }

  setMode("day");
  return { setMode, pmrem, envTex };
}
