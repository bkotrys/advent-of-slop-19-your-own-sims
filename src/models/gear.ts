import { boutique } from './styles.ts';
import type { DogPlan } from './breeds.ts';
import { type Rig, type Joint, type Section, mix, tint, tau } from './rig.ts';
import { surface } from './surface.ts';
import { sides } from './expression.ts';

const metal = { material: surface.wet, sides: 10, steps: 8 };
const thread = { material: surface.linen, sides: 7, steps: 6 };
const brass = 0xe59226;
const enamel = 0xffdb53;

function tag(rig: Rig, band: Joint, z: number, angle: number, scale: number) {
  const ring = rig.joint(band, 0, -0.039, z, 'medal');
  ring.rotation.x = -angle;
  ring.scale.setScalar(scale);
  rig.oval(ring, [0, -0.017, 0.014], [0.03, 0.044, 0.024], brass, metal);
  rig.oval(ring, [0, -0.073, 0.022], [0.084, 0.089, 0.025], brass, { ...metal, sides: 17, steps: 11 });
  rig.oval(ring, [0, -0.069, 0.026], [0.073, 0.076, 0.026], enamel, { ...metal, sides: 16, steps: 10 });
  rig.oval(ring, [0, -0.085, 0.051], [0.034, 0.024, 0.004], 0xad5120, thread);
  for (const s of sides) {
    rig.oval(ring, [s * 0.033, -0.061, 0.05], [0.012, 0.013, 0.004], 0xad5120, {
      ...thread,
      rotate: [0, 0, -s * 0.44],
    });
    rig.oval(ring, [s * 0.013, -0.043, 0.05], [0.011, 0.016, 0.004], 0xad5120, thread);
  }
  return ring;
}

function scarf(rig: Rig, band: Joint, radius: number, ink: number) {
  const r = radius + 0.016,
    k = radius * 0.958 + 0.022;
  const h = radius * 0.77;
  const path: Section[] = [
    [-0.021, -h, 0.079 + k, 0],
    [-0.016, -0.927 * h, k + 0.08, 0.042, 0.024],
    [-0.009, -h * 0.54, k + 0.041, r * 0.524, 0.038],
    [0.016, -0.064, k * 0.911, r * 0.773, 0.072],
    [0.006, 0.009, k * 0.814, r * 0.776, 0.093],
    [-0.015, 0.057, k * 0.76, r * 0.603, 0.047],
    [0, 0.071, k * 0.718, 0],
  ];
  rig.loft(
    band,
    path,
    (x, _, z, t) => tint(ink, 0.745 + 0.18 * z + 0.08 * t + 0.16 * Math.cos(4 * x - 1.6 * t)),
    { sides: 23, steps: 14, material: surface.linen, axis: 'y' },
  );
  for (let j = 0; j < 2; j++) {
    const y = 0.022 - 0.068 * j;
    rig.loft(
      band,
      [
        [0, y - 0.056, 0, r * 0.91, k * 0.803],
        [0, y - 0.05, 0, r * 0.999, k * 0.982],
        [0, y - 0.011, 0.004, r * 1.019, k * 1.023],
        [0, y + 0.024, 0.007, r * 0.991, k * 1.014],
        [0, y + 0.063, 0, r * 0.93, k * 0.944],
        [0, y + 0.058, 0, r * 0.803, k * 0.789],
      ],
      (x, _, z, t) =>
        tint(ink, 0.791 + 0.159 * Math.cos(t * 9.41) + 0.073 * z + 0.091 * Math.sin(5 * x - 3 * t)),
      { axis: 'y', sides: 27, steps: 10, closed: false, material: surface.linen },
    );
  }
  const knot = rig.joint(band, -r * 0.864, -0.016, k * 0.649, 'scarf knot');
  knot.rotation.y = -0.611;
  for (const s of sides) {
    rig.loft(
      knot,
      [
        [-0.248, s * 0.185, -0.049, 0],
        [-0.21, s * 0.136, -0.019, 0.044, 0.022],
        [-0.17, s * 0.079, 0.01, 0.071, 0.036],
        [-0.109, s * 0.062, 0.031, 0.067, 0.041],
        [-0.046, s * 0.026, 0.014, 0.042, 0.026],
        [-0.007, 0.002, 0.013, 0],
      ],
      (x, _, z, t) => tint(ink, 0.877 + 0.081 * x + 0.049 * z + 0.107 * Math.cos(12 * t + x * 2.7)),
      { material: surface.linen, steps: 12, sides: 14, up: [0, 1, 0] },
    );
  }
  rig.oval(knot, [0, 0, 0.026], [0.093, 0.083, 0.086], tint(ink, 1.14), {
    shape: 0.784,
    rotate: [0, 0.11, 0.44],
    material: surface.velvet,
  });
  return knot;
}

