// Voxel-based LEGO models. Each voxel becomes one 1x1 LEGO brick at integer
// grid coordinates. Models are centered automatically by the renderer.

export type Voxel = { x: number; y: number; z: number; color: number };

export type Model = {
  name: string;
  label: string;
  emoji: string;
  group: "land" | "sea";
  voxels: Voxel[];
};

// A small builder that keeps one brick per cell (later writes win, so you can
// paint details on top of a base shape).
class Sculpt {
  private cells = new Map<string, Voxel>();

  private key(x: number, y: number, z: number) {
    return `${x},${y},${z}`;
  }

  set(x: number, y: number, z: number, color: number) {
    this.cells.set(this.key(x, y, z), { x, y, z, color });
    return this;
  }

  // Fill an inclusive box [x0..x1] x [y0..y1] x [z0..z1].
  box(
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    z0: number,
    z1: number,
    color: number,
  ) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) this.set(x, y, z, color);
    return this;
  }

  voxels(): Voxel[] {
    return [...this.cells.values()];
  }
}

const C = {
  orange: 0xf28c1e,
  darkOrange: 0xd9740f,
  black: 0x202124,
  white: 0xf6f3ee,
  pink: 0xff6f91,
  yellow: 0xffd23f,
  red: 0xe23b3b,
  brown: 0x8a5a2b,
  green: 0x3fae57,
  blue: 0x4aa3ff,
  navy: 0x3a7bd5,
  lightBlue: 0xbfe3ff,
  gray: 0x9aa6b2,
  purple: 0x8a5cc4,
  teal: 0x2bb3a3,
  seaGreen: 0x2f8f6b,
  darkGreen: 0x1f6e4f,
};

// ── Tiger ─────────────────────────────────────────────────────────────────
// Standing tiger seen from the side. Grid: x = width (0..3), z = length
// (0 tail .. 9 nose), y = height (0 paws .. up).
function tiger(): Voxel[] {
  const s = new Sculpt();

  // Body — 4 wide, from hips (z=2) to shoulders (z=6), 2 bricks tall.
  s.box(0, 3, 2, 3, 2, 6, C.orange);
  // Rounded belly / chest underside a touch lighter.
  s.box(0, 3, 2, 2, 2, 6, C.darkOrange);
  s.box(0, 3, 3, 3, 2, 6, C.orange);

  // Four legs (z=2 back, z=5 front), 2 tall, with black paws at the bottom.
  for (const z of [2, 5]) {
    for (const x of [0, 3]) {
      s.set(x, 0, z, C.black); // paw
      s.set(x, 1, z, C.orange); // upper leg
    }
  }

  // Neck + head, raised toward the front (z=6..8).
  s.box(0, 3, 3, 4, 6, 6, C.orange); // neck
  s.box(0, 3, 3, 5, 7, 8, C.orange); // head block
  // White muzzle and cheeks at the front face.
  s.box(0, 3, 3, 4, 8, 8, C.white);
  s.box(1, 2, 3, 3, 8, 8, C.white);
  // Eyes.
  s.set(0, 5, 8, C.black);
  s.set(3, 5, 8, C.black);
  // Pink nose.
  s.set(1, 4, 8, C.pink);
  s.set(2, 4, 8, C.pink);
  // Ears on top of the head.
  s.set(0, 6, 7, C.orange);
  s.set(3, 6, 7, C.orange);

  // Tail rising off the back.
  s.set(1, 3, 1, C.orange);
  s.set(1, 4, 0, C.orange);
  s.set(2, 4, 0, C.black);

  // Black stripes painted across the back and flanks.
  const stripeZ = [3, 5];
  for (const z of stripeZ) {
    s.set(0, 3, z, C.black);
    s.set(3, 3, z, C.black);
    s.box(1, 2, 4, 4, z, z, C.black);
  }
  // A couple of head stripes.
  s.set(1, 5, 7, C.black);
  s.set(2, 5, 7, C.black);

  return s.voxels();
}

// ── Heart ─────────────────────────────────────────────────────────────────
function heart(): Voxel[] {
  const s = new Sculpt();
  const rows = [
    "0110110",
    "1111111",
    "1111111",
    "0111110",
    "0011100",
    "0001000",
  ];
  // Build it standing up (x = width, y = height), 1 brick deep.
  rows.forEach((row, r) => {
    const y = rows.length - 1 - r;
    [...row].forEach((c, x) => {
      if (c === "1") {
        s.set(x, y, 0, C.red);
        s.set(x, y, 1, C.red);
      }
    });
  });
  return s.voxels();
}

