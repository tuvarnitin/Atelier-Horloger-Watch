import type { CameraKeyframe, ChapterLayout, Vec3 } from "@/types/watch";

/* -------------------------------------------------------------------------- */
/*  Asset                                                                      */
/* -------------------------------------------------------------------------- */

export const MODEL_URL = "/models/atelier-horloger-watch.glb";

/** Name of the root group inside the GLB (child of the unnamed AuxScene). */
export const ROOT_NODE = "Atelier_Horloger_Watch";

/** World scale applied to the model (model units are treated as millimetres). */
export const MODEL_SCALE = 0.04;

/**
 * Groups that are present in the model but are NOT disassembly chapters.
 * They are faded out while the anatomy stage is active (the bracelet is modelled
 * as a worn loop hanging ~50 units below the case, which would collide with the
 * horizontal exploded row) and faded back in on reassembly.
 */
export const BRACELET_GROUPS = ["bracelet_a", "bracelet_b", "clasp"] as const;

/* -------------------------------------------------------------------------- */
/*  Explode geometry                                                           */
/* -------------------------------------------------------------------------- */

/**
 * The stack axis of the supplied model is +Y (dial faces +Y, caseback faces -Y).
 * In the anatomy pose that axis is rotated onto the HORIZONTAL screen axis:
 *   model +Y  ->  screen LEFT   (crystal side)
 *   model -Y  ->  screen RIGHT  (movement / caseback side)
 *   model +X  ->  screen UP     (crown side)
 * so the parts separate left-to-right across the screen.
 *
 * Every offset below was derived from the inspected bounding boxes so that parts
 * leave the stack outermost-first and never pass through a part that is still
 * assembled (see docs/ASSET_INVENTORY.md).
 */
export const SPACING = 15; // model units between consecutive exploded parts

/* -------------------------------------------------------------------------- */
/*  Poses (Euler angles in radians)                                            */
/* -------------------------------------------------------------------------- */

/**
 * pitch = rotation about the screen X axis, yaw = rotation about the screen Y axis,
 * both applied AFTER the base orientation (face-to-camera for hero/final,
 * stack-axis-horizontal for the anatomy stage).
 */
export const POSES = {
  hero: { pitch: -0.32, yaw: -0.5 },
  anatomy: { pitch: 0.2, yaw: 0.42 },
  final: { pitch: -0.18, yaw: -0.32 },
} as const;

/* -------------------------------------------------------------------------- */
/*  Chapter layout (order = disassembly order)                                 */
/* -------------------------------------------------------------------------- */

const y = (v: number): Vec3 => [0, v, 0];

