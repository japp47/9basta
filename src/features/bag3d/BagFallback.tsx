import { BagIllustration } from '@/components/brand/BagIllustration';
import { JaaliIllustration } from '@/components/brand/JaaliIllustration';
import type { BagModelSpec } from './model';

/** The flat drawing of the same bag, shown while 3D loads or when it can't run. */
export function BagFallback({ model, size }: { model: BagModelSpec; size: number }) {
  if (model.kind === 'jaali') return <JaaliIllustration size={size} colour={model.colour} charms={model.charms} />;
  return <BagIllustration size={size} colour={model.colour} patch={model.patch} name={model.name} showTag={model.showTag} />;
}
