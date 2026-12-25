import { createElement, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { Charm } from '@/components/brand/Charm';
import { Gathri } from '@/components/brand/Gathri';
import { BAG_COLOURS, patchLook, type BagColourId, type PatchId } from '@/constants/catalog';
import type { CharmId } from '@/constants/jaali';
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

/**
 * Renders an SVG component off-DOM and serialises it, reusing the react-dom already on the page.
 * Waits for React's commit (the ref callback) because callers run inside effects, where flushSync cannot flush.
 */
function svgMarkup(element: ReactElement): Promise<string> {
  return new Promise((resolve) => {
    const root = createRoot(document.createElement('div'));
    const capture = (node: HTMLDivElement | null): void => {
      if (!node) return;
      const svg = node.firstElementChild;
      resolve(svg ? new XMLSerializer().serializeToString(svg) : '');
      setTimeout(() => root.unmount());
    };
    root.render(createElement('div', { ref: capture }, element));
  });
}

function loadSvg(markup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Motif image failed to load'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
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

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

type Painter = (target: HTMLCanvasElement) => void;

/**
 * Front pocket artwork: stitching, the city patch with its Gathri motif, and the embroidered name.
 * Loads fonts and the motif first, then returns a synchronous painter, so a stale request can be dropped.
 */
export async function preparePocket(colour: BagColourId, patch: PatchId, name: string): Promise<Painter> {
  const size = TEXTURE.POCKET_PX;
  const palette = BAG_COLOURS[colour].palette;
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
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = palette.stitch;
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 9]);
  roundedRect(ctx, 22, 22, size - 44, size - 44, 40);
  ctx.stroke();
  ctx.restore();

  if (motif) {
    const patchSize = 180;
    const x = (size - patchSize) / 2;
    const y = 120;
    ctx.fillStyle = look.patchBg;
    roundedRect(ctx, x, y, patchSize, patchSize, 26);
    ctx.fill();
    const motifH = 150;
    const motifW = (motifH * 120) / 140;
    ctx.drawImage(motif, x + (patchSize - motifW) / 2, y + (patchSize - motifH) / 2, motifW, motifH);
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
  const [element] = canvas(TEXTURE.POCKET_PX, TEXTURE.POCKET_PX);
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