export function collar(rig: Rig, d: DogPlan, neck: Joint) {
  const radius = Math.max(d.chest * 1.003, d.neck * (d.furry ? 1.325 : 1.221)) + 0.009;
  const color = d.tag;
  const angle = Math.atan2(d.reach - 0.018, d.rise - 0.043) * 0.85;
  const band = rig.joint(neck, 0, (d.rise - 0.043) * 0.369, (d.reach - 0.018) * 0.449, 'collar');
  band.rotation.x = angle;
  if (d.wrap) return scarf(rig, band, radius, d.tag);
  const k = radius * 0.958;
  const height = d.corgi || d.dach ? 0.049 : 0.058;
  const curve: Section[] = [
    [0, -height * 0.88, 0, radius * 0.803, k * 0.796],
    [0, -height, 0, radius * 0.997, k * 0.999],
    [0, -height * 0.721, 0, radius * 1.018, k * 1.015],
    [0, 0, 0, radius * 0.996, k * 1.003],
    [0, height * 0.693, 0, radius * 0.947, k * 0.969],
    [0, height, 0, radius * 0.925, k * 0.933],
    [0, height * 0.968, 0, radius * 0.691, k * 0.776],
  ];
  rig.loft(band, curve, (_x, _, z, t) => tint(color, 0.713 + 0.339 * t + 0.069 * z), {
    axis: 'y',
    sides: 28,
    steps: 12,
    material: surface.leather,
    closed: false,
  });
  if (rig.detail > 0.92) {
    for (let i = 0; i < 32; i++) {
      const u = (i * tau) / 32;
      rig.oval(
        band,
        [Math.sin(u) * radius * 1.024, -height * 0.633, k * 1.02 * Math.cos(u)],
        [0.016, 0.005, 0.006],
        mix(color, 0xffefbd, 0.644),
        { ...thread, rotate: [0, u, 0] },
      );
    }
  }
  rig.oval(band, [-radius * 1.008, -0.006, 0.002], [0.019, height * 0.932, 0.065], brass, {
    ...metal,
    shape: 0.423,
  });
  rig.oval(band, [-radius * 1.012, -0.006, 0.002], [0.017, height * 0.731, 0.043], tint(color, 0.81), {
    ...thread,
    shape: 0.442,
  });
  return tag(rig, band, k * 1.046, angle, d.short ? 0.866 : 1);
}

function bow(rig: Rig, head: Joint) {
  const knot = rig.joint(head, -0.185, 0.259, 0.175, 'velvet bow');
  knot.rotation.set(-0.263, -0.489, 0.445);
  for (const s of sides) {
    rig.loft(
      knot,
      [
        [s * 0.026, 0, -0.004, 0],
        [s * 0.071, 0.003, 0, 0.053, 0.041],
        [s * 0.14, 0.009, 0.006, 0.091, 0.059],
        [s * 0.177, 0.007, 0.003, 0.107, 0.052],
        [s * 0.21, 0.001, 0.005, 0.102, 0.051],
        [s * 0.218, -0.004, 0.012, 0.055, 0.046],
        [s * 0.226, 0, 0.001, 0],
      ],
      (x, _, z, t) => tint(0xee1633, 0.724 + 0.318 * t + 0.249 * Math.cos(8 * x) + z * 0.059),
      { up: [0, 1, 0], steps: 12, sides: 14, material: surface.velvet },
    );
    rig.loft(
      knot,
      [
        [s * 0.007, -0.005, -0.05, 0],
        [s * 0.046, -0.074, -0.021, 0.067, 0.024],
        [s * 0.093, -0.126, -0.028, 0.051, 0.021],
        [s * 0.146, -0.147, -0.041, 0.061, 0.014],
        [s * 0.181, -0.179, -0.051, 0],
      ],
      0xc10c2a,
      { material: surface.velvet, sides: 10, steps: 8 },
    );
  }
  rig.oval(knot, [0, 0, 0.02], [0.059, 0.063, 0.071], 0xf21e44, { shape: 0.711, material: surface.velvet });
  rig.oval(knot, [0, 0.006, 0.088], [0.023, 0.022, 0.012], enamel, metal);
}

function wreath(rig: Rig, head: Joint) {
  const band = rig.joint(head, 0, 0.289, -0.012, 'wreath');
  band.rotation.x = 0.114;
  const handle: Section[] = Array.from({ length: 25 }, (_, i) => [
    Math.sin((i * tau) / 24) * 0.291,
    0.009 * Math.cos((4 * i * tau) / 24),
    Math.cos((i * tau) / 24) * 0.246,
    0.026,
  ]);
  rig.loft(band, handle, 0x367035, { closed: false, steps: 38, sides: 7, up: [0, 1, 0] });
  for (let i = 0; i < 13; i++) {
    const u = (i * tau) / 13;
    const x = Math.sin(u) * 0.303,
      y = 0.017 + 0.014 * Math.sin(i * 4.3),
      z = Math.cos(u) * 0.257;
    const color = [0xfff9d1, 0xff8024, 0xff739b, 0xfffcf4, 0xa683d4][i % 5]!;
    rig.oval(band, [x, y, z], [0.091, 0.033, 0.026], i % 2 ? 0x65a238 : 0x84b533, {
      ...thread,
      rotate: [0, u, 0.81],
    });
    const size = i % 2 ? 0.82 : 1;
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5 + i * 2.7;
      const side = 0.047 * Math.cos(a) * size;
      const out = 0.028 + 0.024 * Math.sin(a);
      rig.oval(
        band,
        [
          x + out * Math.sin(u) + side * Math.cos(u),
          y + size * 0.041 * Math.sin(a),
          z + out * Math.cos(u) - side * Math.sin(u),
        ],
        [0.035 * size, 0.037 * size, 0.023],
        color,
        { ...thread, rotate: [-0.453, u, a] },
      );
    }
    rig.oval(
      band,
      [x + 0.048 * Math.sin(u), y + 0.008, z + 0.048 * Math.cos(u)],
      [0.033, 0.032, 0.026],
      i % 5 === 1 ? 0xaa3e1c : 0xffbb27,
      thread,
    );
  }
}