export const CHAPTER_LAYOUT: ChapterLayout[] = [
  /* ---- face side: moves toward screen LEFT (model +Y) ---------------------- */
  {
    id: "crystal",
    nodes: ["crystal"],
    offsets: { crystal: y(100.505) }, // centre 4.495 -> slot +105
    focus: [0, 105, 0],
    anchor: [17, 105, 0],
    frameWidth: 78,
  },
  {
    id: "crystal-gasket",
    nodes: ["crystal_gasket"],
    offsets: { crystal_gasket: y(86.5) }, // 3.5 -> +90
    focus: [0, 90, 0],
    anchor: [16.6, 90, 0],
    frameWidth: 74,
  },
  {
    id: "bezel",
    nodes: ["bezel"],
    offsets: { bezel: y(70.925) }, // 4.075 -> +75
    focus: [0, 75, 0],
    anchor: [20.4, 75, 0],
    frameWidth: 92,
  },
  {
    id: "hands",
    nodes: ["hands", "hour_hand", "minute_hand", "second_hand"],
    // The three hands share one slot and are staggered +/-3.5 along the axis.
    offsets: {
      hands: y(56.14), // 3.86 -> +60
      hour_hand: y(-3.5),
      minute_hand: y(0),
      second_hand: y(3.5),
    },
    focus: [5.3, 60, 0],
    anchor: [14, 63.5, 0],
    frameWidth: 76,
  },
  {
    id: "indices",
    nodes: ["indices"],
    offsets: { indices: y(41.997) }, // 3.003 -> +45
    focus: [-0.9, 45, 0],
    anchor: [15, 45, 0],
    frameWidth: 78,
  },
  {
    id: "date-frame",
    nodes: ["date_frame"],
    offsets: { date_frame: y(27.02) }, // 2.98 -> +30
    focus: [12.6, 30, 0],
    anchor: [15.5, 30, 0],
    frameWidth: 56,
  },
  {
    id: "dial",
    nodes: ["dial"],
    offsets: { dial: y(12.28) }, // 2.72 -> +15
    focus: [0, 15, 0],
    anchor: [17, 15, 0],
    frameWidth: 76,
  },
  /* ---- crown & stem: moves along its OWN axis (model +X = screen UP) ------- */
  {
    id: "crown-stem",
    nodes: ["stem", "crown"],
    offsets: { stem: [14, 0, 0], crown: [26, 0, 0] },
    focus: [41, -0.6, 0],
    anchor: [52.5, -0.6, 0],
    frameWidth: 84,
  },
  /* ---- back side: moves toward screen RIGHT (model -Y), outermost first ---- */
  {
    id: "caseback",
    nodes: ["back"],
    offsets: { back: y(-114.5) }, // -5.5 -> -120
    focus: [0, -120, 0],
    anchor: [17.7, -120, 0],
    frameWidth: 80,
  },
  {
    id: "case-gasket",
    nodes: ["case_gasket"],
    offsets: { case_gasket: y(-100.3) }, // -4.7 -> -105
    focus: [0, -105, 0],
    anchor: [17.3, -105, 0],
    frameWidth: 78,
  },
  {
    id: "rotor",
    nodes: ["rotor"],
    offsets: { rotor: y(-84.85) }, // -5.15 -> -90
    focus: [1, -90, 3],
    anchor: [11, -90, 3],
    frameWidth: 64,
  },
  {
    id: "balance-wheel",
    nodes: ["balance_wheel"],
    offsets: { balance_wheel: y(-70.3) }, // -4.7 -> -75
    focus: [-8.5, -75, -8.5],
    anchor: [-4.8, -75, -8.5],
    frameWidth: 54,
  },
  {
    id: "gear-train",
    nodes: ["gear_1", "gear_2", "gear_3", "gear_4"],
    // Four gears share one slot at -60, staggered -6 / -2 / +2 / +6 along the axis.
    offsets: {
      gear_1: y(-61.325),
      gear_2: y(-57.35),
      gear_3: y(-53.35),
      gear_4: y(-49.35),
    },
    focus: [0, -60, -5],
    anchor: [-0.8, -66, -4.5],
    frameWidth: 58,
  },
  {
    id: "jewels",
    nodes: ["jewels"],
    offsets: { jewels: y(-40.55) }, // -4.45 -> -45
    focus: [1.5, -45, -5.5],
    anchor: [9.5, -45, -5.5],
    frameWidth: 58,
  },
  {
    id: "main-plate",
    nodes: ["main_plate"],
    offsets: { main_plate: y(-25.8) }, // -4.2 -> -30
    focus: [0, -30, 0],
    anchor: [14, -30, 0],
    frameWidth: 66,
  },
  {
    id: "movement-body",
    nodes: ["movement_body"],
    offsets: { movement_body: y(-12.475) }, // -2.525 -> -15
    focus: [0, -15, 0],
    anchor: [14.5, -15, 0],
    frameWidth: 66,
  },
  /* ---- the case is the datum: it never moves -------------------------------- */
  {
    id: "case",
    nodes: ["case"],
    offsets: { case: y(0) },
    focus: [0.5, -0.65, 0],
    anchor: [20.2, -0.65, 0],
    frameWidth: 108,
  },
];

export const CHAPTER_COUNT = CHAPTER_LAYOUT.length;

/* -------------------------------------------------------------------------- */
/*  Camera keyframes                                                           */
/* -------------------------------------------------------------------------- */

export const KF_HERO: CameraKeyframe = { focus: [0, 0, 0], frameWidth: 132, nx: 0.2 };
/** Assembled watch settled in the anatomy pose, before any part moves. */
export const KF_ASSEMBLED: CameraKeyframe = { focus: [0.5, -0.65, 0], frameWidth: 108, nx: 0.22 };
/** Whole exploded row. */
export const KF_OVERVIEW: CameraKeyframe = { focus: [0, -7.5, 0], frameWidth: 330, nx: 0.12 };
/** Movement close-up (section 04): the back-side stack. */
export const KF_MOVEMENT: CameraKeyframe = { focus: [0, -68, 0], frameWidth: 150, nx: 0.2 };
/** Final hero-like composition after reassembly. */
export const KF_FINAL: CameraKeyframe = { focus: [0, -3, 0], frameWidth: 150, nx: 0.2 };

/* -------------------------------------------------------------------------- */
/*  Timeline schedule (units are abstract; scroll distance is set per device)  */
/* -------------------------------------------------------------------------- */

export const SCHEDULE = {
  /** Assembled, settled hold before the first part moves. */
  intro: 0.8,
  /** One chapter = move + hold. */
  unit: 1,
  /** Fraction of a unit spent moving; the rest is inspection time. */
  moveFraction: 0.55,
  /** Pull back to show the whole exploded row. */
  overview: 1,
} as const;

/** Reassembly stagger: window length as a fraction of the reassembly timeline. */
export const REASSEMBLY_WINDOW = 0.3;

/** Scroll length in viewport heights per schedule unit. */
export const SCROLL_VH_PER_UNIT = { desktop: 52, mobile: 38 } as const;
/** Pinned length of the final reassembly, in viewport heights. */
export const FINAL_SCROLL_VH = { desktop: 190, mobile: 150 } as const;
