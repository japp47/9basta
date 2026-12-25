import { CatmullRomCurve3, Vector3 } from 'three';

export function curveThrough(points: ReadonlyArray<readonly [number, number, number]>): CatmullRomCurve3 {
  return new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)));
}
