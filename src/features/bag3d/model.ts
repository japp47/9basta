import { BAG_COLOURS, patchLook, type BagColourId, type PatchId } from '@/constants/catalog';
import { CHARM_LABEL, JAALI_COLOURS, JAALI_NAME, type CharmId, type JaaliColourId } from '@/constants/jaali';

/** Which bag to draw, and how it is set up. */
export type BagModelSpec =
  | { kind: 'core'; colour: BagColourId; patch: PatchId; name: string; showTag: boolean }
  | { kind: 'jaali'; colour: JaaliColourId; charms: readonly CharmId[] };

/** One sentence for people who can't see the bag. */
export function describeBag(model: BagModelSpec): string {
  if (model.kind === 'jaali') {
    const charms = model.charms.length > 0 ? `, with these charms pressed in: ${model.charms.map((id) => CHARM_LABEL[id]).join(', ')}` : '';
    return `${JAALI_NAME} backpack in ${JAALI_COLOURS[model.colour].label}, with small ears and a grid of slots on the front${charms}`;
  }
  const parts = [`Core 22L backpack in ${BAG_COLOURS[model.colour].label}`];
  if (model.patch !== 'none') parts.push(`with the ${patchLook(model.patch).label} patch`);
  if (model.name) parts.push(`and ${model.name} embroidered on the pocket`);
  return parts.join(' ');
}
