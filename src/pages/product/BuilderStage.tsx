import { useState } from 'react';
import { BAG_COLOURS, patchLook } from '@/constants/catalog';
import type { ViewId } from '@/features/bag3d/constants';
import type { BuildConfig } from '@/features/builder/schemas';
import { ProductStage } from './ProductStage';

const FACTS = [
  { id: 'laptop', big: '16"', small: 'Laptop sleeve' },
  { id: 'volume', big: '22L', small: '46 × 30 × 16 cm' },
  { id: 'shell', big: '600D', small: 'Water-resistant' },
] as const;

export function BuilderStage({ config }: { config: BuildConfig }) {
  const [view, setView] = useState<ViewId>('front');
  return (
    <ProductStage
      model={{ kind: 'core', colour: config.colour, patch: config.patch, name: config.name, showTag: true }}
      view={view}
      onViewChange={setView}
      ground={BAG_COLOURS[config.colour].stage}
      watermark={patchLook(config.patch).city?.code ?? '9B'}
      tag="Live preview"
      facts={FACTS}
    />
  );
}
