import { createElement } from 'react';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { Charm } from '@/components/brand/Charm';
import { Gathri } from '@/components/brand/Gathri';
import { Wordmark } from '@/components/brand/Wordmark';
import { BAG_COLOURS, patchLook, type BagColourId, type BagPalette, type PatchId } from '@/constants/catalog';
import { BRAND } from '@/constants/colours';
import type { CharmId } from '@/constants/jaali';
import { loadSvg, svgMarkup } from '@/lib/rasterSvg';
import { TEXTURE } from './constants';

const NAME_ON_LIGHT = '#3C3934';
const NAME_ON_DARK = '#E3A21A';
/** The site face, so the embroidered name and the city tag match the page. Canvas can't read CSS variables. */
const NAME_FONT = '600 30px "Bricolage Grotesque Variable"';
const TAG_FONT = '800 112px "Bricolage Grotesque Variable"';

function canvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  const context = element.getContext('2d');
  if (!context) throw new Error('2D canvas unavailable');
  return [element, context];
}

async function fontsReady(spec: string): Promise<void> {
  try {
    await document.fonts.load(spec);
  } catch {
    // Falls back to the system mono face; the texture still draws.
  }
}

/** Fine 600D weave, used as a bump map so the fabric catches light like canvas. */
export function createWeaveTexture(): CanvasTexture {
  const size = TEXTURE.WEAVE_PX;
  const [element, ctx] = canvas(size, size);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < size; i += 4) {
    ctx.fillStyle = i % 8 === 0 ? '#9a9a9a' : '#6a6a6a';
    ctx.fillRect(0, i, size, 2);
    ctx.fillStyle = i % 8 === 0 ? '#707070' : '#909090';
    ctx.fillRect(i, 0, 2, size);
  }
  const texture = new CanvasTexture(element);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(TEXTURE.WEAVE_REPEAT, TEXTURE.WEAVE_REPEAT);
  return texture;
}

function tiling(element: HTMLCanvasElement, across: number, along: number, isColour: boolean): CanvasTexture {
  const texture = new CanvasTexture(element);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(across, along);
  texture.anisotropy = 8;
  if (isColour) texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Threads of slightly different lightness, so the cloth is never one flat colour. The same every time. */
export function createHeatherTexture(): CanvasTexture {
  const size = TEXTURE.HEATHER_PX;
  const [element, ctx] = canvas(size, size);
  ctx.fillStyle = '#ececec';
  ctx.fillRect(0, 0, size, size);
  let seed = 7;
  const next = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 2600; i += 1) {
    const isWarp = next() > 0.5;
    ctx.fillStyle = next() > 0.45 ? `rgb(255 255 255 / ${0.25 + next() * 0.45})` : `rgb(120 120 120 / ${0.06 + next() * 0.14})`;
    const long = 5 + next() * 16;
    ctx.fillRect(Math.floor(next() * size), Math.floor(next() * size), isWarp ? 1 : long, isWarp ? long : 1);
  }
  return tiling(element, TEXTURE.HEATHER_REPEAT, TEXTURE.HEATHER_REPEAT, true);
}

/** One pair of zip teeth on its tape, with a row of stitches down each edge. */
export function createZipTexture(palette: BagPalette): CanvasTexture {
  const [element, ctx] = canvas(128, 64);
  ctx.fillStyle = palette.strap;
  ctx.fillRect(0, 0, 128, 64);
  ctx.fillStyle = 'rgb(0 0 0 / 0.45)';
  ctx.fillRect(42, 0, 44, 64);
  ctx.fillStyle = palette.stitch;
  ctx.fillRect(14, 10, 5, 44);
  ctx.fillRect(109, 10, 5, 44);
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = palette.metal;
  ctx.beginPath();
  ctx.roundRect(44, 4, 29, 24, 5);
  ctx.roundRect(55, 36, 29, 24, 5);
  ctx.fill();
  return tiling(element, 1, TEXTURE.ZIP_REPEAT, true);
}

/** The cross-ribs of nylon webbing, as a bump map. */
export function createWebbingTexture(): CanvasTexture {
  const [element, ctx] = canvas(64, 32);
  const fade = ctx.createLinearGradient(0, 0, 0, 32);
  fade.addColorStop(0, '#3a3a3a');
  fade.addColorStop(0.5, '#d8d8d8');
  fade.addColorStop(1, '#3a3a3a');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 32);
  ctx.fillStyle = 'rgb(0 0 0 / 0.5)';
  ctx.fillRect(6, 0, 3, 32);
  ctx.fillRect(55, 0, 3, 32);
  return tiling(element, 1, TEXTURE.RIB_REPEAT, false);
}

/** Two rows of thread, clear in between. */
export function createStitchTexture(thread: string): CanvasTexture {
  const [element, ctx] = canvas(64, 64);
  ctx.strokeStyle = thread;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (const x of [12, 52]) {
    ctx.beginPath();
    ctx.moveTo(x, 14);
    ctx.lineTo(x, 46);
    ctx.stroke();
  }
  return tiling(element, 1, TEXTURE.STITCH_REPEAT, true);
}