// ── Duck ──────────────────────────────────────────────────────────────────
function duck(): Voxel[] {
  const s = new Sculpt();
  // Body.
  s.box(0, 3, 0, 2, 0, 4, C.yellow);
  s.box(0, 3, 0, 0, 0, 4, C.yellow);
  // Tail flick up at the back.
  s.set(0, 3, 0, C.yellow);
  s.set(1, 3, 0, C.yellow);
  // Neck + head at the front.
  s.box(1, 2, 3, 3, 4, 4, C.yellow); // neck
  s.box(1, 2, 4, 5, 4, 5, C.yellow); // head
  // Eyes.
  s.set(1, 5, 5, C.black);
  s.set(2, 5, 5, C.black);
  // Orange beak.
  s.set(1, 4, 6, C.darkOrange);
  s.set(2, 4, 6, C.darkOrange);
  return s.voxels();
}

// ── Tree ──────────────────────────────────────────────────────────────────
function tree(): Voxel[] {
  const s = new Sculpt();
  // Trunk.
  s.box(2, 3, 0, 2, 2, 3, C.brown);
  // Foliage — a chunky green blob.
  s.box(1, 4, 3, 5, 1, 4, C.green);
  s.box(2, 3, 6, 6, 2, 3, C.green);
  s.box(0, 5, 3, 4, 2, 3, C.green);
  return s.voxels();
}

// ── Whale ─────────────────────────────────────────────────────────────────
// x = width (0..4), z = length (0 tail .. 7 nose), y = height.
function whale(): Voxel[] {
  const s = new Sculpt();
  // Rounded body.
  s.box(0, 4, 1, 3, 1, 6, C.navy);
  s.box(1, 3, 1, 3, 6, 7, C.navy); // tapered nose
  // White belly.
  s.box(0, 4, 1, 1, 2, 5, C.white);
  s.box(1, 3, 1, 1, 6, 6, C.white);
  // Knock the top corners off so it reads as round.
  s.box(0, 0, 3, 3, 1, 1, C.navy);
  // Tail flukes spreading at the back.
  s.box(0, 4, 2, 2, 0, 0, C.navy);
  s.set(0, 3, 0, C.navy);
  s.set(4, 3, 0, C.navy);
  // Eyes.
  s.set(0, 2, 6, C.black);
  s.set(4, 2, 6, C.black);
  // Blowhole spout.
  s.set(2, 4, 5, C.lightBlue);
  s.set(2, 5, 5, C.lightBlue);
  s.set(1, 5, 5, C.lightBlue);
  s.set(3, 5, 5, C.lightBlue);
  return s.voxels();
}

// ── Fish ──────────────────────────────────────────────────────────────────
// Flat side view in the x-y plane, 2 bricks deep. Tail on the right.
function fish(): Voxel[] {
  const s = new Sculpt();
  const rows = [
    "..1111..", // top
    ".1111111",
    "111111111",
    ".1111111",
    "..1111..", // bottom
  ];
  rows.forEach((row, r) => {
    const y = rows.length - 1 - r;
    [...row].forEach((c, x) => {
      if (c === "1") {
        s.set(x, y, 0, C.yellow);
        s.set(x, y, 1, C.yellow);
      }
    });
  });
  // Tail fin flaring out at the right.
  for (const x of [8]) {
    s.set(x, 4, 0, C.darkOrange);
    s.set(x, 4, 1, C.darkOrange);
    s.set(x, 0, 0, C.darkOrange);
    s.set(x, 0, 1, C.darkOrange);
  }
  // Top dorsal fin.
  s.set(3, 5, 0, C.darkOrange);
  s.set(4, 5, 0, C.darkOrange);
  s.set(3, 5, 1, C.darkOrange);
  s.set(4, 5, 1, C.darkOrange);
  // Eye near the mouth (left).
  s.set(1, 3, 0, C.white);
  s.set(1, 3, 1, C.white);
  s.set(0, 3, 0, C.black);
  s.set(0, 3, 1, C.black);
  return s.voxels();
}

// ── Octopus ───────────────────────────────────────────────────────────────
function octopus(): Voxel[] {
  const s = new Sculpt();
  // Bulbous head.
  s.box(1, 3, 2, 4, 1, 3, C.purple);
  s.set(2, 5, 2, C.purple); // crown
  s.box(1, 3, 4, 4, 2, 2, C.purple);
  // Eyes on the front face (z=3).
  s.set(1, 3, 3, C.white);
  s.set(3, 3, 3, C.white);
  s.set(1, 4, 3, C.black);
  s.set(3, 4, 3, C.black);
  // Eight tentacles curling out around the base ring.
  const arms: [number, number][] = [
    [0, 0], [0, 2], [0, 4],
    [4, 0], [4, 2], [4, 4],
    [2, 0], [2, 4],
  ];
  for (const [x, z] of arms) {
    s.set(clamp(x, 0, 4), 1, clamp(z, 0, 4), C.purple);
    // Curl one cell further out at floor level.
    const ox = x === 0 ? -1 : x === 4 ? 5 : x;
    const oz = z === 0 ? -1 : z === 4 ? 5 : z;
    s.set(ox, 0, oz, C.teal);
  }
  return s.voxels();
}

