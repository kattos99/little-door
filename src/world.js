// The block world: Olivia's garden by day, the secret garden behind the little door by night.
import * as THREE from "../vendor/three.module.min.js";

const DAY = { sky: 0xbfe6e0, sun: 0xfff1d0, sunPower: 2.0, air: 0xffffff, ground: 0xb7a98c, airPower: 1.15 };
const NIGHT = { sky: 0x2b2a5e, sun: 0xb8c6ff, sunPower: 1.1, air: 0xa9a6ff, ground: 0x4a3f8b, airPower: 2.0 };
export const PLACES = {
  mine: { at: [6, -7], stand: [4.6, -4.2] },
  bench: { at: [7.5, 2], stand: [5.4, 3.2] },
  heart: { at: [-7.5, 3], stand: [-5.4, 4.6] },
  door: { at: [-6.1, -4.9], stand: [-6.1, -3] },
  chest: { at: [1.5, 6.5], stand: [2.8, 7.6] },
};
const SIDE = new THREE.Vector3(1, 0, -1).normalize(); // left to right on the screen

let renderer, scene, world, camera, sun, air, clock, vr = null;
let hero, heroParts = {}, beacon, chest, chestLid, nightStuff, doorGlow, doorLeaf;
const ticks = new Set(), clickable = [], pets = [], choiceBlocks = [], clouds = [];
let walk = null, zoom = 34, zoomTo = 34, baseZoom = 34, onPlace = () => {}, locked = false, roam = true;
const camTarget = new THREE.Vector3(), ray = new THREE.Raycaster();

const box = (w, h, d, color, x = 0, y = 0, z = 0, parent = world) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, y + h / 2, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
};

export function labelTexture(text, bg, fg = "#2d2a3e") {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 14; g.strokeRect(7, 7, 242, 242);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  let size = 170;
  do { g.font = `700 ${size}px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif`; size -= 8; } while (g.measureText(text).width > 215 && size > 30);
  g.fillText(text, 128, 138);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const labelBlock = (text, bg, size = 1.3) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), new THREE.MeshLambertMaterial({ map: labelTexture(text, bg) }));
  m.castShadow = true;
  return m;
};

function buildGround() {
  const n = 22, tones = [0x86d26f, 0x7bc966, 0x93dc7c], path = 0xffe6ae;
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), n * n);
  const m = new THREE.Matrix4(), col = new THREE.Color();
  const nearPath = (x, z) => Object.values(PLACES).some((p) => {
    const [sx, sz] = p.stand, t = Math.max(0, Math.min(1, (x * sx + z * sz) / (sx * sx + sz * sz || 1)));
    return Math.hypot(x - sx * t, z - sz * t) < 0.8;
  });
  let i = 0;
  for (let x = -n / 2; x < n / 2; x++) for (let z = -n / 2; z < n / 2; z++) {
    m.makeTranslation(x + 0.5, -0.5, z + 0.5);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i++, col.set(nearPath(x + 0.5, z + 0.5) ? path : tones[Math.abs(x * 7 + z * 13) % 3]));
  }
  mesh.receiveShadow = true;
  mesh.userData.ground = true;
  world.add(mesh);
  clickable.push(mesh);
  box(n, 0.6, n, 0xb98a5e, 0, -1.6, 0); // earth under the grass
  box(n + 60, 0.4, n + 60, 0x4fc3d9, 0, -2.2, 0).castShadow = false; // water around the island
}

function tree(x, z, leaf) {
  box(0.5, 1.6, 0.5, 0x8a5a44, x, 0, z);
  box(2, 1.2, 2, leaf, x, 1.5, z);
  box(1.3, 1, 1.3, leaf, x, 2.7, z);
}

