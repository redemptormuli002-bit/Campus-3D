
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import './style.css';

const mount = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9d5d2);
scene.fog = new THREE.Fog(0xb9d5d2, 48, 110);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
camera.position.set(38, 32, 42);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0, 0);
controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 12;
controls.maxDistance = 70;

const hemi = new THREE.HemisphereLight(0xe6f4ff, 0x687b50, 2.1);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff0d5, 3.2);
sun.position.set(-18, 30, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -40;
sun.shadow.camera.right = 40;
sun.shadow.camera.top = 40;
sun.shadow.camera.bottom = -40;
sun.shadow.bias = -0.0002;
scene.add(sun);

const materials = {
  grass: new THREE.MeshStandardMaterial({ color: 0x78a66d, roughness: 1 }),
  road: new THREE.MeshStandardMaterial({ color: 0x454f50, roughness: 0.9 }),
  concrete: new THREE.MeshStandardMaterial({ color: 0xc8c9bd, roughness: 0.85 }),
  wall: new THREE.MeshStandardMaterial({ color: 0xe6dfcc, roughness: 0.8 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf2f0e7, roughness: 0.75 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x5c9eaa, metalness: 0.25, roughness: 0.22 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x465b55, roughness: 0.75 }),
  accent: new THREE.MeshStandardMaterial({ color: 0xc58a50, roughness: 0.65 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x34443f, roughness: 0.7 }),
  gate: new THREE.MeshStandardMaterial({ color: 0x202c2a, metalness: 0.7, roughness: 0.3 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xe5bd42 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x98613c, roughness: 0.9 })
};

function box(parent, name, x, y, z, w, h, d, material, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(110, 110),
  materials.grass
);
ground.name = 'Campus ground';
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);

const campus = new THREE.Group();
campus.name = 'Campus';
scene.add(campus);

box(campus, 'Main access road', 0, -0.035, 15, 58, 0.08, 7, materials.road, false);
box(campus, 'Central walkway', 0, 0.015, 1, 5, 0.08, 28, materials.concrete, false);
box(campus, 'Cross walkway', 0, 0.02, -5, 35, 0.08, 3, materials.concrete, false);

for (let x = -26; x <= 26; x += 4) {
  box(campus, 'Road marking', x, 0.012, 15, 1.7, 0.015, 0.12, materials.white, false);
}

function makeBuilding(id, title, x, z, w, d, h, wallMat, roofMat) {
  const group = new THREE.Group();
  group.name = title;
  group.position.set(x, 0, z);

  box(group, `${title} structure`, 0, h / 2, 0, w, h, d, wallMat);
  box(group, `${title} roof`, 0, h + 0.18, 0, w + 0.5, 0.36, d + 0.5, roofMat);
  box(group, `${title} entrance canopy`, 0, 2.2, d / 2 + 0.42, w * 0.35, 0.25, 1.1, materials.accent);
  box(group, `${title} entrance door`, 0, 1.05, d / 2 + 0.055, 1.15, 2.1, 0.12, materials.dark);

  const columns = Math.max(3, Math.floor(w / 2.2));

  for (let i = 0; i < columns; i++) {
    const wx = -w / 2 + (i + 0.5) * w / columns;
    box(group, `${title} window`, wx, h * 0.58, d / 2 + 0.035, 0.9, 1.25, 0.08, materials.glass, false);

    if (h > 7) {
      box(group, `${title} upper window`, wx, h * 0.82, d / 2 + 0.035, 0.9, 1.1, 0.08, materials.glass, false);
    }
  }

  campus.add(group);
  return group;
}

const buildings = {
  main: makeBuilding('main', 'Main Administration Building', -10, -11, 12, 7, 8, materials.wall, materials.roof),
  library: makeBuilding('library', 'University Library', 10, -11, 13, 8, 7, materials.white, materials.accent),
  lecture: makeBuilding('lecture', 'Lecture Halls', -13, 2, 12, 8, 6, materials.white, materials.roof),
  lab: makeBuilding('lab', 'Computer Laboratory', 13, 2, 11, 8, 6, materials.wall, materials.accent)
};

function createBuildingLabel(text, x, y, z) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;

  const context = canvas.getContext('2d');
  context.fillStyle = '#203b32';
  context.fillRect(0, 0, 512, 128);
  context.fillStyle = '#ffffff';
  context.font = 'bold 38px Arial';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, 256, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  label.position.set(x, y, z);
  label.scale.set(6, 1.5, 1);
  campus.add(label);
}

createBuildingLabel('MAIN ADMINISTRATION', -10, 9.5, -11);
createBuildingLabel('UNIVERSITY LIBRARY', 10, 8.5, -11);
createBuildingLabel('LECTURE HALLS', -13, 7.5, 2);
createBuildingLabel('COMPUTER LABORATORY', 13, 7.5, 2);

box(buildings.library, 'Library glass frontage', 0, 3.3, 4.08, 8.5, 3.4, 0.1, materials.glass, false);
box(buildings.library, 'Library sign panel', 0, 6.2, 4.18, 4.5, 0.65, 0.12, materials.dark, false);

