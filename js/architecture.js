import * as THREE from "three";

const FLOOR_Y = 0.5;
const WALL_H = 10.0; // 10 ft ceiling height (Y = 0.5 to 10.5)

function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds a wall along X or Z with rectangular cutouts (doors/windows).
 * axis: "x" (wall runs along X, fixed Z) or "z" (wall runs along Z, fixed X).
 * openings: sorted array of { start, end, bottom, top } in local wall coordinates (relative to FLOOR_Y for Y).
 */
function buildWallWithOpenings(parent, { axis, fixedPos, start, end, thickness, mat, openings = [] }) {
  const sorted = [...openings].sort((a, b) => a.start - b.start);
  let cursor = start;

  const placeSegment = (s, e, y0, y1) => {
    const len = e - s;
    const h = y1 - y0;
    if (len <= 0.01 || h <= 0.01) return;
    const mid = (s + e) * 0.5;
    const yMid = FLOOR_Y + (y0 + y1) * 0.5;
    if (axis === "x") {
      addBox(parent, len, h, thickness, mid, yMid, fixedPos, mat);
    } else {
      addBox(parent, thickness, h, len, fixedPos, yMid, mid, mat);
    }
  };

  for (const op of sorted) {
    if (op.start > cursor) {
      placeSegment(cursor, op.start, 0, WALL_H);
    }
    if (op.bottom > 0) {
      placeSegment(op.start, op.end, 0, op.bottom);
    }
    if (op.top < WALL_H) {
      placeSegment(op.start, op.end, op.top, WALL_H);
    }
    cursor = op.end;
  }

  if (cursor < end) {
    placeSegment(cursor, end, 0, WALL_H);
  }
}

function addWindow(parent, { axis, fixedPos, start, end, bottom, top, mats }) {
  const len = end - start;
  const h = top - bottom;
  const mid = (start + end) * 0.5;
  const yMid = FLOOR_Y + (bottom + top) * 0.5;
  const frameDepth = 0.35;
  const frameThick = 0.12;

  const group = new THREE.Group();
  if (axis === "x") {
    group.position.set(mid, yMid, fixedPos);
  } else {
    group.position.set(fixedPos, yMid, mid);
    group.rotation.y = Math.PI / 2;
  }

  // Outer frame
  addBox(group, len, frameThick, frameDepth, 0, h / 2 - frameThick / 2, 0, mats.darkTrim);
  addBox(group, len, frameThick, frameDepth, 0, -h / 2 + frameThick / 2, 0, mats.darkTrim);
  addBox(group, frameThick, h, frameDepth, -len / 2 + frameThick / 2, 0, 0, mats.darkTrim);
  addBox(group, frameThick, h, frameDepth, len / 2 - frameThick / 2, 0, 0, mats.darkTrim);

  // Center mullion for wide windows
  if (len >= 4.0) {
    addBox(group, 0.08, h - frameThick * 2, frameDepth * 0.8, 0, 0, 0, mats.darkTrim);
  }
  if (len >= 6.0) {
    addBox(group, 0.08, h - frameThick * 2, frameDepth * 0.8, -len / 4, 0, 0, mats.darkTrim);
    addBox(group, 0.08, h - frameThick * 2, frameDepth * 0.8, len / 4, 0, 0, mats.darkTrim);
  }

  // Glass pane
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(len - frameThick * 2, h - frameThick * 2, 0.06),
    mats.glass
  );
  glass.castShadow = false;
  glass.receiveShadow = false;
  group.add(glass);

  parent.add(group);
}

