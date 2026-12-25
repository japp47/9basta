import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { FileLoader, SRGBColorSpace, TextureLoader, type BufferGeometry, type Texture } from 'three';
import handUrl from './assets/hand.bin?url';
import darkUrl from './assets/skin-dark.webp';
import lightUrl from './assets/skin-light.webp';
import normalUrl from './assets/skin-normal.webp';
import { blendHands, parseHands } from './handGeometry';

const ANISOTROPY = 8;

function useHandFile(url: string): ArrayBuffer {
  const file = useLoader(FileLoader, url, (loader) => loader.setResponseType('arraybuffer'));
  if (!(file instanceof ArrayBuffer)) throw new Error('Hand model did not load as binary');
  return file;
}

/** The detailed hand, able to open and relax. Suspends while it loads. */
export function useHand(): BufferGeometry {
  const file = useHandFile(handUrl);
  return useMemo(() => {
    const [open, relaxed] = parseHands(file);
    if (!open || !relaxed) throw new Error('Hand model is missing a pose');
    return blendHands(open, relaxed);
  }, [file]);
}

export interface SkinMaps {
  light: Texture;
  dark: Texture;
  normal: Texture;
}

/** The same skin in a light and a dark tone. The hand is a mix of the two. */
export function useSkinMaps(): SkinMaps {
  const maps = useLoader(TextureLoader, [lightUrl, darkUrl, normalUrl]);
  return useMemo(() => {
    const [light, dark, normal] = maps;
    if (!light || !dark || !normal) throw new Error('Skin pictures did not load');
    [light, dark].forEach((map) => {
      map.colorSpace = SRGBColorSpace;
    });
    maps.forEach((map) => {
      map.anisotropy = ANISOTROPY;
    });
    return { light, dark, normal };
  }, [maps]);
}