function crown(rig: Rig, head: Joint) {
  const frame = rig.joint(head, 0.004, 0.314, -0.018, 'festival crown');
  frame.rotation.z = -0.109;
  rig.loft(
    frame,
    [
      [0, -0.04, 0, 0.181],
      [0, -0.032, 0, 0.205],
      [0, -0.003, 0, 0.216],
      [0, 0.02, 0, 0.217],
      [0, 0.061, 0, 0.214],
      [0, 0.099, 0, 0.223],
      [0, 0.089, 0, 0.179],
    ],
    (_x, _, z, t) => mix(brass, enamel, 0.42 + 0.348 * Math.cos(t * 14) + 0.13 * z),
    { sides: 29, steps: 13, axis: 'y', material: surface.wet, closed: false },
  );
  for (let j = 0; j < 7; j++) {
    const u = (j * tau) / 7;
    const h = j ? 0.193 : 0.233;
    const point = rig.joint(frame, 0.2 * Math.sin(u), 0.062, 0.2 * Math.cos(u), 'point');
    point.rotation.y = u;
    rig.loft(
      point,
      [
        [0, -0.022, 0, 0],
        [0, 0.009, 0, 0.112, 0.025],
        [0, 0.041, 0.002, 0.081, 0.027],
        [0, h * 0.59, 0.026, 0.037, 0.021],
        [0, h, 0.046, 0.017, 0.021],
        [0, h + 0.016, 0.052, 0],
      ],
      (_, y, z) => tint(0xffbf22, 0.829 + 0.191 * y + 0.093 * z),
      { axis: 'y', sides: 12, steps: 9, material: surface.wet },
    );
    rig.oval(point, [0, h, 0.048], [0.033, 0.033, 0.033], enamel, metal);
    rig.oval(point, [0, -0.002, 0.027], [0.038, 0.052, 0.026], 0xaa4d21, { ...metal, shape: 0.833 });
    rig.oval(point, [0, 0.002, 0.036], [0.03, 0.041, 0.025], j % 2 ? 0x20ddca : 0xf01c4a, {
      ...metal,
      shape: 0.882,
    });
  }
}
function toque(rig: Rig, head: Joint) {
  const base = rig.joint(head, -0.042, 0.305, 0.046, 'baker');
  base.rotation.z = 0.146;
  const linen = 0xfffaeb;
  const red = 0xdf4334;
  rig.loft(
    base,
    [
      [0, -0.071, 0, 0.138],
      [0, -0.042, 0, 0.201],
      [0, -0.008, 0, 0.214],
      [0, 0.087, 0, 0.219],
      [0, 0.177, 0, 0.241],
      [0, 0.22, 0, 0.228],
    ],
    (x, y, z, t) => tint(linen, 0.919 + 0.07 * Math.cos(t * 23) + 0.011 * (x + y + z)),
    { axis: 'y', sides: 44, steps: 14, material: surface.linen },
  );
  rig.loft(
    base,
    [
      [0, -0.036, 0, 0.204],
      [0, -0.023, 0, 0.221],
      [0, 0.023, 0, 0.224],
      [0, 0.032, 0, 0.215],
    ],
    red,
    { axis: 'y', sides: 29, steps: 8, material: surface.linen },
  );
  rig.oval(base, [0, 0.28, -0.022], [0.281, 0.199, 0.269], linen, { ...thread, sides: 21, steps: 13 });
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    rig.oval(
      base,
      [0.184 * Math.cos(a), 0.253 + 0.017 * Math.sin(3 * a), 0.173 * Math.sin(a)],
      [0.152, 0.152, 0.151],
      i % 3 ? linen : 0xfff3db,
      { ...thread, sides: 15, steps: 11 },
    );
  }
  rig.oval(base, [0, 0, 0.228], [0.042, 0.042, 0.013], brass, metal);
  rig.oval(base, [0, 0, 0.239], [0.026, 0.026, 0.008], enamel, metal);
  for (const s of sides) rig.oval(base, [s * 0.065, 0.001, 0.207], [0.021, 0.021, 0.022], enamel, metal);
}
export function accessory(rig: Rig, head: Joint, style: number) {
  if (style === 9) {
    toque(rig, head);
    return;
  }
  if (style === 1) bow(rig, head);
  if (style === 2) wreath(rig, head);
  if (style === 3) crown(rig, head);
  if (style > 3) boutique(rig, head, style);
}