function createFacilitySign(parent, text, x, y, z, width = 5) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#173c32';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  sign.position.set(x, y, z);
  sign.scale.set(width, 1.25, 1);
  parent.add(sign);
}

function createFountain() {
  const fountain = new THREE.Group();
  fountain.name = 'Central fountain';

  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.4, 0.45, 32),
    materials.concrete
  );
  basin.position.set(0, 0.22, -5);
  basin.castShadow = true;
  fountain.add(basin);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 1.9, 0.12, 32),
    new THREE.MeshStandardMaterial({
      color: 0x4dabc1,
      metalness: 0.3,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9
    })
  );
  water.position.set(0, 0.5, -5);
  fountain.add(water);

  const jets = [];
  const ripples = [];

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;

    for (let j = 0; j < 3; j++) {
      const droplet = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 12, 10),
        new THREE.MeshStandardMaterial({
          color: 0x9be8f5,
          transparent: true,
          opacity: 0.88
        })
      );
      fountain.add(droplet);
      jets.push({ mesh: droplet, angle, phase: j / 3 + i * 0.07 });
    }

    const ripple = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.025, 8, 48),
      new THREE.MeshStandardMaterial({
        color: 0xb5f2f8,
        transparent: true,
        opacity: 0.65
      })
    );
    ripple.rotation.x = Math.PI / 2;
    ripple.position.set(Math.cos(angle) * 1.35, 0.58, -5 + Math.sin(angle) * 1.35);
    fountain.add(ripple);
    ripples.push({ mesh: ripple, phase: i * 0.4 });
  }

  const centerJet = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0xd2faff,
      emissive: 0x277b91,
      emissiveIntensity: 0.25
    })
  );
  centerJet.position.set(0, 0.72, -5);
  fountain.add(centerJet);

  campus.add(fountain);
  return { water, jets, ripples, centerJet };
}

const fountainAnimation = createFountain();

const trunkMat = new THREE.MeshStandardMaterial({ color: 0x76513a });
const leafMats = [0x39764e, 0x4e8955, 0x659b5a].map(
  color => new THREE.MeshStandardMaterial({ color, roughness: 1 })
);

function tree(x, z, scale = 1) {
  const group = new THREE.Group();
  group.name = 'Campus tree';
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.7, 8), trunkMat);
  trunk.position.y = 0.85;
  trunk.castShadow = true;
  group.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 12, 10),
    leafMats[Math.floor(Math.abs(x + z)) % leafMats.length]
  );
  crown.position.y = 2.1;
  crown.scale.set(1, 1.15, 1);
  crown.castShadow = true;
  group.add(crown);

  campus.add(group);
}

[
  [-23, -18, 1.2], [-19, -3, 0.9], [-22, 9, 1.1],
  [-5, -20, 1], [5, -20, 1], [21, -18, 1.2],
  [22, -2, 1], [20, 9, 1.1], [-7, 10, 0.85],
  [7, 10, 0.85], [-25, 19, 1.1], [25, 19, 1.1],
  [-15, 19, 0.9], [15, 19, 0.9]
].forEach(([x, z, s]) => tree(x, z, s));

function createParking() {
  const parking = new THREE.Group();
  parking.name = 'Parking area';

  box(parking, 'Parking surface', 0, 0.015, 0, 13, 0.08, 8, materials.concrete, false);

  for (let i = 0; i < 5; i++) {
    box(parking, 'Parking bay line', -5 + i * 2.5, 0.07, 0, 0.08, 0.02, 6, materials.white, false);
  }

  box(parking, 'Parking entrance line', 0, 0.075, 4, 12, 0.025, 0.12, materials.yellow, false);

  const barrier = new THREE.Group();
  barrier.name = 'Parking barrier';
  barrier.position.set(0, 0, 4.5);

  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.16, 1.5, 12),
    materials.dark
  );
  post.position.set(-6, 0.75, 0);
  barrier.add(post);

  box(barrier, 'Parking barrier arm', 0, 1.5, 0, 12, 0.13, 0.16, materials.white);

  for (let i = -5; i <= 5; i += 1.5) {
    box(barrier, 'Barrier warning stripe', i, 1.5, -0.09, 0.6, 0.14, 0.025, materials.yellow, false);
  }

  parking.add(barrier);
  createFacilitySign(parking, 'PARKING', 0, 3.1, 0, 3.5);
  parking.position.set(19, 0, 15);
  campus.add(parking);
}

createParking();

function car(x, z, color) {
  const group = new THREE.Group();
  group.name = 'Campus vehicle';
  group.position.set(x, 0, z);

  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.15 });
  box(group, 'Vehicle body', 0, 0.65, 0, 2.4, 0.75, 1.2, bodyMat);
  box(group, 'Vehicle cabin', -0.15, 1.15, 0, 1.25, 0.55, 1.05, materials.glass);

  for (const wx of [-0.8, 0.8]) {
    for (const wz of [-0.67, 0.67]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.27, 0.16, 16),
        materials.dark
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.32, wz);
      group.add(wheel);
    }
  }

  campus.add(group);
  return group;
}

