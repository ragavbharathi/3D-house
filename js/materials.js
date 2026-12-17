import * as THREE from "three";
import {
  createWoodTexture,
  createTileTexture,
  createStuccoTexture,
  createGrassTexture,
  createStonePaverTexture,
  createRugTexture,
} from "./textures.js";

export function createMaterials() {
  const whiteStuccoTex = createStuccoTexture("#f5f1ea", "#e2dad0", 6, 3);
  const beigeStuccoTex = createStuccoTexture("#dfd1be", "#c8b79f", 5, 3);
  const oakFloorTex = createWoodTexture("#b68658", "#805430", 4, 4);
  const walnutWoodTex = createWoodTexture("#6b4428", "#432816", 2, 2);
  const teakSlatTex = createWoodTexture("#9e6b3f", "#6e4624", 3, 2);
  const hallTileTex = createTileTexture("#efe9df", "#d4cab9", 4, 5, 6);
  const bathTileTex = createTileTexture("#dde2e6", "#b8c0c7", 6, 3, 3);
  const bathFloorTex = createTileTexture("#8c959c", "#6a737a", 6, 3, 3);
  const grassTex = createGrassTexture(8, 8);
  const paverTex = createStonePaverTexture(3, 3);
  const livingRugTex = createRugTexture("#dcd3c6", "#8c745b");
  const bedRugTex = createRugTexture("#e5dfd6", "#a89886");

  return {
    // Exterior & Wall Materials
    whiteWall: new THREE.MeshStandardMaterial({
      map: whiteStuccoTex,
      color: 0xfaf7f2,
      roughness: 0.85,
      metalness: 0.02,
    }),
    beigeWall: new THREE.MeshStandardMaterial({
      map: beigeStuccoTex,
      color: 0xe6d7c3,
      roughness: 0.82,
      metalness: 0.02,
    }),
    interiorWall: new THREE.MeshStandardMaterial({
      color: 0xf4efe6,
      roughness: 0.88,
      metalness: 0.0,
    }),
    accentWall: new THREE.MeshStandardMaterial({
      color: 0xd9cbb8,
      roughness: 0.78,
      metalness: 0.02,
    }),
    darkTrim: new THREE.MeshStandardMaterial({
      color: 0x242629,
      roughness: 0.35,
      metalness: 0.65,
    }),
    woodTeak: new THREE.MeshStandardMaterial({
      map: teakSlatTex,
      roughness: 0.55,
      metalness: 0.04,
    }),
    woodWalnut: new THREE.MeshStandardMaterial({
      map: walnutWoodTex,
      roughness: 0.45,
      metalness: 0.05,
    }),
    oakFloor: new THREE.MeshStandardMaterial({
      map: oakFloorTex,
      roughness: 0.48,
      metalness: 0.04,
    }),
    hallTile: new THREE.MeshStandardMaterial({
      map: hallTileTex,
      roughness: 0.22,
      metalness: 0.06,
    }),
    bathWallTile: new THREE.MeshStandardMaterial({
      map: bathTileTex,
      roughness: 0.25,
      metalness: 0.05,
    }),
    bathFloorTile: new THREE.MeshStandardMaterial({
      map: bathFloorTex,
      roughness: 0.55,
      metalness: 0.04,
    }),
    paver: new THREE.MeshStandardMaterial({
      map: paverTex,
      roughness: 0.78,
      metalness: 0.02,
    }),
    grass: new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.92,
      metalness: 0.0,
    }),
    soil: new THREE.MeshStandardMaterial({
      color: 0x4b382a,
      roughness: 0.95,
      metalness: 0.0,
    }),
    roofConcrete: new THREE.MeshStandardMaterial({
      color: 0xe6e1d8,
      roughness: 0.85,
      metalness: 0.03,
    }),
    roofCap: new THREE.MeshStandardMaterial({
      color: 0x34373b,
      roughness: 0.5,
      metalness: 0.4,
    }),
    // Glass & Metals
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xdff2fa,
      metalness: 0.0,
      roughness: 0.05,
      transmission: 0.82,
      transparent: true,
      opacity: 0.48,
      ior: 1.5,
      thickness: 0.15,
      reflectivity: 0.9,
      side: THREE.DoubleSide,
    }),
    mirror: new THREE.MeshStandardMaterial({
      color: 0xeef5f8,
      metalness: 0.96,
      roughness: 0.04,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xd9dde0,
      metalness: 0.92,
      roughness: 0.16,
    }),
    brushedSteel: new THREE.MeshStandardMaterial({
      color: 0xbec4c8,
      metalness: 0.85,
      roughness: 0.3,
    }),
    // Furniture & Fabrics
    sofaFabric: new THREE.MeshStandardMaterial({
      color: 0xd6cfc5,
      roughness: 0.88,
      metalness: 0.0,
    }),
    cushionAccent: new THREE.MeshStandardMaterial({
      color: 0x9b6b4a,
      roughness: 0.82,
      metalness: 0.0,
    }),
    cushionCream: new THREE.MeshStandardMaterial({
      color: 0xf0ebe1,
      roughness: 0.85,
      metalness: 0.0,
    }),
    bedSheet: new THREE.MeshStandardMaterial({
      color: 0xf7f4ee,
      roughness: 0.86,
      metalness: 0.0,
    }),
    bedDuvet: new THREE.MeshStandardMaterial({
      color: 0xc9b9a6,
      roughness: 0.85,
      metalness: 0.0,
    }),
    livingRug: new THREE.MeshStandardMaterial({
      map: livingRugTex,
      roughness: 0.92,
      metalness: 0.0,
    }),
    bedRug: new THREE.MeshStandardMaterial({
      map: bedRugTex,
      roughness: 0.92,
      metalness: 0.0,
    }),
    countertop: new THREE.MeshStandardMaterial({
      color: 0x2b2d30,
      roughness: 0.18,
      metalness: 0.08,
    }),
    cabinetWhite: new THREE.MeshStandardMaterial({
      color: 0xf2eee8,
      roughness: 0.32,
      metalness: 0.04,
    }),
    porcelain: new THREE.MeshStandardMaterial({
      color: 0xfafafa,
      roughness: 0.12,
      metalness: 0.05,
    }),
    tvScreen: new THREE.MeshStandardMaterial({
      color: 0x0b0d10,
      roughness: 0.1,
      metalness: 0.25,
      emissive: 0x18222e,
      emissiveIntensity: 0.4,
    }),
    foliage: new THREE.MeshStandardMaterial({
      color: 0x3f7531,
      roughness: 0.78,
      metalness: 0.0,
    }),
    foliageLight: new THREE.MeshStandardMaterial({
      color: 0x5d9444,
      roughness: 0.75,
      metalness: 0.0,
    }),
    warmEmissive: new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: 0xffcf87,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    }),
    coolEmissive: new THREE.MeshStandardMaterial({
      color: 0xeaf4ff,
      emissive: 0xd6ebff,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
  };
}
