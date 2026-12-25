import { createElement, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Renders an SVG component off-DOM and serialises it, reusing the react-dom already on the page.
 * Waits for React's commit (the ref callback) because callers run inside effects, where flushSync cannot flush.
 */
export function svgMarkup(element: ReactElement): Promise<string> {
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

export function loadSvg(markup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('SVG image failed to load'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
}
