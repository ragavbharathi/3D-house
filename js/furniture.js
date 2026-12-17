import * as THREE from "three";

const FY = 0.52;

function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

function addCyl(parent, rt, rb, h, segs, x, y, z, mat, cast = true, receive = true) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

function buildBed(parent, x, z, rotY, mats) {
  const g = new THREE.Group();
  g.position.set(x, FY, z);
  g.rotation.y = rotY;

  // Bed frame
  addBox(g, 6.4, 0.75, 5.4, 0, 0.375, 0, mats.woodWalnut);
  // Headboard (at -X local)
  addBox(g, 0.35, 3.6, 5.6, -3.05, 1.8, 0, mats.accentWall);
  addBox(g, 0.25, 3.7, 5.8, -3.15, 1.85, 0, mats.woodWalnut);
  // Mattress
  addBox(g, 6.0, 0.75, 5.0, 0.1, 1.1, 0, mats.bedSheet);
  // Duvet
  addBox(g, 4.2, 0.82, 5.1, 1.0, 1.12, 0, mats.bedDuvet);
  // 4 Pillows
  addBox(g, 1.0, 0.35, 1.9, -2.1, 1.65, -1.25, mats.cushionCream);
  addBox(g, 1.0, 0.35, 1.9, -2.1, 1.65, 1.25, mats.cushionCream);
  addBox(g, 0.65, 0.32, 1.4, -1.5, 1.62, -1.25, mats.cushionAccent);
  addBox(g, 0.65, 0.32, 1.4, -1.5, 1.62, 1.25, mats.cushionAccent);

  // Nightstands + Lamps
  for (const side of [-1, 1]) {
    const nz = side * 3.65;
    addBox(g, 1.4, 1.5, 1.4, -2.45, 0.75, nz, mats.woodWalnut);
    addCyl(g, 0.14, 0.22, 0.12, 16, -2.45, 1.56, nz, mats.chrome);
    addCyl(g, 0.06, 0.06, 0.6, 12, -2.45, 1.88, nz, mats.chrome);
    addCyl(g, 0.36, 0.48, 0.55, 20, -2.45, 2.3, nz, mats.warmEmissive, false, false);
  }

  // Area rug
  addBox(g, 7.6, 0.04, 8.6, 0.4, 0.02, 0, mats.bedRug, false, true);

  parent.add(g);
}

function buildWardrobe(parent, x, z, w, rotY, mats) {
  const g = new THREE.Group();
  g.position.set(x, FY, z);
  g.rotation.y = rotY;
  addBox(g, w, 7.2, 2.0, 0, 3.6, 0, mats.cabinetWhite);
  addBox(g, w * 0.48, 6.8, 0.08, -w * 0.245, 3.6, 1.01, mats.woodTeak);
  addBox(g, w * 0.48, 6.8, 0.08, w * 0.245, 3.6, 1.01, mats.woodTeak);
  addBox(g, 0.06, 2.2, 0.08, -0.25, 3.6, 1.08, mats.darkTrim);
  addBox(g, 0.06, 2.2, 0.08, 0.25, 3.6, 1.08, mats.darkTrim);
  parent.add(g);
}

