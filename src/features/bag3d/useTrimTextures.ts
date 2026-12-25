import { useEffect, useState } from 'react';
import type { BagPalette } from '@/constants/catalog';
import { createStitchTexture, createWebbingTexture, createWeaveTexture, createHeatherTexture, createZipTexture } from './textures';

/** The small repeating textures that make cloth look like cloth: zip teeth, webbing, stitches, weave and heather. */
export function useTrimTextures(palette: BagPalette) {
  const [cloth] = useState(() => ({ weave: createWeaveTexture(), heather: createHeatherTexture(), webbing: createWebbingTexture() }));
  const [sewn, setSewn] = useState(() => ({ palette, zip: createZipTexture(palette), stitch: createStitchTexture(palette.stitch) }));
  if (sewn.palette !== palette) setSewn({ palette, zip: createZipTexture(palette), stitch: createStitchTexture(palette.stitch) });

  useEffect(() => () => Object.values(cloth).forEach((texture) => texture.dispose()), [cloth]);
  useEffect(
    () => () => {
      sewn.zip.dispose();
      sewn.stitch.dispose();
    },
    [sewn],
  );
  return { ...cloth, zip: sewn.zip, stitch: sewn.stitch };
}
