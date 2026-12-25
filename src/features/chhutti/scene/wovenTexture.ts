import { createElement } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { Gathri } from '@/components/brand/Gathri';
import { loadSvg, svgMarkup } from '@/lib/rasterSvg';
import { BAND_THREADS } from '../colours';

/**
 * Draws a woven label. The artwork is painted at one pixel per thread, snapped to the few colours a loom has loaded,
 * then blown up with light and shade on every thread. That gives the logo its stepped, stitched edge.
 */

const ANISOTROPY = 16;

interface Threads {
  ground: string;
  type: string;
}

type Rgb = [number, number, number];

function canvas(width: number, height: number, readOften = false): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  const context = element.getContext('2d', { willReadFrequently: readOften });
  if (!context) throw new Error('2D canvas unavailable');
  return [element, context];
}

function toRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Every pixel becomes one of the threads on the loom: no in-between colours. */
function snapToThreads(ctx: CanvasRenderingContext2D, width: number, height: number, palette: readonly Rgb[]): void {
  const image = ctx.getImageData(0, 0, width, height);
  // Whole pixels at once, and most pixels repeat the one before, so only the edges of the artwork need the search.
  const pixels = new Uint32Array(image.data.buffer);
  const threads = palette.map(([r, g, b]) => ({ r, g, b, pixel: ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 }));
  let seen = -1;
  let snapped = 0;
  for (let i = 0; i < pixels.length; i++) {
    const pixel = pixels[i] ?? 0;
    if (pixel !== seen) {
      seen = pixel;
      let bestDistance = Infinity;
      for (const thread of threads) {
        const distance = ((pixel & 255) - thread.r) ** 2 + (((pixel >> 8) & 255) - thread.g) ** 2 + (((pixel >> 16) & 255) - thread.b) ** 2;
        if (distance < bestDistance) {
          bestDistance = distance;
          snapped = thread.pixel;
        }
      }
    }
    pixels[i] = snapped;
  }
  ctx.putImageData(image, 0, 0);
}

/** Light on top of each thread and shade where it dips under the next. Rows are offset by half, like a twill. */
function threadShading(cell: number): HTMLCanvasElement {
  const [tile, ctx] = canvas(cell * 2, cell * 2);
  for (let row = 0; row < 2; row++) {
    for (let column = -1; column < 3; column++) {
      const x = column * cell * 2 + (row ? cell : 0);
      const y = row * cell;
      const across = ctx.createLinearGradient(0, y, 0, y + cell);
      across.addColorStop(0, 'rgb(0 0 0 / 0.34)');
      across.addColorStop(0.35, 'rgb(255 255 255 / 0.2)');
      across.addColorStop(1, 'rgb(0 0 0 / 0.3)');
      ctx.fillStyle = across;
      ctx.fillRect(x, y, cell * 2, cell);
      ctx.fillStyle = 'rgb(0 0 0 / 0.22)';
      ctx.fillRect(x, y, 1, cell);
    }
  }
  return tile;
}

const MARK_PX = 320;
let mark: Promise<HTMLImageElement> | undefined;
/** The 9Basta logo mark in the band's yellow. */
export function loadMark(): Promise<HTMLImageElement> {
  mark ??= svgMarkup(createElement(Gathri, { size: MARK_PX, color: BAND_THREADS.type, bg: BAND_THREADS.ground })).then(loadSvg);
  return mark;
}

type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

function weave(target: HTMLCanvasElement, cell: number, threads: Threads, paint: Paint): void {
  const ctx = target.getContext('2d');
  if (!ctx) return;
  const columns = Math.floor(target.width / cell);
  const rows = Math.floor(target.height / cell);
  const [loom, small] = canvas(columns, rows, true);
  small.fillStyle = threads.ground;
  small.fillRect(0, 0, columns, rows);
  paint(small, columns, rows);
  snapToThreads(small, columns, rows, [toRgb(threads.ground), toRgb(threads.type)]);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(loom, 0, 0, target.width, target.height);
  const shading = ctx.createPattern(threadShading(cell), 'repeat');
  if (!shading) return;
  ctx.fillStyle = shading;
  ctx.fillRect(0, 0, target.width, target.height);
}

/** Share of the band's height the logo takes. */
const MARK_HEIGHT = 0.7;

/** The band on the wrist, laid flat: black, with the logo at the front and at the back. The back one sits across the join. */
export function paintWristband(target: HTMLCanvasElement, cell: number, logo: HTMLImageElement): void {
  weave(target, cell, BAND_THREADS, (ctx, width, height) => {
    ctx.imageSmoothingQuality = 'high';
    const tall = height * MARK_HEIGHT;
    const wide = (tall * logo.naturalWidth) / logo.naturalHeight;
    [0, width / 2, width].forEach((x) => ctx.drawImage(logo, x - wide / 2, (height - tall) / 2, wide, tall));
  });
}

export function createTexture(width: number, height: number): { element: HTMLCanvasElement; texture: CanvasTexture } {
  const [element] = canvas(width, height);
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = ANISOTROPY;
  return { element, texture };
}