function addDoor(parent, { axis, fixedPos, start, end, top, mats, isMain = false, openAngle = 0.35 }) {
  const w = end - start;
  const h = top;
  const mid = (start + end) * 0.5;
  const frameThick = 0.14;
  const frameDepth = 0.52;

  const group = new THREE.Group();
  if (axis === "x") {
    group.position.set(mid, FLOOR_Y + h / 2, fixedPos);
  } else {
    group.position.set(fixedPos, FLOOR_Y + h / 2, mid);
    group.rotation.y = Math.PI / 2;
  }

  // Door frame
  addBox(group, w, frameThick, frameDepth, 0, h / 2 - frameThick / 2, 0, mats.woodWalnut);
  addBox(group, frameThick, h, frameDepth, -w / 2 + frameThick / 2, 0, 0, mats.woodWalnut);
  addBox(group, frameThick, h, frameDepth, w / 2 - frameThick / 2, 0, 0, mats.woodWalnut);

  // Door leaf pivoted on left jamb
  const leafW = w - frameThick * 2;
  const leafH = h - frameThick;
  const pivot = new THREE.Group();
  pivot.position.set(-leafW / 2, -frameThick / 2, 0);
  pivot.rotation.y = openAngle;

  const doorMat = isMain ? mats.woodTeak : mats.woodWalnut;
  addBox(pivot, leafW, leafH, 0.14, leafW / 2, 0, 0, doorMat);

  if (isMain) {
    // Vertical glass sidelight strip & modern stainless pull handle
    addBox(pivot, 0.35, leafH - 1.0, 0.16, leafW * 0.25, 0, 0, mats.glass, false, false);
    addBox(pivot, 0.06, 2.6, 0.06, leafW - 0.35, 0, 0.14, mats.chrome);
    addBox(pivot, 0.06, 2.6, 0.06, leafW - 0.35, 0, -0.14, mats.chrome);
  } else {
    // Lever handle
    addBox(pivot, 0.32, 0.05, 0.06, leafW - 0.3, -0.3, 0.11, mats.chrome);
    addBox(pivot, 0.32, 0.05, 0.06, leafW - 0.3, -0.3, -0.11, mats.chrome);
  }

  group.add(pivot);
  parent.add(group);
}

