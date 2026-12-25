import { BAG_COLOURS, patchLook, type BagColourId, type PatchId } from '@/constants/catalog';

export function describeBag(colour: BagColourId, patch: PatchId, name: string): string {
  const parts = [`Core 22L backpack in ${BAG_COLOURS[colour].label}`];
  if (patch !== 'none') parts.push(`with the ${patchLook(patch).label} patch`);
  if (name) parts.push(`and ${name} embroidered on the pocket`);
  return parts.join(' ');
}
