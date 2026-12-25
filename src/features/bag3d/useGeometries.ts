import { useEffect, useState } from 'react';
import type { BufferGeometry } from 'three';

/** Builds a set of geometries once and frees them with the component. */
export function useGeometries<T extends Record<string, BufferGeometry>>(create: () => T): T {
  const [parts] = useState(create);
  useEffect(() => () => Object.values(parts).forEach((geometry) => geometry.dispose()), [parts]);
  return parts;
}
