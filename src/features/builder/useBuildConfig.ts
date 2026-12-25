import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { AddonId, BagColourId, PatchId } from '@/constants/catalog';
import { parseBuildParams, toBuildParams } from './buildParams';
import { cleanEmbroidery, type BuildConfig } from './schemas';

export interface BuildConfigApi {
  config: BuildConfig;
  setColour: (colour: BagColourId) => void;
  setPatch: (patch: PatchId) => void;
  setName: (name: string) => void;
  toggleAddon: (addon: AddonId) => void;
  replace: (config: BuildConfig) => void;
}

/**
 * The build starts from the URL (so a shared link opens that exact bag) and is written back to it,
 * so a refresh keeps it and the address bar is always a shareable link to this build.
 */
export function useBuildConfig(): BuildConfigApi {
  const [params, setParams] = useSearchParams();
  const [config, setConfig] = useState<BuildConfig>(() => parseBuildParams(params));

  useEffect(() => {
    setParams(toBuildParams(config), { replace: true, preventScrollReset: true });
  }, [config, setParams]);

  const update = useCallback((next: Partial<BuildConfig>) => setConfig((current) => ({ ...current, ...next })), []);

  return {
    config,
    setColour: useCallback((colour: BagColourId) => update({ colour }), [update]),
    setPatch: useCallback((patch: PatchId) => update({ patch }), [update]),
    setName: useCallback((name: string) => update({ name: cleanEmbroidery(name) }), [update]),
    toggleAddon: useCallback(
      (addon: AddonId) =>
        setConfig((current) => ({
          ...current,
          addons: current.addons.includes(addon) ? current.addons.filter((id) => id !== addon) : [...current.addons, addon],
        })),
      [],
    ),
    replace: useCallback((next: BuildConfig) => setConfig(next), []),
  };
}