const cars = [
  car(15, 13, 0xc65e4b),
  car(19, 13, 0xe2b84f),
  car(23, 13, 0x4f7895)
];

function createLamp(x, z) {
  const pole = new THREE.Group();
  pole.name = 'Campus lamp';
  pole.position.set(x, 0, z);

  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8),
    materials.dark
  );
  post.position.y = 1.7;
  pole.add(post);

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 12, 8),
    new THREE.MeshStandardMaterial({
      color: 0xffe8a3,
      emissive: 0xffd16b,
      emissiveIntensity: 0.3
    })
  );
  lamp.position.y = 3.45;
  pole.add(lamp);

  const light = new THREE.PointLight(0xffd99a, 0.45, 9);
  light.position.y = 3.5;
  pole.add(light);

  campus.add(pole);
}

for (const [x, z] of [[-4, 8], [4, 8], [-4, -16], [4, -16], [-25, 15], [25, 15]]) {
  createLamp(x, z);
}

function createGate() {
  const gate = new THREE.Group();
  gate.name = 'Main entrance gate';

  box(gate, 'Entrance gate left pillar', -5, 1.8, 0, 1, 3.6, 1, materials.white);
  box(gate, 'Entrance gate right pillar', 5, 1.8, 0, 1, 3.6, 1, materials.white);
  box(gate, 'Left pillar base', -5, 0.2, 0, 1.35, 0.4, 1.35, materials.accent);
  box(gate, 'Right pillar base', 5, 0.2, 0, 1.35, 0.4, 1.35, materials.accent);
  box(gate, 'Entrance gate beam', 0, 3.65, 0, 11.5, 0.55, 1, materials.accent);

  box(gate, 'Gate left top rail', -2.5, 2.65, 0, 5, 0.15, 0.18, materials.gate);
  box(gate, 'Gate right top rail', 2.5, 2.65, 0, 5, 0.15, 0.18, materials.gate);
  box(gate, 'Gate left bottom rail', -2.5, 0.55, 0, 5, 0.15, 0.18, materials.gate);
  box(gate, 'Gate right bottom rail', 2.5, 0.55, 0, 5, 0.15, 0.18, materials.gate);

  for (let x = -4.8; x <= -0.3; x += 0.55) {
    box(gate, 'Left gate metal bar', x, 1.6, 0, 0.09, 2, 0.16, materials.gate);
  }

  for (let x = 0.3; x <= 4.8; x += 0.55) {
    box(gate, 'Right gate metal bar', x, 1.6, 0, 0.09, 2, 0.16, materials.gate);
  }

  gate.position.set(0, 0, 18.5);
  campus.add(gate);

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#173c32';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = '#d7ad64';
  ctx.lineWidth = 12;
  ctx.strokeRect(12, 12, 1000, 232);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 65px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MULTIMEDIA UNIVERSITY', 512, 105);
  ctx.fillStyle = '#e6c17b';
  ctx.font = 'bold 35px Arial';
  ctx.fillText('MAIN CAMPUS', 512, 185);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  sign.position.set(0, 3.75, 19.1);
  sign.scale.set(9.5, 2.3, 1);
  campus.add(sign);
}

createGate();

function createCrossing() {
  const crossing = new THREE.Group();
  crossing.name = 'Pedestrian crossing';

  for (let i = 0; i < 9; i++) {
    box(crossing, 'Pedestrian crossing stripe', -3.2 + i * 0.8, 0.035, 0, 0.48, 0.025, 5.2, materials.white, false);
  }

  crossing.position.set(0, 0, 15);
  campus.add(crossing);

  box(campus, 'Pedestrian crossing sign post', -4.5, 1.5, 10.7, 0.12, 3, 0.12, materials.dark);
  box(campus, 'Pedestrian crossing sign', -4.5, 3.1, 10.7, 0.9, 0.9, 0.12, materials.yellow);
  box(campus, 'Pedestrian crossing sign post', 4.5, 1.5, 10.7, 0.12, 3, 0.12, materials.dark);
  box(campus, 'Pedestrian crossing sign', 4.5, 3.1, 10.7, 0.9, 0.9, 0.12, materials.yellow);
}

createCrossing();

function createCafeteria() {
  const cafeteria = new THREE.Group();
  cafeteria.name = 'Campus Cafeteria';
  cafeteria.position.set(-22, 0, -9);

  box(cafeteria, 'Cafeteria building', 0, 2.3, 0, 8, 4.6, 6, materials.wall);
  box(cafeteria, 'Cafeteria roof', 0, 4.8, 0, 8.5, 0.35, 6.5, materials.roof);
  box(cafeteria, 'Cafeteria entrance', 0, 1.1, 3.05, 1.5, 2.2, 0.15, materials.dark);
  box(cafeteria, 'Cafeteria serving window', -2.2, 2.5, 3.08, 2.1, 1.2, 0.12, materials.glass);
  box(cafeteria, 'Cafeteria side window', 2.2, 2.5, 3.08, 2.1, 1.2, 0.12, materials.glass);
  createFacilitySign(cafeteria, 'CAMPUS CAFETERIA', 0, 5.8, 0, 5.5);

  for (const x of [-2.5, 2.5]) {
    const table = new THREE.Group();
    table.position.set(x, 0, 5);

    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.85, 0.16, 20),
      materials.wood
    );
    top.position.y = 0.9;
    table.add(top);

    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 0.85, 10),
      materials.dark
    );
    leg.position.y = 0.43;
    table.add(leg);

    cafeteria.add(table);
  }

  campus.add(cafeteria);
  return cafeteria;
}

