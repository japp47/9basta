/** Scene units are decimetres-ish: the real bag is 46 × 30 × 16 cm. */
export const BAG = {
  WIDTH: 1.5,
  HEIGHT: 2.3,
  DEPTH: 0.8,
  RADIUS: 0.28,
  POCKET_WIDTH: 1.05,
  POCKET_HEIGHT: 1.0,
  POCKET_DEPTH: 0.16,
  POCKET_Y: -0.5,
  BASE_HEIGHT: 0.22,
} as const;

export const TAG = {
  WIDTH: 0.3,
  HEIGHT: 0.48,
  DEPTH: 0.03,
  STRING: 0.18,
  /** Hangs just proud of the front face beside the zip pull, clear of the pocket below (its top is y 0). */
  PIVOT: [0.42, 0.95, BAG.DEPTH / 2 + 0.05] as const,
} as const;

/** Warm fill and rim so the bag sits in the haldi light of the sun card. */
export const LIGHT_COLOUR = { WARM_FILL: '#FFE6B0', WARM_RIM: '#FFD27A' } as const;

export const CAMERA = { POSITION: [0, 0.25, 6.2] as const, FOV: 30 } as const;

export const VIEW_IDS = ['front', 'side', 'back'] as const;
export type ViewId = (typeof VIEW_IDS)[number];

export const VIEW_YAW: Record<ViewId, number> = {
  front: -0.35,
  side: Math.PI / 2,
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
  IDLE_SPIN: 0.12,
} as const;

export const TEXTURE = {
  POCKET_PX: 512,
  TAG_PX_W: 256,
  WEAVE_PX: 64,
  WEAVE_REPEAT: 10,
} as const;