function buildPlaces() {
  // the sound rocks
  const [mx, mz] = PLACES.mine.at, mine = new THREE.Group();
  [[0, 0, 2.2, 2.4, 0xb9a7b8], [1.6, 0.6, 1.6, 1.6, 0xa893ac], [-1.4, 0.8, 1.4, 1.2, 0xc7b6c2], [0.3, 1.8, 1.2, 0.9, 0xd9c9d2]]
    .forEach(([x, z, w, h, c]) => box(w, h, w, c, mx + x, 0, mz + z, mine));
  [[0.9, 0.9, 1.5, 0xffc857], [-0.7, 1.7, 0.6, 0x6fd3c1], [1.9, 1.5, 0.7, 0xf28f7c]].forEach(([x, z, y, c]) => box(0.4, 0.4, 0.4, c, mx + x, y, mz + z, mine));
  // the making bench
  const [bx, bz] = PLACES.bench.at, bench = new THREE.Group();
  box(2.6, 0.3, 1.4, 0xd9a066, bx, 1, bz, bench);
  [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]].forEach(([x, z]) => box(0.25, 1, 0.25, 0x8a5a44, bx + x, 0, bz + z, bench));
  box(0.5, 0.5, 0.5, 0x6fd3c1, bx - 0.6, 1.3, bz, bench); box(0.4, 0.7, 0.4, 0xf28f7c, bx + 0.5, 1.3, bz, bench);
  // the heart crystals
  const [hx, hz] = PLACES.heart.at, heart = new THREE.Group();
  [[0, 0, 2.2], [0.9, 0.5, 1.4], [-0.8, 0.6, 1.1]].forEach(([x, z, h], i) => {
    const c = box(0.7, h, 0.7, [0xf47c9c, 0xf9a8bd, 0xe85d86][i], hx + x, 0, hz + z, heart);
    c.rotation.y = 0.6 + i; c.material.emissive = new THREE.Color(0x7a1f3d); c.material.emissiveIntensity = 0.5;
  });
  // the house and its little door
  const house = new THREE.Group();
  box(6, 3.4, 4, 0xfdf1dc, 6, 0, 2.5, house);
  [[6.8, 4.8, 0x7c4f8e, 3.4], [5.4, 3.4, 0x8a5b9c, 4.2], [3.8, 1.8, 0x9968ab, 5]].forEach(([w, d, c, y]) => box(w, 0.8, d, c, 6, y, 2.5, house));
  box(1.2, 2.2, 0.15, 0x8a5a44, 7, 0, 4.55, house);
  box(1, 1, 0.15, 0xbfe6f5, 5, 1.6, 4.55, house);
  doorLeaf = box(0.8, 1.1, 0.14, 0x2f9c95, 3.9, 0, 4.58, house);
  box(0.12, 0.12, 0.1, 0xffc857, 4.15, 0.5, 4.68, house);
  doorGlow = box(1.1, 1.4, 0.05, 0xffe08a, 3.9, 0, 4.52, house);
  doorGlow.material = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0 });
  doorGlow.castShadow = false;
  for (const [name, group] of [["mine", mine], ["bench", bench], ["heart", heart], ["door", house]]) {
    group.traverse((o) => { o.userData.place = name; if (o.isMesh) clickable.push(o); });
    world.add(group);
  }
  house.position.set(-10, 0, -9.5);
  // flowers
  const petals = [0xff7aa8, 0xffd23f, 0xffffff, 0xb28dff, 0xff9052];
  for (let i = 0; i < 46; i++) {
    const x = Math.sin(i * 12.9898) * 9.6, z = Math.cos(i * 78.233) * 9.6;
    if (Object.values(PLACES).some((p) => Math.hypot(x - p.at[0], z - p.at[1]) < 3.2 || Math.hypot(x - p.stand[0], z - p.stand[1]) < 1.5) || (x < 0 && z < -4)) continue;
    box(0.08, 0.3, 0.08, 0x4f9d4a, x, 0, z).castShadow = false;
    box(0.26, 0.2, 0.26, petals[i % 5], x, 0.3, z);
  }
  // slow clouds
  for (let i = 0; i < 4; i++) {
    const cloud = new THREE.Group(), soft = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    [[0, 0, 3, 0.7, 1.6], [1.2, 0.4, 2, 0.7, 1.4], [-1.3, 0.3, 1.6, 0.6, 1.2]].forEach(([x, y, w, h, d]) => { const m = box(w, h, d, 0xffffff, x, y, 0, cloud); m.material = soft; m.castShadow = m.receiveShadow = false; });
    cloud.userData.k = -24 + i * 13;
    cloud.rotation.y = -Math.PI / 4;
    world.add(cloud); clouds.push(cloud);
  }
  ticks.add((t, dt) => clouds.forEach((c, i) => {
    c.userData.k += dt * 0.6; if (c.userData.k > 28) c.userData.k = -28;
    c.position.set(-13, 7 + (i % 2) * 2, -13).addScaledVector(SIDE, c.userData.k);
    c.visible = !nightStuff.visible;
  }));
  [[-9.6, -1, 0xff9d8a], [9.6, -9.6, 0x4fb38a], [1.5, -9.6, 0xffc94d], [-9.6, 8.6, 0xffc94d], [9.6, 8.6, 0xff9d8a], [-2.5, 9.6, 0x4fb38a], [-9.7, -9.7, 0x4fb38a]]
    .forEach(([x, z, c]) => tree(x, z, c));
}