buildings.cafeteria = createCafeteria();

const swimmingAnimations = [];

function createSwimmer(parent, x, z, shirtColor, phase) {
  const swimmer = new THREE.Group();
  swimmer.name = 'Student swimming in pool';
  swimmer.position.set(x, 0, z);

  const skin = new THREE.MeshStandardMaterial({ color: 0x9b6848 });
  const swimwear = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const limbMaterial = new THREE.MeshStandardMaterial({ color: 0x9b6848 });

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 12),
    swimwear
  );
  body.scale.set(1.5, 0.65, 0.8);
  body.position.set(0.12, 0.43, 0);
  swimmer.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 12),
    skin
  );
  head.position.set(-0.38, 0.58, 0);
  head.castShadow = true;
  swimmer.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x29201b })
  );
  hair.position.set(-0.38, 0.67, 0);
  swimmer.add(hair);

  const arms = [];

  for (const side of [-1, 1]) {
    const armPivot = new THREE.Group();
    armPivot.position.set(-0.02, 0.47, side * 0.22);

    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.09, 0.48, 10),
      limbMaterial
    );
    arm.rotation.z = Math.PI / 2;
    arm.position.x = 0.18;
    armPivot.add(arm);
    swimmer.add(armPivot);
    arms.push(armPivot);
  }

  const legs = [];

  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.065, 0.5, 10),
      limbMaterial
    );
    leg.position.set(0.55, 0.34, side * 0.12);
    leg.rotation.z = Math.PI / 2;
    swimmer.add(leg);
    legs.push(leg);
  }

  parent.add(swimmer);

  swimmingAnimations.push({
    swimmer,
    arms,
    legs,
    phase,
    startX: x,
    startZ: z
  });
}

function createSwimmingPool(recreation) {
  const pool = new THREE.Group();
  pool.name = 'Swimming pool';
  pool.position.set(8.5, 0, 0);

  const deckMaterial = new THREE.MeshStandardMaterial({
    color: 0xd9d5c7,
    roughness: 0.85
  });

  const poolWallMaterial = new THREE.MeshStandardMaterial({
    color: 0x287b91,
    roughness: 0.35
  });

  const waterMaterial = new THREE.MeshStandardMaterial({
    color: 0x20a9d0,
    metalness: 0.25,
    roughness: 0.18,
    transparent: true,
    opacity: 0.88
  });

  box(pool, 'Swimming pool deck', 0, 0.08, 0, 7.4, 0.16, 8.4, deckMaterial);

  box(pool, 'Pool bottom', 0, 0.18, 0, 6.5, 0.18, 7.3, poolWallMaterial);

  box(pool, 'Swimming pool water', 0, 0.36, 0, 6.25, 0.06, 7.05, waterMaterial, false);

  box(pool, 'Pool left edge', -3.35, 0.35, 0, 0.16, 0.18, 7.4, materials.white);
  box(pool, 'Pool right edge', 3.35, 0.35, 0, 0.16, 0.18, 7.4, materials.white);
  box(pool, 'Pool front edge', 0, 0.35, 3.7, 6.8, 0.18, 0.16, materials.white);
  box(pool, 'Pool back edge', 0, 0.35, -3.7, 6.8, 0.18, 0.16, materials.white);

  const laneMaterial = new THREE.MeshStandardMaterial({
    color: 0xe9f7f7,
    transparent: true,
    opacity: 0.75
  });

  for (const x of [-2, 0, 2]) {
    box(pool, 'Swimming lane marking', x, 0.405, 0, 0.045, 0.012, 6.5, laneMaterial, false);
  }

  for (const z of [-2.4, 2.4]) {
    box(pool, 'Pool lane end marking', 0, 0.41, z, 6.2, 0.012, 0.06, laneMaterial, false);
  }

  const ladderMaterial = new THREE.MeshStandardMaterial({
    color: 0xbfc8ca,
    metalness: 0.8,
    roughness: 0.25
  });

  for (const x of [-0.35, 0.35]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 1.35, 12),
      ladderMaterial
    );
    rail.position.set(x, 0.75, 3.72);
    rail.rotation.z = -0.18;
    pool.add(rail);
  }

  for (let y = 0.35; y <= 0.95; y += 0.25) {
    const step = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.8, 12),
      ladderMaterial
    );
    step.rotation.z = Math.PI / 2;
    step.position.set(0, y, 3.9);
    pool.add(step);
  }

  const rippleMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4faff,
    transparent: true,
    opacity: 0.65
  });

  const poolRipples = [];

  for (let i = 0; i < 7; i++) {
    const ripple = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.018, 6, 32),
      rippleMaterial.clone()
    );
    ripple.rotation.x = Math.PI / 2;
    ripple.position.set(-2.4 + (i % 3) * 2.1, 0.43, -2.5 + Math.floor(i / 3) * 2.2);
    pool.add(ripple);
    poolRipples.push({ mesh: ripple, phase: i * 0.7 });
  }

  createSwimmer(pool, -1.7, -1.6, 0xf0a34a, 0);
  createSwimmer(pool, 0.4, 0.3, 0xe45d65, 1.5);
  createSwimmer(pool, 1.6, 2.1, 0x477fbd, 3);

  const loungerMaterial = new THREE.MeshStandardMaterial({
    color: 0xf1eee4,
    roughness: 0.75
  });

  const loungerFrame = new THREE.MeshStandardMaterial({
    color: 0x34443f,
    roughness: 0.65
  });

  for (const z of [-2.1, 0, 2.1]) {
    const lounger = new THREE.Group();
    lounger.name = 'Poolside sun lounger';
    lounger.position.set(4.1, 0, z);
    lounger.rotation.y = -0.18;

    box(lounger, 'Sun lounger seat', 0, 0.38, 0, 0.9, 0.12, 1.7, loungerMaterial);
    box(lounger, 'Sun lounger backrest', 0, 0.65, -0.55, 0.9, 0.12, 0.65, loungerMaterial);

    for (const x of [-0.35, 0.35]) {
      box(lounger, 'Sun lounger leg', x, 0.2, 0, 0.07, 0.4, 0.07, loungerFrame);
    }

    pool.add(lounger);
  }

  createFacilitySign(pool, 'SWIMMING POOL', 0, 2.1, -4.2, 4.5);

  recreation.add(pool);

  return poolRipples;
}

