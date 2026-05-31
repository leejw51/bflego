import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MODELS, type Model } from "./models.ts";

// ── Renderer / scene / camera ───────────────────────────────────────────────
const canvas = document.getElementById("scene") as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e1116);
scene.fog = new THREE.Fog(0x0e1116, 28, 60);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
camera.position.set(14, 12, 18);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 6;
controls.maxDistance = 50;
controls.maxPolarAngle = Math.PI * 0.49;
controls.target.set(0, 2.5, 0);
controls.autoRotate = true;
controls.autoRotateSpeed = 0.8;

// ── Lights ──────────────────────────────────────────────────────────────────
scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x202830, 0.9));
const key = new THREE.DirectionalLight(0xffffff, 1.5);
key.position.set(10, 18, 8);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 1;
key.shadow.camera.far = 60;
const d = 20;
key.shadow.camera.left = -d;
key.shadow.camera.right = d;
key.shadow.camera.top = d;
key.shadow.camera.bottom = -d;
key.shadow.bias = -0.0004;
scene.add(key);
const fill = new THREE.DirectionalLight(0x9bb8ff, 0.5);
fill.position.set(-12, 8, -6);
scene.add(fill);

// ── Ground baseplate ────────────────────────────────────────────────────────
const plate = new THREE.Mesh(
  new THREE.CylinderGeometry(26, 26, 1, 64),
  new THREE.MeshStandardMaterial({ color: 0x2a3340, roughness: 0.95 }),
);
plate.position.y = -0.5;
plate.receiveShadow = true;
scene.add(plate);
// Studs scattered on the baseplate for flavor.
const studGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16);
const studMat = new THREE.MeshStandardMaterial({ color: 0x313c4a, roughness: 0.9 });
{
  const dummy = new THREE.Object3D();
  const span = 22;
  const inst = new THREE.InstancedMesh(studGeo, studMat, (span + 1) * (span + 1));
  let i = 0;
  for (let x = -span / 2; x <= span / 2; x++) {
    for (let z = -span / 2; z <= span / 2; z++) {
      if (Math.hypot(x, z) > 24) continue;
      dummy.position.set(x, 0.1, z);
      dummy.updateMatrix();
      inst.setMatrixAt(i++, dummy.matrix);
    }
  }
  inst.count = i;
  inst.receiveShadow = true;
  scene.add(inst);
}

// ── Brick geometry ──────────────────────────────────────────────────────────
const BRICK = 1; // unit footprint
const GAP = 0.04; // tiny seam between bricks
const boxGeo = new THREE.BoxGeometry(BRICK - GAP, BRICK - GAP, BRICK - GAP);
const brickStudGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.22, 20);
const matCache = new Map<number, THREE.MeshStandardMaterial>();
function material(color: number) {
  let m = matCache.get(color);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.0 });
    matCache.set(color, m);
  }
  return m;
}

type BrickAnim = { mesh: THREE.Object3D; delay: number; t: number };
let bricks: BrickAnim[] = [];
const modelGroup = new THREE.Group();
scene.add(modelGroup);

function clearModel() {
  for (const child of [...modelGroup.children]) {
    modelGroup.remove(child);
    child.traverse((o) => {
      if (o instanceof THREE.Mesh && o.geometry !== boxGeo && o.geometry !== brickStudGeo)
        o.geometry.dispose();
    });
  }
  bricks = [];
}

function buildModel(model: Model) {
  clearModel();

  const occupied = new Set(model.voxels.map((v) => `${v.x},${v.y},${v.z}`));

  // Center the model over the origin and rest it on the baseplate.
  const xs = model.voxels.map((v) => v.x);
  const ys = model.voxels.map((v) => v.y);
  const zs = model.voxels.map((v) => v.z);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const minY = Math.min(...ys);

  let maxDelay = 0;
  for (const v of model.voxels) {
    const g = new THREE.Group();
    g.position.set(
      (v.x - cx) * BRICK,
      (v.y - minY) * BRICK + 0.5,
      (v.z - cz) * BRICK,
    );

    const body = new THREE.Mesh(boxGeo, material(v.color));
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Stud on top, only when the brick above is empty (exposed top).
    if (!occupied.has(`${v.x},${v.y + 1},${v.z}`)) {
      const stud = new THREE.Mesh(brickStudGeo, material(v.color));
      stud.position.y = (BRICK - GAP) / 2 + 0.11;
      stud.castShadow = true;
      g.add(stud);
    }

    g.scale.setScalar(0.001);
    modelGroup.add(g);

    // Bricks drop in bottom-up for a "building" effect.
    const delay = (v.y - minY) * 0.08 + Math.random() * 0.12;
    maxDelay = Math.max(maxDelay, delay);
    bricks.push({ mesh: g, delay, t: 0 });
  }

  // Frame the caption.
  caption.textContent = `${model.emoji}  ${model.label}  —  ${model.voxels.length} bricks`;
}

// ── UI ──────────────────────────────────────────────────────────────────────
const buttonBar = document.getElementById("model-buttons") as HTMLDivElement;
const caption = document.getElementById("caption") as HTMLDivElement;
let activeBtn: HTMLButtonElement | null = null;

let lastGroup: string | null = null;
for (const model of MODELS) {
  // Visually separate land vs. sea creatures.
  if (lastGroup !== null && model.group !== lastGroup) {
    const sep = document.createElement("span");
    sep.className = "divider";
    buttonBar.appendChild(sep);
  }
  lastGroup = model.group;

  const btn = document.createElement("button");
  btn.textContent = `${model.emoji} ${model.label}`;
  btn.addEventListener("click", () => {
    buildModel(model);
    activeBtn?.classList.remove("active");
    btn.classList.add("active");
    activeBtn = btn;
  });
  buttonBar.appendChild(btn);
  if (model.name === "tiger") activeBtn = btn;
}

// ── Animation loop ────────────────────────────────────────────────────────────
const clock = new THREE.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);

  for (const b of bricks) {
    if (b.t >= 1) continue;
    if (b.delay > 0) {
      b.delay -= dt;
      continue;
    }
    b.t = Math.min(1, b.t + dt * 4);
    // Ease-out-back for a springy pop.
    const p = b.t;
    const s = 1 + 2.2 * Math.pow(1 - p, 2) - 1.2 * Math.pow(1 - p, 3);
    b.mesh.scale.setScalar(Math.max(0.001, s));
  }

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

// ── Resize ────────────────────────────────────────────────────────────────────
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

// Boot with the tiger.
const tigerModel = MODELS.find((m) => m.name === "tiger")!;
buildModel(tigerModel);
activeBtn?.classList.add("active");
tick();