// ── Crab ──────────────────────────────────────────────────────────────────
function crab(): Voxel[] {
  const s = new Sculpt();
  // Wide shell.
  s.box(0, 5, 1, 2, 1, 3, C.red);
  s.box(1, 4, 1, 2, 0, 0, C.red);
  s.box(1, 4, 1, 2, 4, 4, C.red); // front lip
  // Eyes on stalks.
  s.set(1, 3, 4, C.red);
  s.set(4, 3, 4, C.red);
  s.set(1, 4, 4, C.white);
  s.set(4, 4, 4, C.white);
  s.set(1, 4, 5, C.black);
  s.set(4, 4, 5, C.black);
  // Big claws reaching forward.
  s.box(0, 0, 1, 2, 4, 5, C.darkOrange);
  s.box(5, 5, 1, 2, 4, 5, C.darkOrange);
  s.set(0, 2, 6, C.darkOrange);
  s.set(5, 2, 6, C.darkOrange);
  // Little legs poking out the sides.
  for (const z of [1, 2, 3]) {
    s.set(-1, 0, z, C.red);
    s.set(6, 0, z, C.red);
  }
  return s.voxels();
}

// ── Sea turtle ─────────────────────────────────────────────────────────────
function turtle(): Voxel[] {
  const s = new Sculpt();
  // Domed shell.
  s.box(0, 4, 1, 2, 0, 4, C.seaGreen);
  s.box(1, 3, 1, 3, 1, 3, C.seaGreen);
  s.set(2, 4, 2, C.seaGreen);
  // Shell pattern (darker hexagon hints).
  s.set(2, 3, 2, C.darkGreen);
  s.set(1, 2, 1, C.darkGreen);
  s.set(3, 2, 3, C.darkGreen);
  s.set(1, 2, 3, C.darkGreen);
  s.set(3, 2, 1, C.darkGreen);
  // Head poking out the front.
  s.box(2, 2, 1, 1, 5, 6, C.green);
  s.set(2, 2, 6, C.green);
  s.set(1, 2, 6, C.black);
  s.set(3, 2, 6, C.black);
  // Four flippers at the corners.
  s.set(-1, 1, 1, C.green);
  s.set(5, 1, 1, C.green);
  s.set(-1, 1, 3, C.green);
  s.set(5, 1, 3, C.green);
  return s.voxels();
}

// ── Shark ─────────────────────────────────────────────────────────────────
function shark(): Voxel[] {
  const s = new Sculpt();
  // Torpedo body.
  s.box(0, 3, 1, 3, 1, 6, C.gray);
  s.box(1, 2, 2, 3, 6, 7, C.gray); // pointed snout
  // White belly.
  s.box(0, 3, 1, 1, 2, 5, C.white);
  // Toothy mouth.
  s.box(0, 3, 1, 1, 6, 6, C.white);
  // Tail fin at the back.
  s.set(1, 4, 0, C.gray);
  s.set(2, 4, 0, C.gray);
  s.set(1, 0, 0, C.gray);
  s.set(2, 0, 0, C.gray);
  s.box(1, 2, 2, 3, 0, 0, C.gray);
  // Dorsal fin on top.
  s.set(1, 4, 3, C.gray);
  s.set(2, 4, 3, C.gray);
  s.set(1, 5, 3, C.gray);
  // Side pectoral fins.
  s.set(-1, 1, 4, C.gray);
  s.set(4, 1, 4, C.gray);
  // Eyes.
  s.set(0, 3, 6, C.black);
  s.set(3, 3, 6, C.black);
  return s.voxels();
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export const MODELS: Model[] = [
  { name: "tiger", label: "Tiger", emoji: "🐯", group: "land", voxels: tiger() },
  { name: "heart", label: "Heart", emoji: "❤️", group: "land", voxels: heart() },
  { name: "duck", label: "Duck", emoji: "🦆", group: "land", voxels: duck() },
  { name: "tree", label: "Tree", emoji: "🌳", group: "land", voxels: tree() },
  { name: "whale", label: "Whale", emoji: "🐳", group: "sea", voxels: whale() },
  { name: "fish", label: "Fish", emoji: "🐠", group: "sea", voxels: fish() },
  { name: "shark", label: "Shark", emoji: "🦈", group: "sea", voxels: shark() },
  { name: "octopus", label: "Octopus", emoji: "🐙", group: "sea", voxels: octopus() },
  { name: "crab", label: "Crab", emoji: "🦀", group: "sea", voxels: crab() },
  { name: "turtle", label: "Turtle", emoji: "🐢", group: "sea", voxels: turtle() },
];