function createRecreationArea() {
  const recreation = new THREE.Group();
  recreation.name = 'Student Recreation Centre';
  recreation.position.set(22, 0, -9);

  box(recreation, 'Recreation court surface', 0, 0.04, 0, 9, 0.08, 8, materials.road, false);

  box(recreation, 'Court outer line', 0, 0.1, -3.8, 8.5, 0.025, 0.08, materials.white, false);
  box(recreation, 'Court outer line', 0, 0.1, 3.8, 8.5, 0.025, 0.08, materials.white, false);
  box(recreation, 'Court side line', -4.2, 0.1, 0, 0.08, 0.025, 7.6, materials.white, false);
  box(recreation, 'Court side line', 4.2, 0.1, 0, 0.08, 0.025, 7.6, materials.white, false);
  box(recreation, 'Court centre line', 0, 0.1, 0, 0.08, 0.025, 7.6, materials.white, false);

  const hoop = new THREE.Group();
  hoop.position.set(0, 0, -3.2);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 3.2, 10),
    materials.dark
  );
  pole.position.y = 1.6;
  hoop.add(pole);

  box(hoop, 'Basket backboard', 0, 3.2, 0.45, 1.3, 0.9, 0.12, materials.white);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.045, 8, 24),
    materials.accent
  );
  ring.position.set(0, 2.85, 0.8);
  hoop.add(ring);

  recreation.add(hoop);

  const poolRipples = createSwimmingPool(recreation);

  createFacilitySign(recreation, 'STUDENT RECREATION', 0, 4.1, 0, 6);

  campus.add(recreation);

  return { recreation, poolRipples };
}

const recreationData = createRecreationArea();
buildings.recreation = recreationData.recreation;

const people = [];

function createPerson(x, z, shirtColor, trouserColor, standing = false) {
  const person = new THREE.Group();
  person.name = standing ? 'Campus security guard' : 'Student';
  person.position.set(x, 0, z);

  const shirt = new THREE.MeshStandardMaterial({ color: shirtColor });
  const trousers = new THREE.MeshStandardMaterial({ color: trouserColor });
  const skin = new THREE.MeshStandardMaterial({ color: 0x9b6848 });
  const shoes = new THREE.MeshStandardMaterial({ color: 0x252525 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.8, 12), shirt);
  torso.position.y = 1.25;
  torso.castShadow = true;
  person.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), skin);
  head.position.y = 1.83;
  head.castShadow = true;
  person.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.205, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x29201b })
  );
  hair.position.y = 1.9;
  person.add(hair);

  const arms = [];
  const legs = [];

  for (const side of [-1, 1]) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.29, 1.52, 0);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.65, 10), shirt);
    arm.position.y = -0.32;
    arm.castShadow = true;
    armPivot.add(arm);
    person.add(armPivot);
    arms.push(armPivot);

    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.13, 0.85, 0);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.72, 10), trousers);
    leg.position.y = -0.35;
    leg.castShadow = true;
    legPivot.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.3), shoes);
    shoe.position.set(0, -0.72, 0.07);
    legPivot.add(shoe);

    person.add(legPivot);
    legs.push(legPivot);
  }

  person.userData = {
    standing,
    arms,
    legs,
    startX: x,
    startZ: z,
    phase: Math.random() * Math.PI * 2
  };

  campus.add(person);
  people.push(person);
  return person;
}