export function buildArchitecture(scene, mats) {
  const houseGroup = new THREE.Group();
  const structureGroup = new THREE.Group();
  const roofGroup = new THREE.Group();
  houseGroup.add(structureGroup);
  houseGroup.add(roofGroup);
  scene.add(houseGroup);

  // 1. Ground & Surrounding Context Pad
  const surround = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: 0xd5cfc4, roughness: 0.95 }));
  surround.rotation.x = -Math.PI / 2;
  surround.position.y = -0.04;
  surround.receiveShadow = true;
  structureGroup.add(surround);

  // 30x40 Plot Base
  addBox(structureGroup, 30, 0.5, 40, 0, 0.25, 0, mats.roofConcrete, false, true);

  // 2. Room-Specific Flooring (top at Y = 0.52 so it sits cleanly on the slab)
  const addFloor = (w, d, x, z, mat) => addBox(structureGroup, w, 0.06, d, x, FLOOR_Y - 0.01, z, mat, false, true);
  // Bedroom 1 (11 x 12)
  addFloor(11.3, 12.4, -8.8, -13.3, mats.oakFloor);
  // Bedroom 2 (11 x 12)
  addFloor(11.3, 12.4, -8.8, 9.9, mats.oakFloor);
  // Toilet 1 & 2
  addFloor(7.3, 5.2, -10.8, -4.4, mats.bathFloorTile);
  addFloor(7.3, 5.2, -10.8, 1.0, mats.bathFloorTile);
  // Living Hall + Alcove
  addFloor(17.5, 22.8, 5.8, 0.3, mats.hallTile);
  addFloor(4.4, 11.2, -5.0, -1.7, mats.hallTile);
  // Kitchen & Utility
  addFloor(11.8, 8.2, 3.0, -15.3, mats.hallTile);
  addFloor(5.6, 8.2, 11.8, -15.3, mats.bathFloorTile);

  // Porch Floor & Steps (X = -2.8 to +4.5, Z = +12.0 to +18.2)
  addBox(structureGroup, 7.4, 0.54, 6.2, 0.85, 0.27, 15.1, mats.paver, true, true);
  // 3 Wide Steps down to front walk
  addBox(structureGroup, 7.4, 0.36, 0.7, 0.85, 0.18, 18.55, mats.paver, true, true);
  addBox(structureGroup, 7.4, 0.20, 0.7, 0.85, 0.10, 19.25, mats.paver, true, true);
  addBox(structureGroup, 7.4, 0.08, 0.7, 0.85, 0.04, 19.95, mats.paver, true, true);

  // Front Garden Lawn & Planters
  // Right Front Garden (X = +4.5 to +15.0, Z = +12.0 to +20.0)
  addBox(structureGroup, 10.5, 0.16, 8.0, 9.75, 0.08, 16.0, mats.grass, false, true);
  // Left Front Planter Strip (X = -15.0 to -2.8, Z = +16.6 to +20.0)
  addBox(structureGroup, 12.2, 0.18, 3.4, -8.9, 0.09, 18.3, mats.grass, false, true);

  // Low Modern Perimeter Wall & Gate at Z = +20.0
  addBox(structureGroup, 12.2, 1.8, 0.4, -8.9, 0.9, 19.85, mats.whiteWall);
  addBox(structureGroup, 10.5, 1.8, 0.4, 9.75, 0.9, 19.85, mats.whiteWall);
  addBox(structureGroup, 0.4, 1.8, 3.6, -14.8, 0.9, 18.2, mats.whiteWall);
  addBox(structureGroup, 0.4, 1.8, 8.2, 14.8, 0.9, 16.0, mats.whiteWall);
  // Gate pillars
  addBox(structureGroup, 0.7, 3.2, 0.7, -2.9, 1.6, 19.85, mats.beigeWall);
  addBox(structureGroup, 0.7, 3.2, 0.7, 4.6, 1.6, 19.85, mats.beigeWall);
  // Modern slatted wood/steel gate (partially open)
  const gate = new THREE.Group();
  gate.position.set(-2.5, 1.3, 19.85);
  gate.rotation.y = -0.35;
  addBox(gate, 3.4, 2.2, 0.1, 1.7, 0, 0, mats.darkTrim);
  for (let i = 0; i < 6; i++) {
    addBox(gate, 3.2, 0.18, 0.14, 1.7, -0.8 + i * 0.32, 0, mats.woodTeak);
  }
  structureGroup.add(gate);

  // 3. Exterior & Interior Walls
  // West Exterior Wall (X = -14.675)
  const westOpenings = [
    { start: -15.8, end: -10.8, bottom: 2.8, top: 8.2 }, // Bed 1
    { start: -5.6, end: -3.2, bottom: 5.5, top: 8.2 },   // Toilet 1
    { start: -0.2, end: 2.2, bottom: 5.5, top: 8.2 },    // Toilet 2
    { start: 7.2, end: 12.2, bottom: 2.8, top: 8.2 },    // Bed 2
  ];
  buildWallWithOpenings(structureGroup, {
    axis: "z", fixedPos: -14.675, start: -20.0, end: 16.6, thickness: 0.65, mat: mats.whiteWall, openings: westOpenings,
  });
  westOpenings.forEach((op) => addWindow(structureGroup, { axis: "z", fixedPos: -14.675, ...op, mats }));

  // North (Back) Exterior Wall (Z = -19.675)
  const northOpenings = [
    { start: -11.5, end: -6.5, bottom: 2.8, top: 8.2 }, // Bed 1
    { start: 0.5, end: 5.5, bottom: 3.8, top: 8.2 },    // Kitchen
    { start: 10.5, end: 13.0, bottom: 5.0, top: 8.2 },  // Utility
  ];
  buildWallWithOpenings(structureGroup, {
    axis: "x", fixedPos: -19.675, start: -15.0, end: 15.0, thickness: 0.65, mat: mats.whiteWall, openings: northOpenings,
  });
  northOpenings.forEach((op) => addWindow(structureGroup, { axis: "x", fixedPos: -19.675, ...op, mats }));

  // East Exterior Wall (X = +14.675)
  const eastOpenings = [
    { start: -4.0, end: 4.0, bottom: 1.5, top: 8.5 }, // Hall tall window
  ];
  buildWallWithOpenings(structureGroup, {
    axis: "z", fixedPos: 14.675, start: -20.0, end: 12.0, thickness: 0.65, mat: mats.whiteWall, openings: eastOpenings,
  });
  eastOpenings.forEach((op) => addWindow(structureGroup, { axis: "z", fixedPos: 14.675, ...op, mats }));

  // South (Front) Bedroom 2 Wall (Z = +16.275) — Beige feature facade
  const bed2FrontOp = [{ start: -12.0, end: -6.0, bottom: 2.0, top: 8.5 }];
  buildWallWithOpenings(structureGroup, {
    axis: "x", fixedPos: 16.275, start: -15.0, end: -2.8, thickness: 0.65, mat: mats.beigeWall, openings: bed2FrontOp,
  });
  bed2FrontOp.forEach((op) => addWindow(structureGroup, { axis: "x", fixedPos: 16.275, ...op, mats }));

  // Decorative Teak Wood Cladding Band on Bed 2 Front Facade
  for (let i = 0; i < 7; i++) {
    addBox(structureGroup, 0.22, 9.6, 0.14, -5.2 + i * 0.36, FLOOR_Y + 4.9, 16.65, mats.woodTeak);
  }

  // Porch Left Wall (X = -3.05, Z = 12.0 to 16.6)
  buildWallWithOpenings(structureGroup, {
    axis: "z", fixedPos: -3.05, start: 12.0, end: 16.6, thickness: 0.5, mat: mats.whiteWall, openings: [],
  });

  // South (Front) Hall Wall (Z = +11.675)
  const hallFrontOps = [
    { start: -1.2, end: 2.3, bottom: 0.0, top: 8.2 },  // Main Entrance Door
    { start: 6.0, end: 12.8, bottom: 1.2, top: 8.5 },  // Large Front Living Window
  ];
  buildWallWithOpenings(structureGroup, {
    axis: "x", fixedPos: 11.675, start: -3.3, end: 15.0, thickness: 0.65, mat: mats.whiteWall, openings: hallFrontOps,
  });
  addDoor(structureGroup, { axis: "x", fixedPos: 11.675, start: -1.2, end: 2.3, top: 8.2, mats, isMain: true, openAngle: 0.42 });
  addWindow(structureGroup, { axis: "x", fixedPos: 11.675, start: 6.0, end: 12.8, bottom: 1.2, top: 8.5, mats });

  // Vertical Wooden Louver Screen between Porch & Front Window
  for (let i = 0; i < 5; i++) {
    addBox(structureGroup, 0.18, 9.6, 0.45, 4.35 + i * 0.32, FLOOR_Y + 4.9, 12.2, mats.woodTeak);
  }

  // Porch Architectural Column (Front-Right of Porch)
  addBox(structureGroup, 0.85, 10.0, 0.85, 4.25, FLOOR_Y + 5.0, 17.7, mats.beigeWall);

  // 4. Interior Partition Walls
  // Bed 1 East Wall (X = -3.075, Z = -19.35 to -7.3)
  buildWallWithOpenings(structureGroup, {
    axis: "z", fixedPos: -3.075, start: -19.35, end: -7.3, thickness: 0.45, mat: mats.interiorWall,
    openings: [{ start: -11.0, end: -7.8, bottom: 0, top: 7.5 }],
  });
  addDoor(structureGroup, { axis: "z", fixedPos: -3.075, start: -11.0, end: -7.8, top: 7.5, mats, openAngle: -0.5 });

  // Bed 2 East Wall (X = -3.075, Z = 3.9 to 15.95)
  buildWallWithOpenings(structureGroup, {
    axis: "z", fixedPos: -3.075, start: 3.9, end: 15.95, thickness: 0.45, mat: mats.interiorWall,
    openings: [{ start: 4.4, end: 7.6, bottom: 0, top: 7.5 }],
  });
  addDoor(structureGroup, { axis: "z", fixedPos: -3.075, start: 4.4, end: 7.6, top: 7.5, mats, openAngle: 0.5 });

  // Bed 1 / Toilet 1 Wall (Z = -7.075)
  buildWallWithOpenings(structureGroup, {
    axis: "x", fixedPos: -7.075, start: -14.35, end: -2.85, thickness: 0.45, mat: mats.interiorWall,
  });

  // Toilet 1 / Toilet 2 Wall (Z = -1.675)
  buildWallWithOpenings(structureGroup, {
    axis: "x", fixedPos: -1.675, start: -14.35, end: -6.85, thickness: 0.45, mat: mats.interiorWall,
  });

  // Toilet 2 / Bed 2 Wall (Z = +3.725)
  buildWallWithOpenings(structureGroup, {
    axis: "x", fixedPos: 3.725, start: -14.35, end: -2.85, thickness: 0.45, mat: mats.interiorWall,
  });

  // Toilet 1 & 2 East Wall (X = -7.075)
  buildWallWithOpenings(structureGroup, {
    axis: "z", fixedPos: -7.075, start: -6.85, end: 3.5, thickness: 0.45, mat: mats.interiorWall,
    openings: [
      { start: -6.3, end: -3.8, bottom: 0, top: 7.2 },
      { start: -0.9, end: 1.6, bottom: 0, top: 7.2 },
    ],
  });
  addDoor(structureGroup, { axis: "z", fixedPos: -7.075, start: -6.3, end: -3.8, top: 7.2, mats, openAngle: -0.4 });
  addDoor(structureGroup, { axis: "z", fixedPos: -7.075, start: -0.9, end: 1.6, top: 7.2, mats, openAngle: 0.4 });

  // Kitchen / Hall Wall (Z = -11.125)
  buildWallWithOpenings(structureGroup, {
    axis: "x", fixedPos: -11.125, start: -2.85, end: 14.35, thickness: 0.45, mat: mats.interiorWall,
    openings: [
      { start: -2.5, end: 2.2, bottom: 0, top: 8.2 },   // Open Kitchen Archway
      { start: 10.2, end: 13.0, bottom: 0, top: 7.5 }, // Utility Door
    ],
  });
  addDoor(structureGroup, { axis: "x", fixedPos: -11.125, start: 10.2, end: 13.0, top: 7.5, mats, openAngle: 0.45 });

  // Kitchen / Utility Partition (X = +9.025)
  buildWallWithOpenings(structureGroup, {
    axis: "z", fixedPos: 9.025, start: -19.35, end: -11.35, thickness: 0.45, mat: mats.interiorWall,
  });

  // 5. Modern Contemporary Roof & Porch Overhang (Toggleable for Cutaway)
  const ROOF_Y = FLOOR_Y + WALL_H; // 10.5
  // Main roof slab
  addBox(roofGroup, 30.8, 0.75, 32.8, 0, ROOF_Y + 0.375, -3.9, mats.roofConcrete);
  // Bedroom 2 projecting roof slab
  addBox(roofGroup, 13.0, 0.95, 6.0, -9.0, ROOF_Y + 0.475, 14.4, mats.beigeWall);
  // Porch Cantilever Canopy (higher modern floating slab)
  addBox(roofGroup, 8.6, 0.65, 7.2, 0.85, ROOF_Y + 0.55, 15.1, mats.whiteWall);
  // Teak soffit under porch canopy
  addBox(roofGroup, 7.8, 0.08, 6.4, 0.85, ROOF_Y + 0.19, 15.1, mats.woodTeak);

  // Wooden Pergola Beams over Front Garden
  addBox(roofGroup, 10.8, 0.45, 0.45, 9.8, ROOF_Y + 0.35, 17.8, mats.darkTrim);
  for (let i = 0; i < 9; i++) {
    addBox(roofGroup, 0.28, 0.35, 6.2, 5.4 + i * 1.1, ROOF_Y + 0.35, 14.9, mats.woodTeak);
  }

  // Parapet Coping Rim
  addBox(roofGroup, 31.0, 0.45, 0.45, 0, ROOF_Y + 0.95, -20.1, mats.roofCap);
  addBox(roofGroup, 0.45, 0.45, 37.2, -15.2, ROOF_Y + 0.95, -1.6, mats.roofCap);
  addBox(roofGroup, 0.45, 0.45, 32.6, 15.2, ROOF_Y + 0.95, -3.9, mats.roofCap);

  return { houseGroup, structureGroup, roofGroup };
}