function buildBathroom(parent, xCenter, zCenter, mats) {
  const g = new THREE.Group();
  g.position.set(xCenter, FY, zCenter);

  // WC (Toilet) against South-West corner of bath
  const wc = new THREE.Group();
  wc.position.set(-2.2, 0, 1.45);
  addCyl(wc, 0.55, 0.42, 1.3, 20, 0, 0.65, -0.2, mats.porcelain);
  addBox(wc, 1.25, 1.35, 0.55, 0, 1.55, 0.45, mats.porcelain);
  addBox(wc, 1.1, 0.12, 1.1, 0, 1.34, -0.2, mats.porcelain);
  g.add(wc);

  // Vanity Cabinet + Vessel Sink + Backlit Mirror (against South wall)
  addBox(g, 2.4, 1.6, 1.4, 0.7, 1.1, 1.5, mats.woodWalnut);
  addBox(g, 2.5, 0.12, 1.5, 0.7, 1.95, 1.5, mats.cabinetWhite);
  addCyl(g, 0.6, 0.45, 0.4, 24, 0.7, 2.2, 1.45, mats.porcelain);
  addCyl(g, 0.05, 0.05, 0.5, 12, 0.7, 2.25, 1.95, mats.chrome);
  // Mirror with warm LED halo
  addBox(g, 2.1, 2.5, 0.08, 0.7, 4.3, 2.12, mats.warmEmissive, false, false);
  addBox(g, 1.95, 2.35, 0.06, 0.7, 4.3, 2.07, mats.mirror, false, false);

  // Glass Shower Partition + Rainfall Shower (North-West corner)
  addBox(g, 0.08, 6.8, 2.4, -1.0, 3.4, -1.1, mats.glass, false, false);
  addBox(g, 0.1, 6.8, 0.1, -1.0, 3.4, 0.1, mats.chrome);
  addCyl(g, 0.38, 0.38, 0.08, 20, -2.5, 6.6, -1.5, mats.chrome);
  addBox(g, 0.08, 0.08, 1.0, -2.8, 6.65, -1.5, mats.chrome);

  parent.add(g);
}

function buildPlant(parent, x, y, z, scale, mats) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  // Ceramic pot
  addCyl(g, 0.55, 0.4, 1.1, 18, 0, 0.55, 0, mats.porcelain);
  addCyl(g, 0.5, 0.5, 0.05, 18, 0, 1.08, 0, mats.soil);
  // Stem
  addCyl(g, 0.06, 0.08, 2.4, 10, 0, 2.2, 0, mats.woodWalnut);
  // Leaf clusters
  const leafOffsets = [
    [0, 3.5, 0, 0.75],
    [0.45, 3.1, 0.3, 0.58],
    [-0.45, 2.9, -0.25, 0.55],
    [0.25, 2.6, -0.45, 0.5],
    [-0.3, 3.3, 0.42, 0.52],
  ];
  leafOffsets.forEach(([lx, ly, lz, r], idx) => {
    const leaf = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      idx % 2 === 0 ? mats.foliage : mats.foliageLight
    );
    leaf.position.set(lx, ly, lz);
    leaf.castShadow = true;
    g.add(leaf);
  });

  parent.add(g);
}

function buildShrub(parent, x, y, z, radius, mats) {
  const s = new THREE.Mesh(
    new THREE.IcosahedronGeometry(radius, 2),
    mats.foliageLight
  );
  s.position.set(x, y + radius * 0.75, z);
  s.scale.set(1.1, 0.85, 1.1);
  s.castShadow = true;
  s.receiveShadow = true;
  parent.add(s);
}