function buildNight() {
  nightStuff = new THREE.Group();
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c });
  for (let i = 0; i < 46; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), glow([0xfff3a3, 0x9ff5e1, 0xffb3d1][i % 3]));
    f.userData = { x: (Math.random() - 0.5) * 20, z: (Math.random() - 0.5) * 20, y: 1 + Math.random() * 4, s: Math.random() * 6 };
    nightStuff.add(f);
  }
  for (const [x, z, c] of [[-3, 1, 0x9ff5e1], [2, -2, 0xffb3d1], [-8, -1, 0xfff3a3], [4.5, 5, 0x9ff5e1], [7.5, 7.5, 0xffb3d1], [0, -6, 0xfff3a3], [-2, 6, 0xffb3d1]]) {
    box(0.25, 0.7, 0.25, 0xf4efe6, x, 0, z, nightStuff);
    const cap = box(0.9, 0.4, 0.9, c, x, 0.7, z, nightStuff);
    cap.material = glow(c);
  }
  const moon = box(2.4, 2.4, 0.4, 0xfff7d6, -9, 9, -9, nightStuff);
  moon.material = glow(0xfff7d6);
  chest = new THREE.Group();
  box(1.4, 0.8, 1, 0xb5723c, 0, 0, 0, chest);
  box(1.5, 0.2, 0.2, 0xffc857, 0, 0.3, 0.45, chest);
  chestLid = box(1.4, 0.4, 1, 0xc98749, 0, 0.8, 0, chest);
  chest.position.set(PLACES.chest.at[0], 0, PLACES.chest.at[1]);
  chest.traverse((o) => { o.userData.place = "chest"; if (o.isMesh) clickable.push(o); });
  nightStuff.add(chest);
  nightStuff.visible = false;
  world.add(nightStuff);
  ticks.add((t) => {
    if (!nightStuff.visible) return;
    nightStuff.children.forEach((f) => { const u = f.userData; if (u.s !== undefined) f.position.set(u.x + Math.sin(t * 0.5 + u.s) * 1.2, u.y + Math.sin(t + u.s) * 0.5, u.z + Math.cos(t * 0.4 + u.s) * 1.2); });
  });
}

function buildHero(colours) {
  hero = new THREE.Group();
  heroParts.legL = box(0.28, 0.5, 0.3, 0x3d405b, -0.17, 0, 0, hero);
  heroParts.legR = box(0.28, 0.5, 0.3, 0x3d405b, 0.17, 0, 0, hero);
  heroParts.coat = box(0.8, 0.8, 0.5, colours.coat, 0, 0.5, 0, hero);
  heroParts.armL = box(0.2, 0.6, 0.3, colours.coat, -0.5, 0.6, 0, hero);
  heroParts.armR = box(0.2, 0.6, 0.3, colours.coat, 0.5, 0.6, 0, hero);
  box(0.75, 0.7, 0.7, 0xf2c9a5, 0, 1.3, 0, hero);
  heroParts.hair = [box(0.85, 0.3, 0.8, colours.hair, 0, 1.9, 0, hero), box(0.85, 0.8, 0.2, colours.hair, 0, 1.3, -0.4, hero),
    box(0.2, 0.7, 0.2, colours.hair, -0.48, 0.9, -0.1, hero), box(0.2, 0.7, 0.2, colours.hair, 0.48, 0.9, -0.1, hero)];
  box(0.1, 0.14, 0.05, 0x2d2a3e, -0.18, 1.65, 0.36, hero); box(0.1, 0.14, 0.05, 0x2d2a3e, 0.18, 1.65, 0.36, hero);
  box(0.26, 0.06, 0.05, 0xc0566b, 0, 1.45, 0.36, hero);
  hero.position.set(0, 0, 1);
  world.add(hero);
}
export function colourHero({ coat, hair }) {
  [heroParts.coat, heroParts.armL, heroParts.armR].forEach((m) => m.material.color.set(coat));
  heroParts.hair.forEach((m) => m.material.color.set(hair));
}

export function addPet(def) {
  const g = new THREE.Group();
  box(0.6, 0.45, 0.8, def.body, 0, 0.1, 0, g);
  box(0.5, 0.45, 0.45, def.body, 0, 0.45, 0.35, g);
  if (def.ear) [-0.15, 0.15].forEach((x) => box(def.earW, def.ear, 0.1, def.body, x, 0.9, 0.3, g));
  [-0.12, 0.12].forEach((x) => box(0.08, 0.1, 0.05, 0x2d2a3e, x, 0.68, 0.58, g));
  if (def.beak) box(0.14, 0.1, 0.14, def.beak, 0, 0.55, 0.62, g);
  const k = pets.length;
  g.userData = { off: new THREE.Vector3(Math.cos(k * 1.3) * (1.4 + k * 0.25), 0, Math.sin(k * 1.3) * (1.4 + k * 0.25) - 0.5), hop: k };
  g.position.copy(hero.position).add(g.userData.off);
  world.add(g);
  pets.push(g);
}