createPerson(-2.2, 16.2, 0x345e9b, 0x292d3a, true);
createPerson(2.2, 16.2, 0xb65c45, 0x303030, true);
createPerson(-1.2, 10, 0x356e55, 0x293d70);
createPerson(1.2, 5, 0x9b5c9b, 0x353535);
createPerson(-1.3, 0, 0xd39b39, 0x304d75);
createPerson(1.1, -6, 0x3e7d9b, 0x343434);
createPerson(-1.2, -10, 0xb65c45, 0x333333);

function createUniformedStaff(x, z, role) {
  const group = new THREE.Group();
  group.name = role;
  group.position.set(x, 0, z);

  const isSecurity = role === 'Security guard';
  const uniform = new THREE.MeshStandardMaterial({
    color: isSecurity ? 0x172c50 : 0xe87525
  });
  const skin = new THREE.MeshStandardMaterial({ color: 0x9b6848 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x20252a });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.32), uniform);
  body.position.y = 1.25;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), skin);
  head.position.y = 1.85;
  group.add(head);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 0.12, 16),
    isSecurity ? dark : materials.yellow
  );
  cap.position.y = 2.08;
  group.add(cap);

  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.75, 10), dark);
    leg.position.set(side * 0.15, 0.42, 0);
    group.add(leg);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.65, 10), uniform);
    arm.position.set(side * 0.36, 1.28, 0);
    arm.rotation.z = side * -0.12;
    group.add(arm);
  }

  if (isSecurity) {
    box(group, 'Security badge', 0.13, 1.48, 0.17, 0.12, 0.18, 0.04, materials.yellow, false);
    box(group, 'Security belt', 0, 0.92, 0, 0.58, 0.09, 0.35, dark, false);
  } else {
    box(group, 'Reflective safety strip', 0, 1.38, 0.17, 0.56, 0.09, 0.04, materials.yellow, false);
    const broom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.8, 8),
      materials.wood
    );
    broom.position.set(0.55, 0.9, 0.1);
    broom.rotation.z = -0.25;
    group.add(broom);
  }

  campus.add(group);
  return group;
}

createUniformedStaff(-6.5, 18.5, 'Security guard');
createUniformedStaff(6.5, 18.5, 'Security guard');
createUniformedStaff(-19, -9, 'Maintenance worker');

function createBench(x, z, rotation = 0) {
  const bench = new THREE.Group();
  bench.name = 'Campus bench';
  bench.position.set(x, 0, z);
  bench.rotation.y = rotation;

  box(bench, 'Bench seat', 0, 0.65, 0, 2.3, 0.16, 0.65, materials.wood);
  box(bench, 'Bench backrest', 0, 1.15, -0.27, 2.3, 0.75, 0.14, materials.wood);

  for (const x of [-0.85, 0.85]) {
    box(bench, 'Bench leg', x, 0.32, 0, 0.12, 0.65, 0.12, materials.dark);
    box(bench, 'Bench back support', x, 0.85, -0.27, 0.12, 0.95, 0.12, materials.dark);
  }

  campus.add(bench);
}

createBench(-5.2, -5, Math.PI / 2);
createBench(5.2, -5, -Math.PI / 2);
createBench(-7, 7, Math.PI / 2);
createBench(7, 7, -Math.PI / 2);

function createFlowerBed(x, z) {
  const bed = new THREE.Group();
  bed.name = 'Flower garden';
  bed.position.set(x, 0, z);

  const soil = new THREE.MeshStandardMaterial({ color: 0x574333 });
  const green = new THREE.MeshStandardMaterial({ color: 0x357443 });
  const flowerColors = [0xe5a0b4, 0xf1d35a, 0xffffff, 0xa78ad4];

  box(bed, 'Flower bed soil', 0, 0.12, 0, 2.8, 0.22, 1.5, soil, false);

  for (let i = 0; i < 9; i++) {
    const px = -1.1 + (i % 3) * 1.1;
    const pz = -0.45 + Math.floor(i / 3) * 0.45;

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.45, 8), green);
    stem.position.set(px, 0.42, pz);
    bed.add(stem);

    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length] })
    );
    flower.position.set(px, 0.68, pz);
    flower.scale.set(1, 0.7, 1);
    bed.add(flower);
  }

  campus.add(bed);
}

createFlowerBed(-7, -17);
createFlowerBed(7, -17);
createFlowerBed(-7, 12);
createFlowerBed(7, 12);
createFlowerBed(-20, 5);
createFlowerBed(20, 5);

const placeInfo = {
  main: [
    'Main Administration Building',
    'The central office for campus administration and student services.'
  ],
  library: [
    'University Library',
    'A learning space for reading, research and academic resources.'
  ],
  lecture: [
    'Lecture Halls',
    'Teaching facilities for lectures, lessons and group discussions.'
  ],
  lab: [
    'Computer Laboratory',
    'A practical learning space for computing and technology.'
  ],
  cafeteria: [
    'Campus Cafeteria',
    'A campus dining space where students and staff can buy meals and refreshments.'
  ],
  recreation: [
    'Student Recreation Centre',
    'A sports and leisure facility with a basketball court and swimming pool for student recreation and exercise.'
  ]
};

