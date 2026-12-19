import { T, group, part, shadow } from '../sculpt.ts';
import { recipes } from './bakery.ts';
import { tint } from '../world/joinery.ts';
import { seeded } from '../town.ts';
// Use the same shaped biscuit on the pastry board, in the hand and in a
// rescue's bowl. Front side of the cutter is toward the player (+z).
function press(which: number) {
  const s = new T.Shape();
  if (which === 0) {
    s.moveTo(-0.174, 0.092);
    s.lineTo(0.174, 0.092);
    s.bezierCurveTo(0.19, 0.254, 0.414, 0.183, 0.334, 0.036);
    s.quadraticCurveTo(0.297, 0, 0.334, -0.036);
    s.bezierCurveTo(0.414, -0.183, 0.19, -0.254, 0.174, -0.092);
    s.lineTo(-0.174, -0.092);
    s.bezierCurveTo(-0.19, -0.254, -0.414, -0.183, -0.334, -0.036);
    s.quadraticCurveTo(-0.297, 0, -0.334, 0.036);
    s.bezierCurveTo(-0.414, 0.183, -0.19, 0.254, -0.174, 0.092);
  } else if (which === 1) {
    s.moveTo(0, -0.291);
    s.bezierCurveTo(-0.098, -0.212, -0.296, -0.059, -0.296, 0.096);
    s.bezierCurveTo(-0.296, 0.292, -0.087, 0.317, 0, 0.161);
    s.bezierCurveTo(0.087, 0.317, 0.296, 0.292, 0.296, 0.096);
    s.bezierCurveTo(0.296, -0.059, 0.098, -0.212, 0, -0.291);
  } else {
    s.moveTo(0, -0.231);
    s.bezierCurveTo(-0.12, -0.221, -0.254, -0.336, -0.297, -0.149);
    s.quadraticCurveTo(-0.316, -0.077, -0.246, -0.038);
    s.bezierCurveTo(-0.378, 0.107, -0.293, 0.217, -0.159, 0.139);
    s.bezierCurveTo(-0.19, 0.277, -0.051, 0.367, 0, 0.253);
    s.bezierCurveTo(0.051, 0.367, 0.19, 0.277, 0.159, 0.139);
    s.bezierCurveTo(0.293, 0.217, 0.378, 0.107, 0.246, -0.038);
    s.quadraticCurveTo(0.316, -0.077, 0.297, -0.149);
    s.bezierCurveTo(0.254, -0.336, 0.12, -0.221, 0, -0.231);
  }
  s.closePath();
  const geo = new T.ExtrudeGeometry(s, {
    depth: 0.054,
    bevelEnabled: true,
    bevelSize: 0.014,
    bevelThickness: 0.016,
    bevelSegments: 3,
    curveSegments: 9,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}
const molds = new Map<number, T.BufferGeometry>();
export function biscuit(shape: number, recipe: number, detail = true) {
  const m = group(),
    b = recipes[recipe] ?? recipes[0]!;
  if (!molds.has(shape)) molds.set(shape, press(shape));
  const shell = molds.get(shape)!;
  const crust: T.Mesh = part(m, 'soft', tint(b.dough, 0.744), 0, 0.017, 0, 1, 0.91, 1);
  crust.geometry = shell;
  const top: T.Mesh = part(m, 'soft', b.dough, 0, 0.051, 0, 0.947, 0.756, 0.947);
  top.geometry = shell;
  const glaze = recipe === 4 ? 0xf8d486 : b.glaze;
  if (shape === 0) {
    for (let i = -1; i <= 1; i++) part(m, 'cylinder', 0x94512a, i * 0.119, 0.106, 0, 0.028, 0.006, 0.028);
    for (const side of [-1, 1])
      for (const v of [-1, 1]) part(m, 'ball', glaze, side * 0.258, 0.111, v * 0.077, 0.102, 0.017, 0.103);
  } else if (shape === 1) {
    const filling: T.Mesh = part(m, 'soft', glaze, 0, 0.101, 0, 0.734, 0.276, 0.739);
    filling.geometry = shell;
    for (let i = 0; i < 5; i++)
      part(
        m,
        'ball',
        0xffefb5,
        -0.177 + 0.086 * i,
        0.123,
        0.052 + 0.021 * Math.sin(i * 2.9),
        0.041,
        0.017,
        0.033,
      );
  } else {
    part(m, 'ball', glaze, 0, 0.109, 0.114, 0.343, 0.035, 0.157);
    part(m, 'ball', glaze, 0, 0.107, 0.071, 0.202, 0.036, 0.159);
    for (let i = 0; i < 4; i++) {
      const x = i - 1.5;
      part(
        m,
        'ball',
        recipe === 3 ? [0xf5a435, 0xf55544, 0x6bb891, 0xed9342][i]! : glaze,
        x * 0.137,
        0.116,
        -0.179 + 0.051 * x * x,
        0.103,
        0.038,
        0.128,
        0,
        -x * 0.273,
      );
    }
  }
  if (detail) {
    const r = seeded(71 + shape * 915);
    for (let i = 0; i < 20; i++) {
      const x = (r() - 0.5) * (shape === 0 ? 0.493 : 0.371);
      const z = (r() - 0.5) * (shape === 0 ? 0.139 : 0.213) - 0.016;
      const c = i % 4 ? 0xcd8541 : 0xffe6a3;
      part(m, 'bud', c, x, 0.105, z, 0.012 + r() * 0.02, 0.008, 0.014, 0, i * 1.694);
    }
    shadow(m, 0, 0, 0.961, 0.817, 0.002);
  }
  return m;
}