/** The woven label at the top of the Core: the wordmark in haldi, folded in at both ends. */
export async function prepareLabel(): Promise<Painter> {
  const mark = await loadSvg(await svgMarkup(createElement(Wordmark, { size: 160, color: BRAND.HALDI, bg: BRAND.INK })));
  return (target) => {
    const ctx = target.getContext('2d');
    if (!ctx) return;
    const { width, height } = target;
    ctx.fillStyle = BRAND.INK;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgb(255 255 255 / 0.05)';
    for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 2);
    ctx.fillStyle = BRAND.HALDI;
    ctx.fillRect(16, 14, 4, height - 28);
    ctx.fillRect(width - 20, 14, 4, height - 28);
    const markHeight = height * 0.52;
    const markWidth = (markHeight * mark.width) / mark.height;
    ctx.drawImage(mark, (width - markWidth) / 2, (height - markHeight) / 2, markWidth, markHeight);
  };
}

export function createLabelTexture(ratio: number): { texture: CanvasTexture; element: HTMLCanvasElement } {
  const [element] = canvas(TEXTURE.LABEL_PX_W, Math.round(TEXTURE.LABEL_PX_W * ratio));
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { texture, element };
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

type Painter = (target: HTMLCanvasElement) => void;

/** Fine slanted threads over the patch, and a thick sewn edge around it. */
function sewPatch(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, thread: string): void {
  ctx.save();
  roundedRect(ctx, x, y, size, size, 26);
  ctx.clip();
  ctx.lineWidth = 1;
  for (let i = -size; i < size; i += 3) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgb(255 255 255 / 0.13)' : 'rgb(0 0 0 / 0.13)';
    ctx.beginPath();
    ctx.moveTo(x + i, y);
    ctx.lineTo(x + i + size, y + size);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = thread;
  ctx.lineWidth = 8;
  ctx.setLineDash([2.4, 1.2]);
  roundedRect(ctx, x + 4, y + 4, size - 8, size - 8, 22);
  ctx.stroke();
  ctx.restore();
}

/**
 * Front pocket artwork: stitching, the city patch with its Gathri motif, and the embroidered name.
 * Loads fonts and the motif first, then returns a synchronous painter, so a stale request can be dropped.
 */
export async function preparePocket(colour: BagColourId, patch: PatchId, name: string): Promise<Painter> {
  const size = TEXTURE.POCKET_PX;
  const look = patchLook(patch);
  const loadMotif = async (): Promise<HTMLImageElement | null> => {
    if (patch === 'none') return null;
    const markup = await svgMarkup(
      createElement(Gathri, { size: 150, color: look.patchFg, bg: look.patchBg, motif: look.city?.id ?? 'none' }),
    );
    return markup ? loadSvg(markup) : null;
  };

  const [motif] = await Promise.all([loadMotif(), fontsReady(NAME_FONT)]);

  return (target) => {
  const ctx = target.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(TEXTURE.POCKET_SCALE, 0, 0, TEXTURE.POCKET_SCALE, 0, 0);
  ctx.clearRect(0, 0, size, size);

  if (motif) {
    const patchSize = 186;
    const x = (size - patchSize) / 2;
    const y = 132;
    ctx.save();
    ctx.shadowColor = 'rgb(0 0 0 / 0.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = look.patchBg;
    roundedRect(ctx, x, y, patchSize, patchSize, 26);
    ctx.fill();
    ctx.restore();
    const motifH = 150;
    const motifW = (motifH * 120) / 140;
    ctx.drawImage(motif, x + (patchSize - motifW) / 2, y + (patchSize - motifH) / 2, motifW, motifH);
    sewPatch(ctx, x, y, patchSize, look.patchFg);
  }

  if (name) {
    ctx.fillStyle = BAG_COLOURS[colour].isLight ? NAME_ON_LIGHT : NAME_ON_DARK;
    ctx.font = NAME_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.letterSpacing = '4px';
    ctx.fillText(`— ${name} —`, size / 2, size - 72);
  }
  };
}

export function createPocketTexture(): { texture: CanvasTexture; element: HTMLCanvasElement } {
  const side = TEXTURE.POCKET_PX * TEXTURE.POCKET_SCALE;
  const [element] = canvas(side, side);
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { texture, element };
}

/** City tag face: the eyelet and the city code. */
export async function prepareTagFace(code: string, ink: string): Promise<Painter> {
  await fontsReady(TAG_FONT);
  return (target) => {
  const ctx = target.getContext('2d');
  if (!ctx) return;
  const { width, height } = target;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(width / 2, height * 0.2, width * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = TAG_FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, width / 2, height * 0.62);
  };
}

export function createTagTexture(): { texture: CanvasTexture; element: HTMLCanvasElement } {
  const [element] = canvas(TEXTURE.TAG_PX_W, Math.round(TEXTURE.TAG_PX_W * 1.6));
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  return { texture, element };
}

/** A drawing that goes on the Jaali: one of the charms, or the Gathri pressed into the panel. */
export type ArtId = CharmId | 'gathri';

export async function prepareArt(art: ArtId, ink: string, ground: string): Promise<Painter> {
  const size = TEXTURE.ART_PX;
  const drawing = art === 'gathri' ? createElement(Gathri, { size, color: ink, bg: ground }) : createElement(Charm, { id: art, size });
  const image = await loadSvg(await svgMarkup(drawing));
  const width = art === 'gathri' ? (size * 120) / 140 : size;
  return (target) => {
    const ctx = target.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(image, (size - width) / 2, 0, width, size);
  };
}

export function createArtTexture(): { texture: CanvasTexture; element: HTMLCanvasElement } {
  const [element] = canvas(TEXTURE.ART_PX, TEXTURE.ART_PX);
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { texture, element };
}
