import { type Rig, type Joint, type Section, tint, mix, tau } from './rig.ts';
import { surface } from './surface.ts';
import { sides } from './expression.ts';
import { band, snaps } from './limbs.ts';

const cream = 0xfff4d8,
  brass = 0xffb337,
  red = 0xe24234,
  navy = 0x203951;
const soft = { sides: 13, steps: 9, material: surface.knit };
const seam = { up: [0, 1, 0] as [number, number, number], sides: 7, steps: 13, material: surface.linen };
function motif(rig: Rig, p: Joint, c: number, x: number, y: number, z: number) {
  rig.oval(p, [x, y - 0.012, z], [0.034, 0.024, 0.007], c, snaps);
  for (const s of sides) {
    rig.oval(p, [x + s * 0.031, y + 0.011, z - 0.001], [0.009, 0.013, 0.006], c, {
      ...snaps,
      rotate: [0, 0, -s * 0.452],
    });
    rig.oval(p, [x + s * 0.011, y + 0.025, z], [0.009, 0.014, 0.006], c, snaps);
  }
}
function cap(rig: Rig, head: Joint) {
  const a = rig.joint(head, 0, 0.257, 0.049, 'baseball cap');
  a.rotation.set(-0.091, 0.081, 0.099);
  rig.loft(
    a,
    [
      [0, 0.001, 0, 0.309, 0.301],
      [0, 0.049, 0, 0.342, 0.313],
      [0, 0.134, -0.002, 0.289, 0.28],
      [0, 0.193, -0.014, 0.204, 0.212],
      [0, 0.217, 0, 0.082, 0.106],
      [0, 0.224, 0, 0],
    ],
    (_x, _, z, t, v) => tint(z > 0.516 ? cream : red, 0.981 + 0.106 * t + 0.077 * Math.cos(v * 6)),
    { axis: 'y', steps: 15, sides: 42, material: surface.linen },
  );
  band(rig, a, 0.024, 0.343, 0.315, 0.026, red, surface.linen);
  rig.oval(a, [0, 0.228, -0.007], [0.041, 0.022, 0.042], red, soft);
  rig.oval(a, [0, 0.013, 0.272], [0.321, 0.027, 0.221], red, { ...soft, sides: 28, rotate: [0.141, 0, 0] });
  const e: Section[] = [];
  for (let k = 0; k <= 20; k++) {
    const v = (k - 10) * 0.136;
    e.push([0.298 * Math.sin(v), 0.017 - 0.028 * Math.cos(v), 0.272 + 0.209 * Math.cos(v), 0.006]);
  }
  rig.loft(a, e, cream, { ...seam, steps: 28 });
  for (const s of sides) rig.oval(a, [s * 0.297, 0.074, 0.114], [0.012, 0.013, 0.013], brass, snaps);
  const logo = rig.joint(a, 0, 0.115, 0.292, 'cap embroidery');
  logo.rotation.x = -0.46;
  rig.oval(logo, [0, 0, 0], [0.056, 0.054, 0.009], red, soft);
  motif(rig, logo, cream, 0, 0, 0.013);
}
function shades(rig: Rig, head: Joint, flight: boolean) {
  const g = rig.joint(head, 0, flight ? 0.231 : 0.052, flight ? 0.284 : 0.387, 'glasses');
  if (flight) g.rotation.x = -0.57;
  const ink = flight ? 0x794025 : 0x321f2a;
  const warm = flight ? 0xe39c42 : 0xba3433;
  for (const s of sides) {
    const h = rig.joint(g, s * 0.167, 0, -0.013, 'lens');
    h.rotation.y = 0.282 * s;
    const curve: Section[] = [];
    for (let j = 0; j <= 32; j++) {
      const v = (j * tau) / 32,
        x = Math.cos(v),
        y = Math.sin(v);
      curve.push([x * 0.146, y * (flight ? 0.139 : 0.127) + s * 0.021 * x, 0, 0.018]);
    }
    rig.oval(
      h,
      [0, 0, 0.004],
      [0.149, flight ? 0.136 : 0.124, 0.035],
      (x, y) => mix(flight ? 0x30788c : 0x19142f, flight ? 0xa9dfe1 : 0x543b74, 0.552 + 0.35 * y - 0.091 * x),
      { material: surface.eyes, sides: 25, steps: 13 },
    );
    rig.loft(h, curve, ink, { ...seam, up: [0, 0, 1], steps: 39, material: surface.leather });
    if (flight)
      rig.loft(
        h,
        curve.map(([x, y]) => [x * 0.94, y * 0.94, 0.016, 0.009]),
        warm,
        { ...seam, up: [0, 0, 1], steps: 39, material: surface.wet },
      );
    rig.oval(h, [-0.039, 0.061, 0.035], [0.058, 0.01, 0.004], 0xffefda, { ...snaps, rotate: [0, 0, 0.51] });
    rig.oval(h, [-0.099, 0.012, 0.026], [0.014, 0.011, 0.007], 0xefe9dc, snaps);
    rig.oval(h, [s * 0.142, 0.031, 0.015], [0.017, 0.017, 0.007], brass, snaps);
    rig.loft(
      g,
      [
        [s * 0.302, 0.029, -0.05, 0.014],
        [s * 0.369, 0.054, -0.153, 0.014],
        [s * 0.383, 0.039, -0.223, 0.01],
        [s * 0.351, 0.014, -0.294, 0.014],
      ],
      ink,
      seam,
    );
  }
  rig.loft(
    g,
    [
      [-0.049, 0.011, 0, 0.016],
      [0, 0.037, 0.023, 0.018],
      [0.049, 0.011, 0, 0.016],
    ],
    warm,
    seam,
  );
}
function winter(rig: Rig, head: Joint) {
  const u = rig.joint(head, 0, 0.251, 0.012, 'ribbed cap');
  u.rotation.z = -0.22;
  rig.loft(
    u,
    [
      [0, -0.013, 0, 0.316, 0.311],
      [0, 0.089, -0.007, 0.324, 0.316],
      [0.008, 0.19, 0, 0.267, 0.266],
      [0.019, 0.273, 0.009, 0.176, 0.173],
      [0.031, 0.333, 0.002, 0.078, 0.073],
      [0.057, 0.363, 0, 0],
    ],
    (_x, _, _z, t, v) => tint(t > 0.353 && t < 0.489 ? cream : 0x188388, 0.89 + 0.12 * Math.cos(21 * v)),
    { axis: 'y', material: surface.knit, sides: 55, steps: 32 },
  );
  band(rig, u, 0.049, 0.356, 0.332, 0.077, 0x12586a);
  band(rig, u, 0.086, 0.36, 0.34, 0.014, cream);
  for (let i = 0; i < 18; i++) {
    const x = Math.sin(2.396 * i) * 0.057,
      z = Math.cos(2.396 * i) * 0.071;
    rig.oval(u, [0.051 + x, 0.391 + (i % 3) * 0.035, z], [0.078, 0.087, 0.077], i % 2 ? 0xe95428 : 0xff7844, {
      material: surface.plush,
      sides: 7,
      steps: 6,
    });
  }
  rig.oval(u, [0, 0.041, 0.339], [0.058, 0.055, 0.009], 0xc7682d, soft);
  motif(rig, u, cream, 0, 0.041, 0.356);
}
function skipper(rig: Rig, head: Joint) {
  const u = rig.joint(head, 0.033, 0.263, 0.077, 'sailor cap');
  u.rotation.set(-0.179, 0.233, -0.26);
  rig.loft(
    u,
    [
      [0, -0.034, 0, 0.257, 0.238],
      [0, 0.061, 0, 0.293, 0.277],
      [0, 0.147, 0, 0.276, 0.259],
      [0, 0.189, 0, 0.128, 0.139],
      [0, 0.21, 0, 0],
    ],
    (_x, _, z, _t, v) => tint(cream, 0.899 + z * 0.051 - 0.058 * Math.sin(v * 8)),
    { axis: 'y', sides: 34, steps: 15, material: surface.linen },
  );
  band(rig, u, 0.038, 0.286, 0.28, 0.05, navy, surface.linen);
  band(rig, u, 0.082, 0.312, 0.301, 0.014, brass);
  rig.oval(u, [0, 0.011, 0.246], [0.237, 0.023, 0.142], navy, { ...soft, sides: 24, rotate: [0.173, 0, 0] });
  rig.oval(u, [0, 0.092, 0.304], [0.069, 0.072, 0.013], navy, soft);
  rig.oval(u, [0, 0.104, 0.323], [0.008, 0.056, 0.011], brass, snaps);
  rig.oval(u, [0, 0.114, 0.321], [0.04, 0.008, 0.01], brass, snaps);
  rig.loft(
    u,
    [
      [-0.048, 0.084, 0.33, 0.007],
      [-0.031, 0.061, 0.33, 0.011],
      [0, 0.045, 0.33, 0.011],
      [0.031, 0.061, 0.33, 0.011],
      [0.048, 0.084, 0.33, 0.007],
    ],
    brass,
    seam,
  );
}
export function boutique(rig: Rig, head: Joint, id: number) {
  if (id === 4) cap(rig, head);
  if (id === 5 || id === 8) shades(rig, head, id === 8);
  if (id === 6) winter(rig, head);
  if (id === 7) skipper(rig, head);
}
