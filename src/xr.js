// Full VR: she stands in the garden. She touches letter blocks and the reading board with her hands,
// and points and squeezes the trigger at a place to go there. The grip button says the question again.
import { parts, labelTexture, setVR, PLACES } from "./world.js";
import * as panel from "./panel.js";

const SCALE = 0.6;       // one garden block is 60 cm
const REACH = 0.42;      // how far in front of her things appear, in metres
let P, T3, rig, cam, session, blink, blinkTo = 0, board = null, gems = [];
const hands = [], blocks = [], near = [false, false];
let onAgain = () => {};

export const supported = async () => !!(navigator.xr && (await navigator.xr.isSessionSupported("immersive-vr").catch(() => false)));
export const active = () => !!session;

// Where her head is and which way she faces, on the flat.
function head() {
  const pos = new T3.Vector3(), dir = new T3.Vector3();
  cam.getWorldPosition(pos); cam.getWorldDirection(dir);
  dir.y = 0; if (dir.lengthSq() < 0.001) dir.set(0, 0, -1);
  dir.normalize();
  return { pos, dir, side: new T3.Vector3(-dir.z, 0, dir.x), yaw: Math.atan2(-dir.x, -dir.z) };
}
const buzz = (i, strength = 0.6, ms = 40) => { try { session.inputSources[i]?.gamepad?.hapticActuators?.[0]?.pulse(strength, ms); } catch { /* no buzz */ } };

// Put her feet at a garden spot, facing a target if one is given.
function place(x, z, face) {
  const local = new T3.Euler().setFromQuaternion(cam.quaternion, "YXZ");
  if (face) rig.rotation.y = Math.atan2(-(face[0] - x), -(face[1] - z)) - local.y;
  const off = cam.position.clone().setY(0).applyAxisAngle(new T3.Vector3(0, 1, 0), rig.rotation.y);
  rig.position.set(x * SCALE - off.x, 0, z * SCALE - off.z);
}
// A short blink to dark while she moves, which is easier on the stomach than gliding.
function go(x, z, then, face) {
  blinkTo = 1;
  setTimeout(() => { place(x, z, face); blinkTo = 0; setTimeout(() => then && then(), 250); }, 280);
}

function choices(labels, colour, onPick) {
  clearChoices();
  const h = head(), mid = (labels.length - 1) / 2;
  labels.forEach((text, i) => {
    const side = new T3.MeshLambertMaterial({ color: colour }), front = new T3.MeshBasicMaterial({ map: labelTexture(text, colour) });
    const b = new T3.Mesh(new T3.BoxGeometry(0.2, 0.2, 0.07), [side, side, side, side, front, side]);
    b.position.copy(h.pos).addScaledVector(h.dir, REACH).addScaledVector(h.side, (i - mid) * 0.26);
    b.position.y = Math.max(0.6, h.pos.y - 0.28);
    b.rotation.y = h.yaw;
    b.userData = { choice: i, onPick, shake: 0, baseY: b.position.y, held: [true, true], yaw: h.yaw, born: performance.now() };
    P.scene.add(b); blocks.push(b);
  });
}
function clearChoices() { blocks.splice(0).forEach((b) => P.scene.remove(b)); }
function pop(block) { P.scene.remove(block); const i = blocks.indexOf(block); if (i >= 0) blocks.splice(i, 1); }

// The reading board: the same card as on a flat screen, standing in front of her.
function showBoard() {
  if (!board) {
    const tex = new T3.CanvasTexture(panel.canvas);
    tex.colorSpace = T3.SRGBColorSpace;
    board = new T3.Mesh(new T3.PlaneGeometry(0.8, 0.6), new T3.MeshBasicMaterial({ map: tex, transparent: true }));
  }
  const h = head();
  board.position.copy(h.pos).addScaledVector(h.dir, REACH + 0.06);
  board.position.y = Math.max(0.65, h.pos.y - 0.3);
  board.rotation.set(0, 0, 0); board.rotateY(h.yaw); board.rotateX(-0.35);
  P.scene.add(board);
  board.material.map.needsUpdate = true;
}
const boardPress = (local) => panel.pressAt((local.x / 0.8 + 0.5) * 1024, (0.5 - local.y / 0.6) * 768);