export function buildFurniture(scene, roofGroup, mats) {
  const furnitureGroup = new THREE.Group();
  scene.add(furnitureGroup);

  // ==========================================
  // 1. BEDROOM 1 (Top-Left: X -14.3..-3.3, Z -19.3..-7.3)
  // ==========================================
  buildBed(furnitureGroup, -10.8, -13.5, 0, mats);
  buildWardrobe(furnitureGroup, -6.2, -8.3, 4.6, Math.PI, mats);

  // ==========================================
  // 2. BEDROOM 2 (Bottom-Left: X -14.3..-3.3, Z 3.95..15.95)
  // ==========================================
  buildBed(furnitureGroup, -10.8, 9.8, 0, mats);
  buildWardrobe(furnitureGroup, -10.2, 5.0, 5.2, 0, mats);
  // Study / Vanity Desk in Bed 2
  addBox(furnitureGroup, 3.6, 0.14, 1.8, -5.5, FY + 2.4, 5.1, mats.woodTeak);
  addBox(furnitureGroup, 0.12, 2.4, 1.6, -7.1, FY + 1.2, 5.1, mats.darkTrim);
  addBox(furnitureGroup, 0.12, 2.4, 1.6, -3.9, FY + 1.2, 5.1, mats.darkTrim);

  // ==========================================
  // 3. TOILET 1 & TOILET 2
  // ==========================================
  buildBathroom(furnitureGroup, -10.8, -4.4, mats);
  buildBathroom(furnitureGroup, -10.8, 1.0, mats);

  // ==========================================
  // 4. LIVING HALL (X -2.85..14.35, Z -10.9..11.35)
  // ==========================================
  // Woven Area Rug
  addBox(furnitureGroup, 10.5, 0.04, 11.5, 6.2, FY + 0.02, 0.5, mats.livingRug, false, true);

  // Modern L-Shaped Sofa facing East (+X) toward TV
  const sofa = new THREE.Group();
  sofa.position.set(2.2, FY, 0.5);
  // Base & Seat cushions
  addBox(sofa, 2.9, 0.45, 9.2, 0, 0.45, 0, mats.woodWalnut);
  addBox(sofa, 2.8, 0.65, 9.0, 0.05, 0.95, 0, mats.sofaFabric);
  // Chaise extension on South side
  addBox(sofa, 5.4, 0.45, 3.0, 1.25, 0.45, 3.0, mats.woodWalnut);
  addBox(sofa, 5.3, 0.65, 2.9, 1.25, 0.95, 3.0, mats.sofaFabric);
  // Backrest & Armrests
  addBox(sofa, 0.65, 1.85, 9.2, -1.1, 1.45, 0, mats.sofaFabric);
  addBox(sofa, 2.9, 1.4, 0.55, 0, 1.2, -4.35, mats.sofaFabric);
  // Throw Pillows
  for (let i = -3.0; i <= 3.0; i += 2.0) {
    addBox(sofa, 0.45, 1.0, 1.35, -0.55, 1.65, i, i === 0 ? mats.cushionAccent : mats.cushionCream);
  }
  furnitureGroup.add(sofa);

  // Accent Lounge Chair
  const chair = new THREE.Group();
  chair.position.set(6.5, FY, -5.2);
  chair.rotation.y = -0.45;
  addBox(chair, 2.4, 0.5, 2.4, 0, 0.7, 0, mats.cushionAccent);
  addBox(chair, 2.4, 1.4, 0.45, 0, 1.5, -1.0, mats.cushionAccent);
  addBox(chair, 0.14, 0.7, 0.14, -1.0, 0.35, -1.0, mats.darkTrim);
  addBox(chair, 0.14, 0.7, 0.14, 1.0, 0.35, -1.0, mats.darkTrim);
  addBox(chair, 0.14, 0.7, 0.14, -1.0, 0.35, 1.0, mats.darkTrim);
  addBox(chair, 0.14, 0.7, 0.14, 1.0, 0.35, 1.0, mats.darkTrim);
  furnitureGroup.add(chair);

  // Coffee Table + Decor
  addBox(furnitureGroup, 2.8, 0.22, 4.4, 6.2, FY + 1.15, 0.2, mats.woodTeak);
  addBox(furnitureGroup, 2.4, 0.9, 3.8, 6.2, FY + 0.55, 0.2, mats.darkTrim);
  addBox(furnitureGroup, 1.1, 0.08, 1.4, 6.2, FY + 1.3, 0.6, mats.cabinetWhite);
  addCyl(furnitureGroup, 0.22, 0.16, 0.55, 16, 6.1, FY + 1.55, -0.7, mats.porcelain);

  // TV Console & 65" Flatscreen TV (East Wall, X = 13.5)
  addBox(furnitureGroup, 1.5, 1.4, 8.8, 13.5, FY + 0.7, 0.2, mats.woodWalnut);
  addBox(furnitureGroup, 1.6, 0.12, 9.0, 13.5, FY + 1.44, 0.2, mats.cabinetWhite);
  // TV Screen
  addBox(furnitureGroup, 0.18, 3.4, 6.0, 13.9, FY + 3.8, 0.2, mats.darkTrim);
  addBox(furnitureGroup, 0.2, 3.2, 5.75, 13.85, FY + 3.8, 0.2, mats.tvScreen, false, false);

  // Compact Dining Set in North-East Hall
  addBox(furnitureGroup, 3.8, 0.16, 5.6, 8.2, FY + 2.45, -7.2, mats.woodTeak);
  addCyl(furnitureGroup, 0.35, 0.65, 2.4, 16, 8.2, FY + 1.2, -7.2, mats.darkTrim);
  for (const dx of [-2.4, 2.4]) {
    for (const dz of [-1.4, 1.4]) {
      addBox(furnitureGroup, 1.2, 0.16, 1.2, 8.2 + dx, FY + 1.45, -7.2 + dz, mats.sofaFabric);
      addBox(furnitureGroup, 0.16, 1.5, 1.2, 8.2 + dx * 1.2, FY + 2.2, -7.2 + dz, mats.sofaFabric);
      addBox(furnitureGroup, 1.1, 1.4, 1.1, 8.2 + dx, FY + 0.7, -7.2 + dz, mats.darkTrim);
    }
  }

  // Indoor Potted Plant in Living Hall
  buildPlant(furnitureGroup, 12.6, FY, 9.6, 1.25, mats);
  buildPlant(furnitureGroup, -1.5, FY, 9.8, 1.0, mats);

  // Modern Pendant Chandelier (attached to roofGroup so it hides in Cutaway)
  const chand = new THREE.Group();
  chand.position.set(6.2, 10.5, 0.2);
  addCyl(chand, 0.04, 0.04, 2.4, 8, 0, -1.2, 0, mats.darkTrim);
  addCyl(chand, 1.6, 1.6, 0.12, 32, 0, -2.4, 0, mats.warmEmissive, false, false);
  roofGroup.add(chand);

  // ==========================================
  // 5. MODULAR KITCHEN (X -2.85..8.8, Z -19.35..-11.35)
  // ==========================================
  // North Counter & Base Cabinets
  addBox(furnitureGroup, 8.2, 2.8, 2.2, 2.6, FY + 1.4, -18.2, mats.woodTeak);
  addBox(furnitureGroup, 8.3, 0.16, 2.35, 2.6, FY + 2.88, -18.2, mats.countertop);
  // West Return Counter
  addBox(furnitureGroup, 2.2, 2.8, 5.4, -1.7, FY + 1.4, -15.6, mats.woodTeak);
  addBox(furnitureGroup, 2.35, 0.16, 5.5, -1.7, FY + 2.88, -15.6, mats.countertop);

  // 4-Burner Glass Hob & Chimney Hood
  addBox(furnitureGroup, 2.2, 0.08, 1.6, 0.8, FY + 2.98, -18.2, mats.darkTrim);
  for (const bx of [-0.45, 0.45]) {
    for (const bz of [-0.35, 0.35]) {
      addCyl(furnitureGroup, 0.22, 0.22, 0.05, 16, 0.8 + bx, FY + 3.04, -18.2 + bz, mats.brushedSteel);
    }
  }
  // Range Hood
  addBox(furnitureGroup, 2.4, 0.45, 1.8, 0.8, FY + 6.4, -18.3, mats.brushedSteel);
  addBox(furnitureGroup, 0.9, 3.0, 0.9, 0.8, FY + 8.1, -18.6, mats.brushedSteel);

  // Stainless Steel Sink & Faucet
  addBox(furnitureGroup, 2.0, 0.1, 1.4, 4.8, FY + 2.95, -18.2, mats.brushedSteel);
  addCyl(furnitureGroup, 0.05, 0.05, 0.8, 12, 4.8, FY + 3.35, -18.8, mats.chrome);

  // Upper Wall Cabinets + Under-Cabinet LED
  addBox(furnitureGroup, 2.2, 2.6, 1.3, -2.0, FY + 6.8, -16.0, mats.cabinetWhite);
  addBox(furnitureGroup, 2.2, 2.6, 1.3, -2.0, FY + 6.8, -13.6, mats.cabinetWhite);
  addBox(furnitureGroup, 0.12, 0.06, 4.4, -1.6, FY + 5.45, -14.8, mats.warmEmissive, false, false);

  // Double-Door Refrigerator
  addBox(furnitureGroup, 2.8, 6.2, 2.4, 7.3, FY + 3.1, -18.0, mats.brushedSteel);
  addBox(furnitureGroup, 0.06, 3.2, 0.12, 7.15, FY + 3.6, -16.75, mats.chrome);
  addBox(furnitureGroup, 0.06, 3.2, 0.12, 7.45, FY + 3.6, -16.75, mats.chrome);

  // ==========================================
  // 6. UTILITY AREA (X 9.25..14.35, Z -19.35..-11.35)
  // ==========================================
  // Washing Machine
  addBox(furnitureGroup, 2.1, 2.8, 2.1, 12.9, FY + 1.4, -18.0, mats.cabinetWhite);
  addCyl(furnitureGroup, 0.65, 0.65, 0.12, 24, 12.9, FY + 1.5, -16.92, mats.darkTrim);
  furnitureGroup.children[furnitureGroup.children.length - 1].rotation.x = Math.PI / 2;
  // Utility Sink Counter
  addBox(furnitureGroup, 2.4, 2.8, 2.0, 10.6, FY + 1.4, -18.1, mats.woodTeak);
  addBox(furnitureGroup, 2.45, 0.12, 2.1, 10.6, FY + 2.86, -18.1, mats.countertop);
  // Wall Shelves
  addBox(furnitureGroup, 2.2, 0.12, 1.0, 10.6, FY + 5.2, -18.6, mats.woodTeak);
  addBox(furnitureGroup, 2.2, 0.12, 1.0, 10.6, FY + 6.6, -18.6, mats.woodTeak);

  // ==========================================
  // 7. OUTDOOR LANDSCAPING & GARDEN LIGHTING
  // ==========================================
  // 5 Boxwood Shrubs along Front-Left Strip (matching 2D plan)
  for (let i = 0; i < 5; i++) {
    buildShrub(furnitureGroup, -13.2 + i * 2.2, 0.18, 18.2, 0.85, mats);
  }

  // Right Front Garden (Trees, Shrubs, Stepping Stones)
  buildPlant(furnitureGroup, 13.0, 0.16, 13.5, 1.7, mats);
  buildShrub(furnitureGroup, 12.2, 0.16, 17.5, 1.35, mats);
  buildShrub(furnitureGroup, 9.2, 0.16, 18.2, 1.05, mats);
  buildShrub(furnitureGroup, 6.2, 0.16, 14.2, 0.9, mats);
  buildShrub(furnitureGroup, 7.2, 0.16, 17.8, 0.8, mats);

  // Stepping pavers from porch/gate into garden
  for (let i = 0; i < 3; i++) {
    addBox(furnitureGroup, 1.8, 0.08, 1.2, 6.4 + i * 2.2, 0.18, 15.8, mats.paver, false, true);
  }

  // Porch Sconce Lights & Garden Bollards
  addBox(furnitureGroup, 0.25, 0.9, 0.25, -1.9, FY + 5.6, 12.1, mats.warmEmissive, false, false);
  addBox(furnitureGroup, 0.25, 0.9, 0.25, 3.0, FY + 5.6, 12.1, mats.warmEmissive, false, false);
  // Step LED strip
  addBox(furnitureGroup, 7.0, 0.06, 0.08, 0.85, 0.48, 18.2, mats.warmEmissive, false, false);
  // Garden bollard lights
  for (const [bx, bz] of [[5.2, 18.8], [13.8, 18.8], [-3.4, 18.8]]) {
    addBox(furnitureGroup, 0.25, 1.6, 0.25, bx, 0.9, bz, mats.darkTrim);
    addBox(furnitureGroup, 0.27, 0.25, 0.27, bx, 1.55, bz, mats.warmEmissive, false, false);
  }

  return furnitureGroup;
}
