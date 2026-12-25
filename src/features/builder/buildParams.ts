import { z } from 'zod';
import { ADDON_IDS, BAG_COLOUR_IDS, PATCH_IDS } from '@/constants/catalog';
import { cleanEmbroidery, DEFAULT_BUILD, type BuildConfig } from './schemas';

export const BUILD_PARAM = { COLOUR: 'colour', PATCH: 'patch', NAME: 'name', ADDON: 'addon' } as const;

const Colour = z.enum(BAG_COLOUR_IDS);
const Patch = z.enum(PATCH_IDS);
const Addon = z.enum(ADDON_IDS);

/** Reads a shared build from the URL. Anything invalid falls back to the default for that field. */
export function parseBuildParams(params: URLSearchParams): BuildConfig {
  const colour = Colour.safeParse(params.get(BUILD_PARAM.COLOUR));
  const patch = Patch.safeParse(params.get(BUILD_PARAM.PATCH));
  const hasAddonParam = params.has(BUILD_PARAM.ADDON);
  const addons = params.getAll(BUILD_PARAM.ADDON).flatMap((value) => {
    const parsed = Addon.safeParse(value);
    return parsed.success ? [parsed.data] : [];
  });
  return {
    colour: colour.success ? colour.data : DEFAULT_BUILD.colour,
    patch: patch.success ? patch.data : DEFAULT_BUILD.patch,
    name: cleanEmbroidery(params.get(BUILD_PARAM.NAME) ?? ''),
    addons: hasAddonParam ? [...new Set(addons)] : DEFAULT_BUILD.addons,
  };
}

export function toBuildParams(config: BuildConfig): URLSearchParams {
  const params = new URLSearchParams();
  params.set(BUILD_PARAM.COLOUR, config.colour);
  params.set(BUILD_PARAM.PATCH, config.patch);
  if (config.name) params.set(BUILD_PARAM.NAME, config.name);
  if (config.addons.length === 0) params.set(BUILD_PARAM.ADDON, '');
  config.addons.forEach((id) => params.append(BUILD_PARAM.ADDON, id));
  return params;
}