const placeButtonNames = {
  main: 'Main Administration Building',
  library: 'University Library',
  lecture: 'Lecture Halls',
  lab: 'Computer Laboratory'
};

document.querySelectorAll('.place').forEach(button => {
  const id = button.dataset.place;
  if (placeButtonNames[id]) {
    button.textContent = placeButtonNames[id];
  }
});

const existingPlaceButtons = [...document.querySelectorAll('.place')];
const lastPlaceButton = existingPlaceButtons[existingPlaceButtons.length - 1];

if (lastPlaceButton && !document.querySelector('[data-place="cafeteria"]')) {
  lastPlaceButton.insertAdjacentHTML(
    'afterend',
    '<button class="place" data-place="cafeteria">Campus Cafeteria</button>' +
    '<button class="place" data-place="recreation">Student Recreation Centre</button>'
  );
}

document.querySelectorAll('.place').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.place;
    if (!buildings[id] || !placeInfo[id]) return;

    document.querySelectorAll('.place').forEach(item => {
      item.classList.toggle('active', item.dataset.place === id);
    });

    document.querySelector('#infoTitle').textContent = placeInfo[id][0];
    document.querySelector('#infoText').textContent = placeInfo[id][1];

    const target = new THREE.Vector3();
    buildings[id].getWorldPosition(target);

    controls.target.copy(target);
    camera.position.set(target.x + 17, 15, target.z + 19);
    controls.update();
  });
});

let night = false;

document.querySelector('#resetBtn').addEventListener('click', () => {
  camera.position.set(38, 32, 42);
  controls.target.set(0, 0, 0);
  controls.update();
});

document.querySelector('#dayBtn').addEventListener('click', event => {
  night = !night;

  scene.background.set(night ? 0x172b3c : 0xb9d5d2);
  scene.fog.color.set(night ? 0x172b3c : 0xb9d5d2);
  hemi.intensity = night ? 0.45 : 2.1;
  sun.intensity = night ? 0.25 : 3.2;

  event.currentTarget.textContent = night ? 'Day mode' : 'Night mode';
});

let wireframe = false;

document.querySelector('#wireBtn').addEventListener('click', event => {
  wireframe = !wireframe;

  scene.traverse(object => {
    if (object.isMesh && object.material && 'wireframe' in object.material) {
      object.material.wireframe = wireframe;
    }
  });

  event.currentTarget.textContent = wireframe ? 'Hide wireframe' : 'Show wireframe';
});

const transformControls = new TransformControls(camera, renderer.domElement);
transformControls.setSize(0.8);
scene.add(transformControls.getHelper());

transformControls.addEventListener('dragging-changed', event => {
  controls.enabled = !event.value;
});

let selectedObject = null;

const selectionPanel = document.createElement('div');
selectionPanel.id = 'object-tools';
selectionPanel.innerHTML = `
  <div class="tools-heading">3D OBJECT CONTROLS</div>
  <div id="selected-name">No object selected</div>
  <div class="tools-buttons">
    <button data-mode="translate">Move</button>
    <button data-mode="rotate">Rotate</button>
    <button data-mode="scale">Scale</button>
  </div>
  <button id="deselect-object">Deselect object</button>
  <div class="tools-hint">Click an object in the scene to select it.</div>
`;
document.body.appendChild(selectionPanel);

const toolsToggle = document.createElement('button');
toolsToggle.id = 'tools-toggle';
toolsToggle.textContent = '3D Object Controls';
document.body.appendChild(toolsToggle);

toolsToggle.addEventListener('click', () => {
  const isVisible = selectionPanel.style.display === 'block';
  selectionPanel.style.display = isVisible ? 'none' : 'block';
  toolsToggle.textContent = isVisible ? '3D Object Controls' : 'Hide Object Controls';
});

const toolsStyle = document.createElement('style');
toolsStyle.textContent = `
  #object-tools {
    position: fixed;
    z-index: 20;
    left: 18px;
    bottom: 68px;
    width: 215px;
    padding: 15px;
    border-radius: 12px;
    background: rgba(20, 35, 32, 0.96);
    color: white;
    font-family: Arial, sans-serif;
    box-shadow: 0 5px 22px rgba(0,0,0,.25);
    display: none;
  }

  #tools-toggle {
    position: fixed;
    z-index: 21;
    left: 18px;
    bottom: 18px;
    padding: 11px 15px;
    border: 0;
    border-radius: 8px;
    background: #203b32;
    color: white;
    font-weight: bold;
    cursor: pointer;
  }

  #object-tools .tools-heading {
    font-size: 11px;
    font-weight: bold;
    letter-spacing: 1px;
    color: #e8c27b;
    margin-bottom: 10px;
  }

  #selected-name {
    font-size: 13px;
    margin-bottom: 12px;
    overflow-wrap: anywhere;
  }

  #object-tools .tools-buttons {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
  }

  #object-tools button {
    border: 0;
    border-radius: 6px;
    padding: 9px 5px;
    background: #d6b36c;
    color: #172b25;
    font-weight: bold;
    cursor: pointer;
  }

  #object-tools button:hover,
  #tools-toggle:hover {
    background: #f1d89d;
    color: #172b25;
  }

  #object-tools #deselect-object {
    width: 100%;
    margin-top: 8px;
    background: #e6e9e6;
  }

  #object-tools .tools-hint {
    font-size: 10px;
    line-height: 1.5;
    color: #d0d8d3;
    margin-top: 10px;
  }

  @media (max-width: 700px) {
    #object-tools {
      left: 8px;
      bottom: 60px;
      width: 190px;
      padding: 10px;
    }

    #tools-toggle {
      left: 8px;
      bottom: 12px;
    }
  }
`;
document.head.appendChild(toolsStyle);

