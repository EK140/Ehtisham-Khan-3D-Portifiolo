import { CatmullRomCurve3, Vector3 } from 'three';

/** World-space centre of each scene. The camera travels through these. */
export const CENTERS: [number, number, number][] = [
  [0, 0, 0],
  [16, 2, -34],
  [-14, -2, -70],
  [10, 1, -108],
  [-12, 0, -146],
  [0, 0, -184],
];
/** Horizontal look-at offset per scene (negative pushes the scene to the right of screen centre). */
const LOOK_X = [-3, -3.2, -2.6, 0, -3, 3.2];
const LOOK_Y = [0, 0, 0, -0.2, 0, 0];

type Curves = { posCurve: CatmullRomCurve3; lookCurve: CatmullRomCurve3 };
const cache: Partial<Record<'landscape' | 'portrait', Curves>> = {};

export function getCurves(portrait: boolean): Curves {
  const key = portrait ? 'portrait' : 'landscape';
  const hit = cache[key];
  if (hit) return hit;
  const cam = CENTERS.map((c) => new Vector3(c[0], c[1] + 0.3, c[2] + (portrait ? 13 : 9)));
  const look = CENTERS.map(
    (c, i) => new Vector3(c[0] + (portrait ? 0 : LOOK_X[i]), c[1] + (portrait ? -1.6 : LOOK_Y[i]), c[2])
  );
  const made = {
    posCurve: new CatmullRomCurve3(cam, false, 'catmullrom', 0.5),
    lookCurve: new CatmullRomCurve3(look, false, 'catmullrom', 0.5),
  };
  cache[key] = made;
  return made;
}
