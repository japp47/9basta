import { useEffect, useState, type RefObject } from 'react';
import { useHasBeenNear } from '@/hooks/useInView';
import { logger } from '@/lib/logger';
import tall from './six-tall.mp4';
import wide from './six-wide.mp4';

const FORMAT = 'video/mp4; codecs="avc1.640020"';
const NEAR = '150%';

/**
 * The film for after the bell, once it is all here. It is fetched whole and played from memory: it starts without a pause, and
 * iPhones will not stream video from a server that cannot send it in pieces, which ours cannot. Null means show the photo instead.
 */
export function useFilm(area: RefObject<HTMLElement | null>, isWanted: boolean, tallScreen: string): string | null {
  const isNear = useHasBeenNear(area, NEAR);
  const [url, setUrl] = useState<string | null>(null);
  const isNeeded = isNear && isWanted;

  useEffect(() => {
    if (!isNeeded || !document.createElement('video').canPlayType(FORMAT)) return;
    const stop = new AbortController();
    let made = '';
    const load = async () => {
      const response = await fetch(window.matchMedia(tallScreen).matches ? tall : wide, { signal: stop.signal });
      if (!response.ok) throw new Error(`The film answered ${response.status}`);
      const film = await response.blob();
      if (stop.signal.aborted) return;
      made = URL.createObjectURL(film);
      setUrl(made);
    };
    load().catch((error: unknown) => {
      if (!stop.signal.aborted) logger.warn('No film, so the photo stays', error);
    });
    return () => {
      stop.abort();
      if (made) URL.revokeObjectURL(made);
      setUrl(null);
    };
  }, [isNeeded, tallScreen]);

  return url;
}
