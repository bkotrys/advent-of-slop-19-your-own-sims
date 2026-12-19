import { part, group, bar, shadow, type Group } from './sculpt.ts';
import { seeded, fixtures, places, pt, shirt, decor, type Decor } from './town.ts';
const cream = 0xfff1cb,
  ochre = 0xffb33e,
  wood = 0xb5683d,
  bark = 0x6d412e,
  pine = 0x346450,
  blue = 0x70c9d8,
  white = 0xfff9ec,
  brick = 0xd65343;
const sides = [-1, 1],
  half = Math.PI / 2;
function kit(g: Group) {
  const block = (
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    rx = 0,
  ) => part(g, 'soft', c, x, y, z, w, h, d, rx, 0, r);
  const box = (c: number, x: number, y: number, z: number, w: number, h: number, d: number, r = 0) =>
    part(g, 'box', c, x, y, z, w, h, d, 0, 0, r);
  const ball = (c: number, x: number, y: number, z: number, w: number, h = w, d = w, r = 0) =>
    part(g, 'ball', c, x, y, z, w, h, d, 0, 0, r);
  const disc = (c: number, x: number, y: number, z: number, w: number, h: number, d = w) =>
    part(g, 'cylinder', c, x, y, z, w, h, d);
  return { block, box, ball, disc };
}
function pot(g: Group, x: number, y: number, z: number, s: number, flowers = false) {
  const h = group(g, x, y, z);
  h.scale.setScalar(s);
  part(h, 'cup', flowers ? 0xffc653 : 0xe37b55, 0, 0.33, 0, 0.74, 0.66, 0.74);
  const { disc, ball } = kit(h);
  disc(cream, 0, 0.625, 0, 0.81, 0.115);
  disc(bark, 0, 0.69, 0, 0.68, 0.045);
  for (let i = 0; i < 8; i++) {
    const k = i * Math.PI * 0.755,
      x = Math.cos(k),
      z = Math.sin(k),
      t = 1 + (i % 3) * 0.233;
    const tip = flowers ? t + 0.12 : t + 0.18;
    bar(h, pine, 0, 0.66, 0, x * 0.315, tip, z * 0.315, 0.043);
    part(
      h,
      'ball',
      [0x68a63e, 0x297967, 0x41934c][i % 3]!,
      x * 0.31,
      t,
      z * 0.31,
      0.34,
      flowers ? 0.55 : 0.966,
      0.164,
      0.1,
      k,
      -0.67,
    );
    if (flowers) ball([0xff8460, white, 0xf5c341][i % 3]!, x * 0.32, tip, z * 0.32, 0.225);
  }
}
function paw(g: Group, x: number, y: number, z: number, s: number, color: number) {
  const { ball } = kit(g);
  ball(color, x, y, z, s * 0.57, s * 0.42, 0.068);
  for (let i = 0; i < 4; i++)
    ball(
      color,
      x + (i - 1.5) * s * 0.226,
      y + s * (i === 0 || i === 3 ? 0.237 : 0.421),
      z,
      s * 0.187,
      s * 0.234,
      0.072,
      (1.5 - i) * 0.32,
    );
}
function windowPane(g: Group, x: number, y: number, z: number, trim = cream) {
  const { box, block } = kit(g);
  box(trim, x, y, z, 2.4, 1.93, 0.16);
  box(0x87d5df, x, y, z + 0.098, 2.14, 1.71, 0.07);
  box(0xc0ebe7, x, y + 0.409, z + 0.13, 2.14, 0.794, 0.03);
  for (const sign of sides) box(trim, x + 0.461 * sign, y, z + 0.15, 0.077, 1.7, 0.06);
  box(trim, x, y, z + 0.15, 2.17, 0.085, 0.054);
  block(wood, x, y - 1, z + 0.114, 2.65, 0.175, 0.44);
}
function house(g: Group, i: number) {
  const { box, block, ball } = kit(g);
  const palette = (
    {
      3: [0xffefd7, 0x439c9b, 0xec6559],
      5: [0xffce81, 0xa55552, 0xff7847],
      6: [0xffe6b2, 0x41786b, 0x6cb65c],
      7: [0xf8c497, 0x806070, 0xb95a65],
    } as Record<number, number[]>
  )[i]!;
  const base = palette[0]!,
    roof = palette[1]!,
    accent = palette[2]!;
  shadow(g, 0, 0, 16, 11);
  block(base, 0, 2.15, 0, 10, 4.3, 7.2);
  for (const y of [0.24, 0.76, 4.1]) box(wood, 0, y, 0, 10.22, 0.19, 7.31);
  for (const sign of sides) {
    box(cream, 4.86 * sign, 2, 0, 0.24, 4.17, 7.27);
    windowPane(g, sign * 3.14, 2.15, 3.54);
    const end = group(g, sign * 5, 2, 0, sign * half);
    windowPane(end, 0, 0.28, -1.7);
    windowPane(end, 0, 0.28, 1.7);
    for (let k = 0; k < 8; k++) {
      const z = 0.51 * k + 0.31;
      part(g, 'box', k % 2 ? roof : roof, 0, 6.21 - z * 0.478, sign * z, 10.94, 0.274, 0.689, sign * 0.453);
      part(g, 'cylinder', roof, 0, 6.32 - z * 0.478, sign * (z + 0.272), 0.14, 10.98, 0.14, 0, 0, half);
    }
    for (const s of sides) part(g, 'box', cream, 5.48 * s, 5.26, sign * 2.08, 0.14, 0.39, 4.68, sign * 0.453);
    for (let j = 0; j < 7; j++) {
      const c = j % 2 ? white : accent,
        x = sign * 3.15 + (j - 3) * 0.427;
      block(c, x, 3.245, 4, 0.425, 0.16, 1.295, 0, 0.24);
      ball(c, x, 2.998, 4.565, 0.438, 0.433, 0.161);
    }
    pot(g, sign * 1.61, 0, 4, 0.88, true);
    box(roof, sign * 2.95, 5.07, 0, 0.2, 1.78, 1.1);
  }
  block(roof, 0, 1.632, 3.641, 2.15, 3.34, 0.169);
  block(0x664a38, 0, 1.505, 3.721, 1.812, 3, 0.12);
  box(blue, 0, 2.12, 3.806, 1.382, 1.3, 0.12);
  ball(ochre, 0.578, 1.303, 3.86, 0.139);
  block(cream, 0, 4.36, 4.69, 2.491, 1.834, 0.236);
  if (i === 3) {
    block(0xef554f, 0, 4.36, 4.832, 1.33, 0.415, 0.139);
    block(0xef554f, 0, 4.36, 4.832, 0.413, 1.321, 0.14);
  } else if (i === 7) {
    block(accent, -0.11, 4.363, 4.841, 1.225, 0.827, 0.14);
    part(g, 'ring', accent, 0.54, 4.38, 4.844, 0.733, 0.664, 0.996);
    block(wood, 0, 3.87, 4.84, 1.55, 0.13, 0.125);
  } else paw(g, 0, 4.14, 4.833, 1.82, accent);
  box(wood, -3.65, 5.8, -1.45, 0.95, 2.75, 0.87);
  box(cream, -3.65, 7.25, -1.45, 1.19, 0.242, 1.074);
}
export function furniture(type: string, g: Group, accent?: number, place = 4) {
  const { box, block, disc, ball } = kit(g);
  const c = accent || 0x47a997;
  switch (type) {
    case 'back': {
      box(0xffe1ad, 0, 1.744, 0, 14, 3.49, 0.245);
      for (const y of [0.155, 1, 3.45]) box(wood, 0, y, 0, 14.18, 0.19, 0.365);
      for (let i = -13; i <= 13; i++) box(0xe4b77a, i * 0.5, 0.53, 0.136, 0.469, 0.868, 0.078);
      for (const x of [-2.3, 2.84]) {
        windowPane(g, x, 2.18, 0.134);
        pot(g, x + 0.77, 1.223, 0.341, 0.31, true);
      }
      block(wood, 0.23, 2.32, 0.224, 1.26, 1.3, 0.147);
      block(cream, 0.23, 2.32, 0.311, 1.06, 1.1, 0.053);
      paw(g, 0.23, 2.19, 0.369, 1.12, 0xe68849);
      break;
    }
    case 'side':
      box(0xffdfad, 0, 0.41, 0, 0.28, 0.817, 9.81);
      block(wood, 0, 0.867, 0, 0.406, 0.139, 9.86);
      for (const z of [-4.6, 4.6]) block(wood, 0, 0.562, z, 0.4, 1.124, 0.4);
      break;
    case 'shelf': {
      box(wood, 0, 1.227, -0.3, 2.26, 2.44, 0.14);
      for (const y of [0.153, 0.841, 1.6, 2.4]) box(0xe6a765, 0, y, 0, 2.23, 0.131, 0.832);
      for (const x of sides) box(0xba7049, x, 1.18, 0, 0.131, 2.36, 0.826);
      for (let i = 0; i < 8; i++) {
        const y = i % 2 ? 0.409 : 0.49;
        box([brick, pine, ochre, 0x57abb6][i % 4]!, -0.75 + i * 0.214, 1.67 + y / 2, 0.016, 0.205, y, 0.52);
      }
      block(0xdeb27d, 0, 0.484, 0.033, 1.743, 0.421, 0.714);
      block(bark, 0, 0.527, 0.4, 0.452, 0.086, 0.04);
      pot(g, -0.368, 0.913, 0, 0.375);
      ball(brick, 0.48, 1.12, 0.071, 0.38);
      pot(g, 0.54, 2.46, 0, 0.596, true);
      break;
    }
    case 'desk':
    case 'table':
    case 'cafeTable': {
      const desk = type === 'desk',
        cafe = type === 'cafeTable',
        w = desk ? 2.666 : 1.482,
        h = desk ? 0.974 : cafe ? 1.06 : 0.553;
      if (desk) block(wood, 0, h, 0, w, 0.151, 0.958);
      else disc(cafe ? cream : 0xe8a369, 0, h, 0, w, 0.144, w * 0.83);
      for (const x of sides)
        for (const z of sides)
          bar(g, bark, x * w * 0.321, 0.06, z * 0.317, x * w * 0.279, h, z * 0.235, 0.109);
      if (cafe) {
        for (const x of sides) {
          const f = group(g, x * 1.12, 0, 0, -x * half);
          f.scale.setScalar(0.68);
          furniture('chair', f, brick);
        }
        bar(g, bark, 0, 0, 0, 0, 2.89, 0, 0.078);
        part(g, 'cone', brick, 0, 3.13, 0, 3.83, 0.98, 3.83);
        ball(ochre, 0, 3.66, 0, 0.2);
      }
      if (desk) {
        block(0x2b4a49, 0, 1.477, -0.087, 1.083, 0.698, 0.112);
        box(0x83cecf, 0, 1.478, -0.026, 0.939, 0.543, 0.055);
        block(cream, 0, 1.094, 0.171, 1.08, 0.063, 0.382);
        block(bark, 0, 1.18, -0.087, 0.154, 0.308, 0.095);
        pot(g, -0.944, 1.06, 0.02, 0.391, true);
      } else if (!cafe) {
        block(0x4e938e, -0.087, h + 0.142, 0.079, 0.709, 0.09, 0.495, 0.04);
        pot(g, 0.265, h + 0.083, -0.16, 0.33);
      }
      disc(0xfaf1d6, desk ? 0.864 : -0.377, h + 0.178, 0.038, 0.227, 0.232);
      disc(bark, desk ? 0.864 : -0.377, h + 0.3, 0.038, 0.189, 0.022);
      break;
    }
    case 'kitchen': {
      block(0x519785, -0.48, 0.63, 0, 4.452, 1.256, 1);
      block(cream, -0.48, 1.256, 0, 4.531, 0.155, 1.16);
      for (let j = 0; j < 4; j++) {
        const x = -2.111 + j * 1.053;
        block(0x78bba5, x, 0.636, 0.526, 1.003, 1.051, 0.095);
        ball(ochre, x + 0.313, 0.939, 0.617, 0.1);
      }
      block(white, 2.126, 1.36, 0, 1.223, 2.73, 1.106);
      box(0x81b3aa, 2.129, 1.834, 0.561, 1.21, 0.06, 0.054);
      block(pine, 1.746, 1.33, 0.613, 0.077, 0.624, 0.091);
      box(brick, 2.112, 2.14, 0.561, 0.263, 0.335, 0.072, 0.15);
      block(0x86b9c9, -1.33, 1.35, 0, 1.25, 0.056, 0.724);
      bar(g, pine, -1.33, 1.34, -0.339, -1.33, 1.8, -0.339, 0.106);
      bar(g, pine, -1.33, 1.8, -0.339, -1.33, 1.8, 0.04, 0.106);
      disc(wood, 0.607, 1.387, 0, 0.966, 0.106);
      for (let i = 0; i < 5; i++)
        ball(i % 2 ? brick : ochre, 0.61 + 0.269 * Math.sin(5 * i), 1.565, 0.241 * Math.cos(5 * i), 0.32);
      break;
    }
    case 'sofa':
    case 'chair': {
      const w = type === 'sofa' ? 3.521 : 1.286;
      for (const sign of sides)
        for (const z of sides) disc(bark, sign * (w / 2 - 0.224), 0.218, z * 0.44, 0.153, 0.379);
      block(c, 0, 0.481, 0, w, 0.47, 1.357);
      block(c, 0, 0.896, -0.468, w, 0.971, 0.384, 0, -0.153);
      for (const s of sides) block(c, (w / 2 - 0.13) * s, 0.775, 0.046, 0.319, 0.747, 1.274);
      const n = type === 'sofa' ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const x = ((k - (n - 1) / 2) * (w - 0.438)) / n;
        block(c, x, 0.731, 0.14, (w - 0.461) / n, 0.293, 1.012);
      }
      const q = n === 1 ? [1] : sides;
      for (const sign of q)
        block(
          sign === -1 ? cream : ochre,
          sign * (w * 0.5 - 0.667),
          1,
          -0.078,
          0.684,
          0.656,
          0.283,
          sign * 0.217,
          -0.284,
        );
      break;
    }
    case 'rug': {
      const w = accent ? 2.46 : 4,
        d = accent ? 1.61 : 4.7;
      block(accent || 0xdf7349, 0, 0.056, 0, w, 0.035, d);
      for (const sign of sides) {
        for (const j of [0.19, 0.33]) box(cream, sign * (w * 0.5 - j), 0.079, 0, 0.066, 0.01, d - 0.165);
        for (let j = 0; j < 18; j++)
          box(cream, (j / 18 - 0.471) * w, 0.055, sign * (d / 2 + 0.065), 0.095, 0.03, 0.184);
      }
      break;
    }
    case 'tub':
      block(white, 0, 0.486, 0, 2.62, 0.825, 1.31);
      block(blue, 0, 0.907, 0, 2.318, 0.078, 1.064);
      for (let i = 0; i < 8; i++)
        ball(0xd7fffd, 0.813 * Math.sin(i * 3), 0.979, 0.341 * Math.cos(i), 0.215 + 0.038 * (i % 3));
      ball(ochre, 0.46, 1.064, 0, 0.42, 0.303, 0.314);
      ball(ochre, 0.57, 1.233, 0, 0.243);
      ball(brick, 0.684, 1.243, 0.043, 0.115);
      break;
    case 'lamp':
      disc(bark, 0, 0.1, 0, 0.632, 0.144);
      disc(wood, 0, 1, 0, 0.083, 2);
      part(g, 'fir', 0xffda7a, 0, 2, 0, 1, 0.732, 1);
      ball(cream, 0, 1.843, 0, 0.47);
      break;
    case 'cushion':
      block(accent || 0x5683a6, 0, 0.127, 0, 2.11, 0.255, 1.521);
      block(cream, 0, 0.267, 0, 1.898, 0.108, 1.371);
      for (const s of sides) block(accent || 0x5683a6, s * 0.948, 0.34, 0, 0.291, 0.441, 1.535);
      block(accent || 0x5683a6, 0, 0.342, -0.666, 2.03, 0.473, 0.256);
      block(ochre, 0.48, 0.447, -0.228, 0.656, 0.208, 0.411, 0.27);
      break;
    case 'bowl':
      for (const s of sides) {
        const x = s * 0.48;
        part(g, 'cup', s > 0 ? brick : 0x328dc1, x, 0.176, 0, 0.806, 0.27, 0.806, Math.PI);
        disc(s > 0 ? bark : blue, x, 0.317, 0, 0.52, 0.034);
        if (s > 0)
          for (let k = 0; k < 9; k++)
            ball(wood, x + Math.sin(k * 7) * 0.177, 0.365, Math.cos(k * 7) * 0.177, 0.12);
      }
      break;
    case 'plant':
    case 'flower':
      pot(g, 0, 0, 0, type === 'plant' ? 1.26 : 0.85, type === 'flower');
      break;
    case 'ball':
      ball(c, 0, 0.268, 0, 0.54);
      part(g, 'ring', white, 0, 0.268, 0, 0.557, 0.557, 0.69, 1.16);
      break;
    case 'kennel':
    case 'kennelyard':
      block(0xecac61, 0, 0.767, 0, 2, 1.534, 1.628);
      for (const s of sides) box(accent || brick, 0.61 * s, 1.715, 0, 1.571, 0.187, 1.979, -s * 0.516);
      block(bark, 0, 0.546, 0.826, 0.918, 1.073, 0.086);
      ball(bark, 0, 0.965, 0.826, 0.918, 0.781, 0.084);
      paw(g, 0, 1.52, 0.829, 0.466, cream);
      break;
    case 'building':
      house(g, place);
      break;
    case 'mail':
      block(wood, 0, 0.741, 0, 0.161, 1.482, 0.178);
      block(brick, 0, 1.469, 0, 0.645, 0.677, 0.759);
      box(bark, 0, 1.584, 0.388, 0.409, 0.081, 0.05);
      box(cream, 0.349, 1.806, 0.052, 0.09, 0.249, 0.306);
      break;
    case 'garden':
      block(wood, 0, 0.197, 0, 3.277, 0.372, 1.663);
      block(bark, 0, 0.385, 0, 3.104, 0.106, 1.512);
      for (let i = 0; i < 6; i++) pot(g, ((i % 3) - 1) * 0.924, 0.265, i < 3 ? -0.329 : 0.329, 0.485, true);
      break;
    case 'bench':
      for (const s of sides) block(pine, s * 1.14, 0.46, 0, 0.159, 0.896, 0.759);
      for (let j = 0; j < 4; j++) block(wood, 0, 0.877, -0.337 + j * 0.223, 3.124, 0.124, 0.197);
      for (const s of sides) block(pine, s * 1.14, 1.08, -0.348, 0.159, 1.174, 0.135);
      for (let j = 0; j < 2; j++) block(wood, 0, 1.279 + j * 0.286, -0.307, 3.14, 0.232, 0.146);
      break;
    case 'fence':
      for (const y of [0.29, 0.669]) box(wood, 0, y, 0, 8.231, 0.162, 0.148);
      for (let i = 0; i < 15; i++) block(cream, 0.559 * (i - 7), 0.541, 0.102, 0.434, 1.087, 0.155);
      break;
    case 'lantern':
      disc(pine, 0, 0.183, 0, 0.527, 0.36);
      disc(pine, 0, 1.384, 0, 0.123, 2.77);
      block(0xffda73, 0, 2.88, 0, 0.453, 0.561, 0.443);
      part(g, 'cone', pine, 0, 3.344, 0, 0.869, 0.44, 0.869);
      for (const s of sides) block(pine, 0, 2.882 + s * 0.303, 0, 0.594, 0.095, 0.592);
      break;
    case 'tree':
    case 'pine': {
      const seed = seeded(Math.abs(Math.floor(g.position.x * 78 + g.position.z * 47)) + 3);
      g.scale.setScalar(0.78 + seed() * 0.46);
      const fir = type === 'pine';
      disc(bark, 0, 1.24, 0, 0.514, 2.5);
      if (fir)
        for (let k = 0; k < 3; k++) {
          const w = 3.325 - k * 0.687;
          part(g, 'fir', [0x236f58, 0x378951, 0x659f40][k]!, 0, 2 + k * 1.171, 0, w, 2.85, w);
        }
      else {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 3,
            scale = i < 6 ? 1 : 0;
          const x = Math.sin(a) * scale,
            z = Math.cos(a) * scale;
          bar(g, bark, 0, 1, 0, x, 2.53, z, 0.184);
          part(
            g,
            'bud',
            [0x579f45, 0x77b941, 0x91c64b, 0x479449][i % 4]!,
            x,
            2.699 + seed() + Number(i > 5) * 1.148,
            z,
            2.53,
            2.634,
            2.689,
          );
        }
        for (let k = 0; k < 7; k++)
          ball(0xff9a43, Math.cos(k * 7) * 1.953, 3 + Math.cos(k), Math.sin(k * 7) * 1.953, 0.21);
      }
      shadow(g, 0, 0, 6, 5);
      break;
    }
    case 'pond':
      block(0x9cdbd4, 0, 0.062, 0, 16, 0.129, 9.3);
      block(0x3eb7ca, 0, 0.126, 0, 15.524, 0.13, 8.87);
      for (let i = 0; i < 43; i++) {
        const x = 6.9 * Math.sin(52 * i),
          z = 3.975 * Math.cos(i * 13.481);
        if (i % 4 === 0) {
          disc(0x41996e, x, 0.205, z, 0.64, 0.04);
          ball(i % 2 ? white : 0xf580a3, x, 0.316, z, 0.245);
        } else box(0x87e6eb, x, 0.198, z, 0.874, 0.012, 0.055);
      }
      break;
    case 'dock':
      for (let i = 0; i < 11; i++) block(wood, 0, 0.232, 1.372 - 0.367 * i, 2, 0.146, 0.351);
      for (const s of sides) disc(bark, s * 0.987, 0.458, -2.328, 0.196, 0.916);
      break;
    case 'pierSign':
      disc(wood, 0, 0.708, 0, 0.13, 1.42);
      block(0x3d9879, 0, 1.481, 0, 1.571, 0.808, 0.142);
      paw(g, 0, 1.373, 0.1, 0.79, cream);
      break;
    case 'fountain':
      disc(0xf3ddad, 0, 0.32, 0, 4, 0.64);
      disc(blue, 0, 0.658, 0, 3.63, 0.081);
      disc(cream, 0, 1.168, 0, 0.933, 1.35);
      disc(cream, 0, 1.772, 0, 2.061, 0.185);
      ball(ochre, 0, 2.164, 0, 0.741);
      for (let k = 0; k < 9; k++) {
        const a = k * 0.691;
        bar(g, blue, Math.cos(a), 1.826, Math.sin(a), 1.17 * Math.cos(a), 0.7, 1.17 * Math.sin(a), 0.084);
      }
      break;
    case 'tunnel':
      for (let i = -4; i <= 4; i++)
        part(g, 'ring', i % 2 ? 0x277bbc : ochre, i * 0.316, 0.812, 0, 1.81, 1.812, 2.86, 0, half);
      break;
    case 'hurdle':
      for (const s of sides) {
        disc(0x2777bd, 0, 0.513, 1.3 * s, 0.146, 1.018);
        disc(cream, 0, 0.12, 1.3 * s, 0.54, 0.225);
        ball(brick, 0, 1.029, 1.3 * s, 0.233);
      }
      for (let k = 0; k < 9; k++)
        box(k % 2 === 0 ? brick : cream, 0, 0.621, (k - 4) * 0.288, 0.131, 0.137, 0.29);
      break;
    case 'finish':
      for (const s of sides) {
        disc(wood, 0, 1.773, 1.795 * s, 0.19, 3.554);
        ball(ochre, 0, 3.564, 1.795 * s, 0.303);
      }
      for (let j = 0; j < 27; j++)
        box(
          j % 2 ? cream : pine,
          0,
          2.58 + 0.237 * Math.floor(j / 9),
          ((j % 9) - 4) * 0.395,
          0.183,
          0.24,
          0.397,
        );
      break;
    case 'stand':
      for (const s of sides) box(wood, 1.212 * s, 1.26, 0, 0.194, 2.52, 0.23);
      block(wood, 0, 0.622, 0, 2.779, 1.221, 1.449);
      for (let k = 0; k < 7; k++) {
        block(k % 2 ? white : brick, (k - 3) * 0.463, 2.557, 0, 0.451, 0.235, 2);
        ball(k % 2 ? ochre : 0x60b553, (k - 3) * 0.368, 1.423, 0, 0.387);
      }
      break;
    case 'tent':
      for (const s of sides) box(ochre, s * 0.943, 1.173, 0, 3.164, 0.137, 3.015, -s * 0.894);
      part(g, 'cone', bark, 0, 0.832, 0.396, 2.5, 2.116, 2.721);
      break;
    case 'log':
      bar(g, bark, -1.92, 0.454, 0, 1.92, 0.454, 0, 0.899);
      for (const s of sides) bar(g, wood, s * 1.919, 0.454, 0, s * 1.95, 0.454, 0, 0.701);
      break;
  }
}
export function lot(i: number) {
  const root = group(),
    q = places[i]!.p,
    r = seeded(2841 + i);
  const { box, ball } = kit(root);
  for (const f of fixtures.filter((f) => f.place === i)) {
    const h = group(root, f.x, 0.016, f.z, f.angle);
    h.userData.fixture = f;
    furniture(f.type, h, undefined, i);
    if (f.w && f.type !== 'pond') shadow(h, 0, 0, f.w * 1.648, f.d * 1.63, 0.058);
  }
  for (let j = 0; j < 155; j++) {
    const x = q.x + 22 * (r() - 0.5),
      z = q.z + 22 * (r() - 0.5);
    if (Math.abs(x - q.x) < 1.9 || Math.abs(z - q.z) < 1.9 || (i === 4 && Math.abs(x) < 7.8 && z < 5))
      continue;
    if (
      fixtures.some(
        (f) => f.place === i && Math.abs(x - f.x) < f.w / 2 + 0.24 && Math.abs(z - f.z) < f.d / 2 + 0.24,
      )
    )
      continue;
    if (j % 8 === 0) {
      for (let k = -1; k <= 1; k++)
        part(root, 'bud', k ? 0x5ca846 : 0x8bc34a, x + 0.347 * k, 0.337, z, 0.798, k ? 0.694 : 1.04, 0.82);
      shadow(root, x, z, 2.46, 1.354);
    } else {
      const c = j % 3 === 0 ? 0xffba24 : j % 3 === 1 ? white : 0xfb826f;
      for (const s of sides) box(0x5ea146, x + s * 0.046, 0.137, z, 0.075, 0.298, 0.052, s * 0.481);
      if (j % 3) ball(c, x, 0.241, z, 0.178, 0.117, 0.158);
    }
  }
  if (i === 4) {
    for (const s of sides)
      for (let k = 0; k < 7; k++) {
        const x = s * (1.131 + k * 0.853),
          z = 4.686;
        if (k < 1) continue;
        part(root, 'bud', k % 2 ? 0x529e52 : 0x72b743, x, 0.341, z, 0.996, 0.926, 0.826);
        for (let j = 0; j < 3; j++)
          ball(j === 0 ? ochre : white, x + 0.261 * Math.sin(j * 4), 0.692, z + 0.22 * Math.cos(j * 4), 0.19);
      }
    for (const s of sides)
      for (let q = 0; q < 7; q++) box(0xe4c094, s * (4.08 + 0.815 * q), 0.026, -8.6, 0.674, 0.056, 0.473);
  }
  return root;
}
export function interior(floor: number, pieces: Decor[]) {
  const g = group(),
    { box } = kit(g);
  const palette = [
    [0xedb973, 0xf1c480, 0xf4c990],
    [0xb07858, 0xbf865f, 0xb67e58],
    [0xeedbc0, 0xf9e4c5, 0xf2deb9],
    [0x9bc7bf, 0x90bfb8, 0xa0cec9],
  ][floor]!;
  box(wood, 0, 0.011, -0.79, 14.18, 0.065, 10.01);
  for (let i = 0; i < 19; i++) {
    const z = -5.451 + i * 0.517;
    let x = -6.93;
    for (let k = 0; x < 6.92; k++) {
      const w = Math.min(6.93 - x, k === 0 ? 1.174 + (i % 4) : 3.74);
      box(palette[(i + k * 2) % 3]!, x + w / 2, 0.046, z, w - 0.019, 0.023, 0.504);
      x += w;
    }
  }
  for (const p of pieces) {
    const f = group(g, p.x, 0.066, p.z, p.rot * half);
    furniture(decor[p.kind]!.type, f, shirt[p.tint]);
    shadow(f, 0, 0, 1.908, 1.844);
  }
  return g;
}
export function ground() {
  const g = group(),
    { box } = kit(g);
  box(0xa6cf6b, 0, -0.196, 0, 130, 0.392, 130);
  const r = seeded(6438);
  for (const a of [-39, -13, 13, 39]) {
    box(0xeccc92, a, 0.011, 0, 3.882, 0.021, 83);
    box(0xeccc92, 0, 0.013, a, 83, 0.024, 3.882);
    for (const side of sides) {
      box(0xffe6ac, a + side * 1.911, 0.022, 0, 0.135, 0.021, 82);
      box(0xffe6ac, 0, 0.021, a + side * 1.911, 82, 0.021, 0.135);
    }
  }
  for (const { p } of places) {
    const z = p.z;
    box(0xeccc92, p.x, 0.006, z + 5.721, 2.744, 0.019, 11.24);
    for (let k = 0; k < 8; k++)
      part(
        g,
        'soft',
        0xfadca4,
        p.x + Math.sin(k * 3.661) * 0.13,
        0.027,
        z + 1.236 * k + 0.882,
        1.8,
        0.044,
        0.758,
        0,
        (r() - 0.5) * 0.371,
      );
  }
  for (let i = 0; i < 2100; i++) {
    const x = 78 * r() - 39,
      z = 78 * r() - 39;
    const grass =
      Math.abs(x + 13) % 26 > 2 &&
      Math.abs(x + 13) % 26 < 24 &&
      Math.abs(z + 13) % 26 > 2 &&
      Math.abs(z + 13) % 26 < 24;
    if (grass)
      part(
        g,
        'cylinder',
        i % 2 ? 0x96c962 : 0xb5d675,
        x,
        0.004,
        z,
        r() * 1.655 + 0.17,
        0.01,
        r() * 0.915 + 0.171,
      );
  }
  for (let i = 0; i < 116; i++) {
    const x = (r() - 0.5) * 98,
      z = (r() > 0.5 ? 1 : -1) * (42 + r() * 9);
    const p = i % 2 ? pt(x, z) : pt(z, x);
    part(g, 'bud', i % 2 ? 0x68ad66 : 0x548e5f, p.x, 0.72, p.z, 7, 3 + r() * 7, 8);
  }
  return g;
}
