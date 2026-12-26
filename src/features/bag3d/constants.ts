/** Scene units are decimetres-ish: the real bag is 46 × 30 × 16 cm. */
export const BAG = {
  WIDTH: 1.5,
  HEIGHT: 2.3,
} as const;

/** The Jaali's front panel. Its outline and slots are in jaaliGeometry, shared with the flat drawing. */
const PANEL_LIFT = 0.012;
const PANEL_DEPTH = 0.03;
const BEVEL = 0.016;
export const JAALI = {
  PANEL_LIFT,
  PANEL_DEPTH,
  BEVEL,
  /** The face of the panel, measured off the fabric. */
  PANEL_FRONT: PANEL_LIFT + PANEL_DEPTH + BEVEL,
  PANEL_POINTS: 170,
  CHARM_LAYER_GAP: 0.008,
} as const;

export const MATERIAL = {
  FABRIC: { roughness: 0.88, bumpScale: 0.6, sheen: 0.55, sheenRoughness: 0.5 },
  WEBBING: { roughness: 0.78 },
  MOULDED: { roughness: 0.62 },
} as const;

export const TAG = {
  WIDTH: 0.25,
  HEIGHT: 0.4,
  DEPTH: 0.03,
  STRING: 0.12,
  /** Hangs from its ring, just proud of the front and clear of the belt below. */
  PIVOT: [0.38, 0.74, 0.45] as const,
} as const;

/** Where the Core's trims sit on its front. */
export const CORE = {
  BELT_Y: 0.2,
  BELT_WIDTH: 0.1,
  /** The belt is stitched down at these places, and stands up a little between them. */
  BELT_TACKS: [-0.46, -0.23, 0, 0.23, 0.46],
  BELT_LOOP: 0.016,
  TOP_ZIP_Y: 0.44,
  LABEL: { WIDTH: 0.36, HEIGHT: 0.115, Y: 0.68 },
  /** The double row of stitches that holds the base on. */
  SEAM_Y: -0.925,
} as const;

/** Warm fill and rim so the bag sits in the haldi light of the sun card. */
export const LIGHT_COLOUR = { WARM_FILL: '#FFE6B0', WARM_RIM: '#FFD27A' } as const;

export const CAMERA = { POSITION: [0, 0.25, 6.2] as const, FOV: 30 } as const;

/** What the scene does as the bag opens: it steps back to make room, sinks to the floor, and bows a little so you can see in. */
export const OPEN_STAGE = { SCALE: 0.9, DROP: -0.12, BOW: 0.2 } as const;

/** A warm light in the mouth of the bag, on only while it is open. */
export const INSIDE_LIGHT = { COLOUR: '#FFB52E', POWER: 4, REACH: 1.5, AT: [0, 0.8, 0.1] as const } as const;

export const VIEW_IDS = ['front', 'side', 'back'] as const;
export type ViewId = (typeof VIEW_IDS)[number];

export const VIEW_YAW: Record<ViewId, number> = {
  front: -0.35,
  /** The side with the bottle pocket in use. */
  side: -Math.PI / 2,
  back: Math.PI,
};

export const VIEW_LABEL: Record<ViewId, string> = { front: 'Front', side: 'Side', back: 'Back' };

export const MOTION = {
  /** How fast the bag eases toward the drag/preset angle (per second). */
  TURN_DAMPING: 6,
  DRAG_SPEED: Math.PI * 1.4,
  KEY_STEP: Math.PI / 8,
  ENTRANCE_DROP: 1.8,
  ENTRANCE_SECONDS: 0.9,
  TAG_STIFFNESS: 28,
  TAG_DAMPING: 2.6,
  TAG_IDLE_AMPLITUDE: 0.05,
  TAG_TURN_COUPLING: 0.9,
  TAG_LANDING_KICK: 3.2,
  /** At rest the hero bag turns a little each way and keeps its front in view. */
  SWAY_ANGLE: 0.42,
  SWAY_SPEED: 0.55,
  /** Nearly straight on, so you can see in. */
  OPEN_YAW: -0.16,
  /** A charm flying in and pressing into its slot. */
  POP_SECONDS: 0.42,
  POP_DISTANCE: 0.7,
} as const;

export const TEXTURE = {
  /** The pocket is laid out on a 512 grid and painted at twice that. */
  POCKET_PX: 512,
  POCKET_SCALE: 2,
  ART_PX: 256,
  TAG_PX_W: 256,
  WEAVE_PX: 64,
  WEAVE_REPEAT: 10,
  HEATHER_PX: 256,
  HEATHER_REPEAT: 2.4,
  /** Zip teeth, webbing ribs and stitches per scene unit. */
  ZIP_REPEAT: 36,
  RIB_REPEAT: 26,
  STITCH_REPEAT: 17,
  LABEL_PX_W: 512,
} as const;