let shelfCount = 0;
export function addShelf(picture) {
  if (shelfCount >= 30) return;
  const b = labelBlock(picture, "#fff8ea", 0.9), i = shelfCount++;
  b.position.set(-0.5 + (i % 10) * 1.05, 0.45 + Math.floor(i / 10) * 0.92, 9.9);
  world.add(b);
}

export function burst(at, colour = 0xffc857) {
  for (let i = 0; i < 14; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: i % 2 ? colour : 0xffffff }));
    p.position.copy(at);
    const v = new THREE.Vector3((Math.random() - 0.5) * 6, 3 + Math.random() * 4, (Math.random() - 0.5) * 6);
    let life = 0;
    world.add(p);
    const tick = (t, dt) => {
      life += dt; v.y -= 12 * dt; p.position.addScaledVector(v, dt); p.rotation.x += dt * 6;
      if (life > 0.9) { world.remove(p); ticks.delete(tick); }
    };
    ticks.add(tick);
  }
}

// Floating answer blocks beside a place. onPick(index, block) is called when one is tapped.
export function showChoices(place, labels, colour, onPick) {
  clearChoices();
  if (vr) return vr.choices(labels, colour, onPick);
  const [sx, sz] = PLACES[place].stand, mid = (labels.length - 1) / 2;
  labels.forEach((text, i) => {
    const side = new THREE.MeshLambertMaterial({ color: colour }), front = new THREE.MeshBasicMaterial({ map: labelTexture(text, colour) });
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.4), [side, side, side, side, front, side]);
    b.userData = { choice: i, onPick, baseY: 2.9, shake: 0, born: clock.elapsedTime };
    b.position.set(sx, 2.9, sz).addScaledVector(SIDE, (i - mid) * 1.9);
    b.position.x -= 1.2; b.position.z -= 1.2;
    world.add(b); choiceBlocks.push(b); clickable.push(b);
  });
}
export function clearChoices() {
  if (vr) vr.clearChoices();
  choiceBlocks.splice(0).forEach((b) => { world.remove(b); clickable.splice(clickable.indexOf(b), 1); });
}
// Where each answer block sits on the screen (used when testing with real clicks).
export const choiceSpots = () => choiceBlocks.map((b) => { const v = b.position.clone().project(camera); return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)]; });
export const shake = (block) => { block.userData.shake = 0.5; };
export function pop(block) {
  if (vr) return vr.pop(block);
  burst(block.position.clone());
  world.remove(block);
  const i = choiceBlocks.indexOf(block);
  if (i >= 0) choiceBlocks.splice(i, 1);
  const j = clickable.indexOf(block);
  if (j >= 0) clickable.splice(j, 1);
}

export function setBeacon(place) {
  beacon.visible = !!place;
  if (place) beacon.position.set(PLACES[place].at[0], place === "door" ? 2.6 : place === "chest" ? 2.8 : 4.4, PLACES[place].at[1] + (place === "door" ? 0.8 : 0));
  doorGlow.material.opacity = place === "door" ? 0.9 : 0;
}
export const focus = (close) => { zoomTo = baseZoom * (close ? 1.35 : 1); };
export const setRoam = (v) => { roam = v; };
export const placeHero = (x, z) => { walk = null; hero.position.set(x, 0, z); if (vr) vr.place(x, z); };
export const lock = (v) => { locked = v; };
export const setOnPlace = (fn) => { onPlace = fn; };
export const heroAt = () => hero.position.clone();

export function walkTo(x, z, then, face) {
  if (vr) { hero.position.set(x, 0, z); return vr.go(x, z, then, face); }
  const lim = 10.2;
  walk = { to: new THREE.Vector3(Math.max(-lim, Math.min(lim, x)), 0, Math.max(-lim, Math.min(lim, z))), then };
}
export const walkToPlace = (place, then) => walkTo(...PLACES[place].stand, then, PLACES[place].at);

