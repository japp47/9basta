import { clamp } from '@/lib/maths';

export const PENS = {
  blue: { label: 'Blue pen', ink: '#24408e' },
  black: { label: 'Black pen', ink: '#1a1a1a' },
  red: { label: 'Red pen', ink: '#c0202b' },
  green: { label: 'Green pen', ink: '#14713d' },
} as const;
export type PenId = keyof typeof PENS;
export const PEN_IDS = Object.keys(PENS) as PenId[];

/** Everything is measured against the shirt, from 0 to 1, so it stays put at any size. */
export interface Point {
  x: number;
  y: number;
}
export interface Line {
  kind: 'line';
  pen: PenId;
  points: Point[];
}
export interface Note extends Point {
  kind: 'note';
  pen: PenId;
  text: string;
  /** In radians. Nobody ever wrote straight on a shirt. */
  tilt: number;
  size: number;
}
export type Mark = Line | Note;

export const NOTE_MAX = 28;
export const NOTE_FONT = "'Caveat Variable', cursive";
const NOTE_WEIGHT = 700;
const NOTE_SIZE = 0.03;
/** Longer than this and it goes on two lines, or it would run off the cloth. */
const ONE_LINE = 13;
/** The widest a line may be. Capital letters get squeezed, as they were then. */
const NOTE_WIDTH = 0.165;
const LINE_HEIGHT = 0.88;
const NIB = 0.0026;

/** What was already there when you got the shirt. Unsigned, like half of them always were. */
export const FIRST_NOTES: readonly Note[] = [
  { kind: 'note', pen: 'blue', text: 'Last bench forever', x: 0.425, y: 0.4, tilt: -0.1, size: 0.035 },
  { kind: 'note', pen: 'red', text: 'You still owe me a samosa', x: 0.605, y: 0.53, tilt: 0.07, size: 0.029 },
  { kind: 'note', pen: 'black', text: "Don't become boring", x: 0.2, y: 0.45, tilt: -0.34, size: 0.031 },
  { kind: 'note', pen: 'green', text: 'Who has my geometry box?', x: 0.795, y: 0.415, tilt: 0.47, size: 0.028 },
];

const stroke = (...points: Array<[x: number, y: number]>): Line => ({ kind: 'line', pen: 'blue', points: points.map(([x, y]) => ({ x, y })) });
/** Three stumps, two bails and a ball, by somebody who was bored in Maths. */
const DOODLE: readonly Line[] = [
  stroke([0.362, 0.845], [0.3625, 0.88], [0.361, 0.932]),
  stroke([0.3725, 0.842], [0.372, 0.89], [0.373, 0.934]),
  stroke([0.383, 0.844], [0.3835, 0.89], [0.3825, 0.931]),
  stroke([0.36, 0.842], [0.366, 0.839], [0.3725, 0.841]),
  stroke([0.373, 0.84], [0.379, 0.837], [0.3855, 0.841]),
  stroke([0.4, 0.905], [0.4035, 0.897], [0.408, 0.903], [0.407, 0.914], [0.4015, 0.914], [0.4, 0.905]),
];
export const FIRST_MARKS: readonly Mark[] = [...FIRST_NOTES, ...DOODLE];

/** Free places on the front, for words that are typed. They go round again when all are used. */
const SPOTS: ReadonlyArray<Point & { tilt: number }> = [
  { x: 0.425, y: 0.62, tilt: -0.07 },
  { x: 0.605, y: 0.76, tilt: 0.05 },
  { x: 0.505, y: 0.88, tilt: -0.03 },
  { x: 0.6, y: 0.385, tilt: -0.05 },
  { x: 0.43, y: 0.76, tilt: 0.06 },
  { x: 0.61, y: 0.9, tilt: 0.04 },
];

export function writeNote(text: string, pen: PenId, already: number): Note {
  const spot = SPOTS[already % SPOTS.length] ?? { x: 0.5, y: 0.7, tilt: 0 };
  return { kind: 'note', pen, text, ...spot, size: NOTE_SIZE };
}

/** Breaks a long note at the space nearest its middle. */
export function toLines(text: string): string[] {
  if (text.length <= ONE_LINE) return [text];
  const middle = text.length / 2;
  const spaces = [...text.matchAll(/ /g)].map((match) => match.index);
  if (spaces.length === 0) return [text];
  const at = spaces.reduce((best, space) => (Math.abs(space - middle) < Math.abs(best - middle) ? space : best));
  return [text.slice(0, at), text.slice(at + 1)];
}

export function toPoint(clientX: number, clientY: number, box: DOMRect): Point {
  return { x: clamp((clientX - box.left) / box.width, 0, 1), y: clamp((clientY - box.top) / box.height, 0, 1) };
}

function drawLine(ctx: CanvasRenderingContext2D, { pen, points }: Line, width: number, height: number): void {
  const [first] = points;
  if (!first) return;
  ctx.strokeStyle = PENS[pen].ink;
  ctx.fillStyle = PENS[pen].ink;
  ctx.lineWidth = Math.max(1.6, NIB * width);
  ctx.beginPath();
  if (points.length === 1) {
    ctx.arc(first.x * width, first.y * height, ctx.lineWidth * 0.8, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.moveTo(first.x * width, first.y * height);
  // Curves through the middle of each step, so a quick hand still looks round.
  points.forEach((point, index) => {
    const next = points[index + 1] ?? point;
    ctx.quadraticCurveTo(point.x * width, point.y * height, ((point.x + next.x) / 2) * width, ((point.y + next.y) / 2) * height);
  });
  ctx.stroke();
}

function drawNote(ctx: CanvasRenderingContext2D, note: Note, width: number, height: number): void {
  ctx.save();
  ctx.translate(note.x * width, note.y * height);
  ctx.rotate(note.tilt);
  ctx.font = `${NOTE_WEIGHT} ${note.size * width}px ${NOTE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PENS[note.pen].ink;
  const lines = toLines(note.text);
  lines.forEach((line, index) => ctx.fillText(line, 0, (index - (lines.length - 1) / 2) * note.size * width * LINE_HEIGHT, NOTE_WIDTH * width));
  ctx.restore();
}

export function drawMark(ctx: CanvasRenderingContext2D, mark: Mark, width: number, height: number): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (mark.kind === 'line') drawLine(ctx, mark, width, height);
  else drawNote(ctx, mark, width, height);
}

const SHARPEST = 2;

/** Draws everything on the shirt again, at the size it has now. */
export function repaint(canvas: HTMLCanvasElement, marks: readonly Mark[]): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scale = Math.min(window.devicePixelRatio || 1, SHARPEST);
  const width = Math.round(canvas.clientWidth * scale);
  const height = Math.round(canvas.clientHeight * scale);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.clearRect(0, 0, width, height);
  for (const mark of [...FIRST_MARKS, ...marks]) drawMark(ctx, mark, width, height);
}
