import { PROPS } from '@/features/belongings/props';
import { drawMark, FIRST_MARKS, NOTE_FONT, type Mark } from './ink';

const FILE_NAME = 'last-day-of-school.png';
const SIGNATURE = '9basta.in';
/** The whole shirt, or an upright picture of its front when the sleeves were off the screen anyway. */
const FRAME = {
  wide: { width: 1800, height: 1200, shirt: 1700, top: 60 },
  tall: { width: 1080, height: 1350, shirt: 2050, top: 40 },
} as const;
export type PictureShape = keyof typeof FRAME;

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function newCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas to draw the picture on');
  return [canvas, ctx];
}

async function drawPicture(marks: readonly Mark[], shape: PictureShape): Promise<Blob> {
  const [wall, shirt] = await Promise.all([loadImage(PROPS.wall.src), loadImage(PROPS.shirt.src), document.fonts.load(`700 32px ${NOTE_FONT}`)]);
  const frame = FRAME[shape];
  const [canvas, ctx] = newCanvas(frame.width, frame.height);
  const cover = Math.max(frame.width / wall.width, frame.height / wall.height);
  ctx.drawImage(wall, (frame.width - wall.width * cover) / 2, frame.height - wall.height * cover, wall.width * cover, wall.height * cover);

  const height = Math.round((frame.shirt * PROPS.shirt.height) / PROPS.shirt.width);
  const left = (frame.width - frame.shirt) / 2;
  ctx.save();
  ctx.shadowColor = 'rgb(0 0 0 / 0.6)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 28;
  ctx.drawImage(shirt, left, frame.top, frame.shirt, height);
  ctx.restore();

  const [ink, inkCtx] = newCanvas(frame.shirt, height);
  for (const mark of [...FIRST_MARKS, ...marks]) drawMark(inkCtx, mark, frame.shirt, height);
  // Ink that went over the edge never touched the cloth.
  inkCtx.globalCompositeOperation = 'destination-in';
  inkCtx.drawImage(shirt, 0, 0, frame.shirt, height);
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(ink, left, frame.top);
  ctx.globalCompositeOperation = 'source-over';

  ctx.font = "700 34px 'Mona Sans Variable', sans-serif";
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffc52e';
  ctx.fillText(SIGNATURE, frame.width - 48, frame.height - 44);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture came out empty'))), 'image/png'));
}

/** Phones get their share sheet, which can save too. Everything else gets a file. */
export async function savePicture(marks: readonly Mark[], shape: PictureShape): Promise<void> {
  const file = new File([await drawPicture(marks, shape)], FILE_NAME, { type: 'image/png' });
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
    }
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = FILE_NAME;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
