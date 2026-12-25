/** Raw colours for WebGL and canvas. Mirrors the night and lamp tokens in styles/index.css; keep the two in step. */
/** The band: black cloth, yellow thread. Nothing else is woven into it. */
export const BAND_THREADS = { ground: '#121214', type: '#FFC52E' } as const;
export const CLASP_BLACK = '#1A1A1D';

/** Between the light skin picture (0) and the dark one (1). */
export const SKIN_TONE = 0.42;
/** Light on the wrist: one warm lamp, a soft white fill, and black everywhere else. */
export const LIGHT = { SUN: '#FFE2B4', LAMP: '#FFC52E', FILL: '#D9D6CF', GROUND: '#0B0906', ROOM: '#0A0A0A' } as const;