export function setNight(on) {
  const p = on ? NIGHT : DAY;
  document.body.classList.toggle("night", on);
  if (vr) { scene.background = new THREE.Color(on ? 0x1b1846 : 0x8fdcf0); renderer.shadowMap.needsUpdate = true; }
  sun.color.set(p.sun); sun.intensity = p.sunPower;
  air.color.set(p.air); air.groundColor.set(p.ground); air.intensity = p.airPower;
  nightStuff.visible = on;
  chestLid.rotation.x = 0; chestLid.position.z = 0;
}
export function openChest() {
  chestLid.rotation.x = -1; chestLid.position.z = -0.35;
  burst(chest.position.clone().setY(1.5), 0xff8fb3);
  burst(chest.position.clone().setY(1.5), 0x9ff5e1);
}
export const openDoor = (open) => { doorLeaf.visible = !open; };

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (walk) {
    const d = walk.to.clone().sub(hero.position), dist = d.length();
    if (dist < 0.08) { const then = walk.then; walk = null; then && then(); }
    else {
      hero.position.addScaledVector(d.normalize(), Math.min(dist, 7 * dt));
      hero.rotation.y = Math.atan2(d.x, d.z);
    }
  }
  const swing = walk ? Math.sin(t * 14) * 0.6 : 0;
  heroParts.legL.rotation.x = swing; heroParts.legR.rotation.x = -swing;
  heroParts.armL.rotation.x = -swing; heroParts.armR.rotation.x = swing;
  hero.position.y = walk ? Math.abs(Math.sin(t * 14)) * 0.12 : 0;
  pets.forEach((p) => {
    const goal = hero.position.clone().setY(0).add(p.userData.off), d = goal.sub(p.position); d.y = 0;
    const far = d.length();
    if (far > 0.3) { p.position.addScaledVector(d.normalize(), Math.min(far, 5.5 * dt)); p.rotation.y = Math.atan2(d.x, d.z); }
    p.position.y = far > 0.3 ? Math.abs(Math.sin(t * 10 + p.userData.hop)) * 0.35 : Math.max(0, Math.sin(t * 2 + p.userData.hop) - 0.9) * 2;
  });
  choiceBlocks.forEach((b, i) => {
    const u = b.userData, grow = Math.min(1, (t - u.born) * 4);
    b.scale.setScalar(grow);
    b.position.y = u.baseY + Math.sin(t * 2 + i) * 0.12;
    b.quaternion.copy(camera.quaternion);
    b.rotateZ(u.shake > 0 ? Math.sin(t * 50) * 0.3 : Math.sin(t * 1.5 + i) * 0.04);
    u.shake -= dt;
  });
  beacon.rotation.y = t * 2; beacon.position.y += Math.sin(t * 4) * 0.006;
  ticks.forEach((fn) => fn(t, dt));
  if (vr) { vr.update(t, dt); renderer.render(scene, vr.camera); return; }
  zoom += (zoomTo - zoom) * Math.min(1, dt * 3);
  camTarget.lerp(hero.position, Math.min(1, dt * 3));
  camera.position.set(camTarget.x + 20, 20, camTarget.z + 20);
  camera.lookAt(camTarget.x, 1, camTarget.z);
  if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
  renderer.render(scene, camera);
}

function size() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h);
  camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2;
  camera.updateProjectionMatrix();
  baseZoom = zoomTo = zoom = Math.max(20, Math.min(w, h * 1.3) / 24);
}

function tap(e) {
  if (locked) return;
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hit = ray.intersectObjects(clickable, false)[0];
  if (!hit) return;
  const u = hit.object.userData;
  if (u.onPick) u.onPick(u.choice, hit.object);
  else if (u.place) onPlace(u.place);
  else if (u.ground && roam) walkTo(hit.point.x, hit.point.z);
}

// What the VR side needs from the world, and the switch that turns VR on.
export const parts = () => ({ THREE, renderer, scene, world, clickable, hero, canRoam: () => roam && !locked, place: (name) => onPlace(name) });
export function setVR(v) {
  vr = v; hero.visible = !v;
  scene.background = v ? new THREE.Color(0x8fdcf0) : null;
}

export function start(canvas, colours) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  clock = new THREE.Clock();
  air = new THREE.HemisphereLight(DAY.air, DAY.ground, DAY.airPower);
  sun = new THREE.DirectionalLight(DAY.sun, DAY.sunPower);
  sun.position.set(8, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 60 });
  world = new THREE.Group();
  scene.add(world, air, sun);
  buildGround(); buildPlaces(); buildHero(colours); buildNight();
  beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshBasicMaterial({ color: 0xffc857 }));
  beacon.visible = false;
  world.add(beacon);
  size();
  addEventListener("resize", size);
  canvas.addEventListener("pointerdown", tap);
  camTarget.copy(hero.position);
  renderer.setAnimationLoop(frame);
}
