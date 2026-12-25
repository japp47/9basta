import { z } from 'zod';
import { CHARM_IDS, CHARM_SET_SIZE, DEFAULT_JAALI_COLOUR, JAALI_COLOUR_IDS, type CharmId, type JaaliColourId } from '@/constants/jaali';
import { JAALI_20L_SLUG, productPath } from '@/constants/routes';

const PARAM = { COLOUR: 'colour', CHARM: 'charm' } as const;
const Colour = z.enum(JAALI_COLOUR_IDS).catch(DEFAULT_JAALI_COLOUR);
const CharmParam = z.enum(CHARM_IDS);

export interface JaaliSetup {
  colour: JaaliColourId;
  charms: readonly CharmId[];
}

export function toJaaliParams({ colour, charms }: JaaliSetup): URLSearchParams {
  return new URLSearchParams([[PARAM.COLOUR, colour], ...charms.map((id) => [PARAM.CHARM, id])]);
}

/** A link that opens the Jaali page with this bag already set up. */
export function jaaliHref(setup: JaaliSetup): string {
  return `${productPath(JAALI_20L_SLUG)}?${toJaaliParams(setup).toString()}`;
}

/** Reads a shared link. Unknown colours fall back to black, and unknown or repeated charms are dropped. */
export function parseJaaliParams(params: URLSearchParams): JaaliSetup {
  const charms = params.getAll(PARAM.CHARM).flatMap((value) => {
    const parsed = CharmParam.safeParse(value);
    return parsed.success ? [parsed.data] : [];
  });
  return { colour: Colour.parse(params.get(PARAM.COLOUR)), charms: [...new Set(charms)].slice(0, CHARM_SET_SIZE) };
}