selectionPanel.querySelectorAll('[data-mode]').forEach(button => {
  button.addEventListener('click', () => {
    if (!selectedObject) return;
    transformControls.setMode(button.dataset.mode);
  });
});

selectionPanel.querySelector('#deselect-object').addEventListener('click', () => {
  transformControls.detach();
  selectedObject = null;
  selectionPanel.querySelector('#selected-name').textContent = 'No object selected';
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPosition = null;

renderer.domElement.addEventListener('pointerdown', event => {
  pointerDownPosition = { x: event.clientX, y: event.clientY };
});

renderer.domElement.addEventListener('pointerup', event => {
  if (!pointerDownPosition || transformControls.axis) return;

  const movement = Math.hypot(
    event.clientX - pointerDownPosition.x,
    event.clientY - pointerDownPosition.y
  );

  pointerDownPosition = null;
  if (movement > 5) return;

  const bounds = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(campus.children, true);

  if (!hits.length) return;

  let root = hits[0].object;

  while (root.parent && root.parent !== campus) {
    root = root.parent;
  }

  if (root.parent !== campus || root === campus) return;

  selectedObject = root;
  transformControls.attach(selectedObject);
  transformControls.setMode('translate');
  selectionPanel.querySelector('#selected-name').textContent =
    selectedObject.name || 'Campus object';

  selectionPanel.style.display = 'block';
  toolsToggle.textContent = 'Hide Object Controls';
});

function resize() {
  const width = mount.clientWidth;
  const height = mount.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

const observer = new ResizeObserver(resize);
observer.observe(mount);
resize();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  people.forEach(person => {
    if (person.userData.standing) return;

    const phase = elapsed * 5 + person.userData.phase;

    person.userData.legs[0].rotation.x = Math.sin(phase) * 0.45;
    person.userData.legs[1].rotation.x = -Math.sin(phase) * 0.45;
    person.userData.arms[0].rotation.x = -Math.sin(phase) * 0.35;
    person.userData.arms[1].rotation.x = Math.sin(phase) * 0.35;

    person.position.x = person.userData.startX +
      Math.sin(elapsed * 0.45 + person.userData.phase) * 0.35;
  });

  swimmingAnimations.forEach(swimmer => {
    const phase = elapsed * 3 + swimmer.phase;

    swimmer.swimmer.position.x =
      swimmer.startX + Math.sin(elapsed * 0.45 + swimmer.phase) * 0.12;

    swimmer.swimmer.position.y = Math.sin(elapsed * 2.5 + swimmer.phase) * 0.035;

    swimmer.arms[0].rotation.x = Math.sin(phase) * 0.8;
    swimmer.arms[1].rotation.x = -Math.sin(phase) * 0.8;

    swimmer.legs[0].rotation.z = Math.sin(phase * 1.3) * 0.25;
    swimmer.legs[1].rotation.z = -Math.sin(phase * 1.3) * 0.25;
  });

  recreationData.poolRipples.forEach(ripple => {
    const pulse = (elapsed * 0.7 + ripple.phase) % 1;
    const scale = 0.7 + pulse * 1.2;

    ripple.mesh.scale.set(scale, scale, scale);
    ripple.mesh.material.opacity = 0.6 * (1 - pulse);
  });

  fountainAnimation.jets.forEach(jet => {
    const progress = (elapsed * 0.55 + jet.phase) % 1;
    const distance = 0.15 + progress * 1.45;
    const height = 0.62 + Math.sin(progress * Math.PI) * 1.35;

    jet.mesh.position.set(
      Math.cos(jet.angle) * distance,
      height,
      -5 + Math.sin(jet.angle) * distance
    );

    jet.mesh.scale.setScalar(0.7 + Math.sin(progress * Math.PI) * 0.45);
  });

  fountainAnimation.ripples.forEach(ripple => {
    const pulse = (elapsed * 0.8 + ripple.phase) % 1;
    const scale = 0.65 + pulse * 0.9;
    ripple.mesh.scale.set(scale, scale, scale);
    ripple.mesh.material.opacity = 0.65 * (1 - pulse);
  });

  fountainAnimation.water.scale.y = 1 + Math.sin(elapsed * 2.2) * 0.025;
  fountainAnimation.centerJet.position.y = 0.68 + Math.sin(elapsed * 3) * 0.12;
  fountainAnimation.centerJet.scale.setScalar(0.85 + Math.sin(elapsed * 3) * 0.18);

  controls.update();
  renderer.render(scene, camera);
}

animate();