// Point and squeeze the trigger: the board, a block, a place in the garden, or a spot on the grass.
function trigger(i) {
  const c = hands[i].ray, ray = new T3.Raycaster();
  ray.ray.origin.setFromMatrixPosition(c.matrixWorld);
  ray.ray.direction.set(0, 0, -1).transformDirection(c.matrixWorld);
  if (board && board.parent) {
    const hit = ray.intersectObject(board)[0];
    if (hit) { boardPress(board.worldToLocal(hit.point.clone())); buzz(i); return; }
  }
  const hitBlock = ray.intersectObjects(blocks)[0];
  if (hitBlock) { const u = hitBlock.object.userData; buzz(i); return u.onPick(u.choice, hitBlock.object); }
  if (panel.isOpen() || blocks.length) return;
  const hit = ray.intersectObjects(P.clickable, false)[0];
  if (!hit) return;
  const u = hit.object.userData;
  if (u.place) P.place(u.place);
  else if (u.ground && P.canRoam()) go(hit.point.x / SCALE, hit.point.z / SCALE);
}

function update(t, dt) {
  blink.material.opacity += (blinkTo - blink.material.opacity) * Math.min(1, dt * 12);
  blink.visible = blink.material.opacity > 0.02;
  const tip = new T3.Vector3();
  hands.forEach((hnd, i) => {
    tip.set(0, 0, -0.05).applyMatrix4(hnd.grip.matrixWorld);
    // touching a letter block
    for (const b of [...blocks]) {
      const d = tip.distanceTo(b.position), u = b.userData;
      if (d < 0.12 && !u.held[i] && performance.now() - u.born > 500) { u.held[i] = true; buzz(i); u.onPick(u.choice, b); }
      else if (d > 0.17) u.held[i] = false;
    }
    // pressing the board
    if (board && board.parent) {
      const local = board.worldToLocal(tip.clone()), inside = Math.abs(local.x) < 0.4 && Math.abs(local.y) < 0.3;
      if (inside && Math.abs(local.z) < 0.035 && !near[i]) { near[i] = true; if (boardPress(local)) buzz(i); }
      else if (!inside || Math.abs(local.z) > 0.07) near[i] = false;
    }
  });
  blocks.forEach((b, i) => {
    const u = b.userData;
    b.position.y = u.baseY + Math.sin(t * 2 + i) * 0.012;
    b.rotation.set(0, u.yaw, u.shake > 0 ? Math.sin(t * 45) * 0.3 : 0);
    u.shake -= dt;
  });
}

export function setKeys(n) { gems.forEach((gm, i) => gm.material.color.set(i < n ? 0xffc857 : 0x8d8a99)); }

export async function enter({ coat, again, ended }) {
  P = parts(); T3 = P.THREE; onAgain = again;
  session = await navigator.xr.requestSession("immersive-vr", { optionalFeatures: ["local-floor"] });
  P.renderer.xr.enabled = true;
  P.renderer.xr.setReferenceSpaceType("local-floor");
  await P.renderer.xr.setSession(session);
  session.addEventListener("end", () => { session = null; ended(); });

  rig = new T3.Group();
  cam = new T3.PerspectiveCamera(70, 1, 0.05, 300);
  rig.add(cam);
  blink = new T3.Mesh(new T3.SphereGeometry(0.3, 16, 12), new T3.MeshBasicMaterial({ color: 0x1c1a3a, side: T3.BackSide, transparent: true, opacity: 0, depthTest: false }));
  blink.renderOrder = 999;
  cam.add(blink);
  for (let i = 0; i < 2; i++) {
    const ray = P.renderer.xr.getController(i), grip = P.renderer.xr.getControllerGrip(i);
    const mitt = new T3.Mesh(new T3.BoxGeometry(0.07, 0.08, 0.12), new T3.MeshLambertMaterial({ color: coat }));
    grip.add(mitt);
    const dot = new T3.Mesh(new T3.BoxGeometry(0.012, 0.012, 0.3), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
    dot.position.z = -0.25;
    ray.add(dot);
    ray.addEventListener("selectstart", () => trigger(i));
    ray.addEventListener("squeezestart", () => onAgain());
    rig.add(ray, grip);
    hands.push({ ray, grip });
  }
  // her three keys ride on the back of one hand
  for (let k = 0; k < 3; k++) {
    const gm = new T3.Mesh(new T3.OctahedronGeometry(0.018), new T3.MeshBasicMaterial({ color: 0x8d8a99 }));
    gm.position.set((k - 1) * 0.045, 0.07, 0.02);
    hands[0].grip.add(gm); gems.push(gm);
  }
  P.scene.add(rig);
  P.world.scale.setScalar(SCALE);
  P.renderer.shadowMap.autoUpdate = false; P.renderer.shadowMap.needsUpdate = true;
  setVR({ camera: cam, update, go, place, choices, clearChoices, pop });
  panel.hooks.shown = showBoard;
  panel.hooks.drawn = () => { if (board) board.material.map.needsUpdate = true; };
  panel.hooks.hidden = () => { if (board) P.scene.remove(board); };
  place(0, 1, PLACES.door.at);
}
export const leave = () => session && session.end();
