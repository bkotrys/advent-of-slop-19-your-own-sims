import { group, part, bar, shadow, type Group } from '../sculpt.ts';
import { type Character } from '../cast.ts';
import { clamp } from '../atlas.ts';
import { type Echo, peaks, shelf, hillside } from './echo.ts';
import { type Viewpoint } from './course.ts';
import { sides, dark, ivory, brass } from '../world/facade.ts';

const { PI, sin, cos } = Math;
const coat = [0xc4d8df, 0xe37225, 0x69728b];
const collar = [0x239cca, 0xdf427e, 0x3aa980];
const snow = 0xfffaff;
export function wolfCamera(m: Echo, aspect: number): Viewpoint {
  const mobile = aspect < 0.814;
  return {
    x: hillside,
    z: -60.62,
    eye: innerHeight < 551 ? 1.847 : 1.393,
    elevation: mobile ? 0.623 : 0.311,
    yaw: 0,
    h: Math.max(innerHeight < 549 ? 8.839 : 6.877, 8.739 / aspect) - 0.312 * m.glide,
    steady: true,
  };
}
function singer(n: number) {
  const p = peaks[n]!,
    h = shelf[n]!;
  const g = group(undefined, p.x, 0, p.z),
    color = coat[n]!,
    scarf = collar[n]!;
  part(g, 'cylinder', 0x7192ab, 0, h * 0.41, 0, 2.053, h, 1.822);
  part(g, 'cylinder', 0xbcdbed, 0, h - 0.097, 0, 2.124, 0.142, 1.823);
  part(g, 'cylinder', snow, 0, h - 0.031, 0, 2.168, 0.101, 1.847);
  for (let i = 0; i < 12; i++) {
    const k = (i * PI) / 6;
    part(
      g,
      'bud',
      i % 3 ? snow : 0xd9e4f2,
      sin(k),
      h - 0.05,
      0.817 * cos(k),
      0.291,
      i % 2 ? 0.166 : 0.264,
      0.312,
    );
  }
  const fox = group(g, 0, h + 0.031, 0, PI * -0.18 + (1 - n) * 0.363);
  const body = group(fox, 0, 0.511, -0.101);
  shadow(fox, 0.021, 0.017, 1.651, 1.518);
  part(body, 'ball', color, 0, 0.027, -0.179, 0.801, 0.834, 1.073, 0.31);
  part(body, 'ball', color, 0, 0.24, 0.221, 0.725, 0.948, 0.715, -0.354);
  part(body, 'ball', snow, 0, 0.129, 0.406, 0.543, 0.728, 0.399, -0.236);
  part(body, 'cylinder', scarf, 0, 0.501, 0.319, 0.814, 0.146, 0.788, 0.173);
  part(body, 'ball', brass, 0, 0.424, 0.706, 0.117, 0.164, 0.122);
  const skull = group(body, 0, 0.839, 0.32);
  part(skull, 'ball', color, 0, 0.035, 0.021, 1.031, 0.856, 0.868);
  for (const s of sides) {
    part(skull, 'cone', dark, s * 0.334, 0.512, -0.108, 0.479, 0.637, 0.334, 0.021, 0, -s * 0.309);
    part(skull, 'cone', color, s * 0.316, 0.441, -0.038, 0.534, 0.601, 0.341, 0, 0, -s * 0.309);
    part(skull, 'cone', 0xf48f68, s * 0.321, 0.433, 0.049, 0.297, 0.363, 0.224, -0.132, 0, -s * 0.31);
    part(skull, 'ball', snow, s * 0.253, -0.104, 0.121, 0.537, 0.36, 0.499, 0, 0, s * 0.227);
    part(skull, 'cone', snow, s * 0.496, -0.065, 0.025, 0.289, 0.24, 0.282, 0.213, 0, -1.928 * s);
    part(skull, 'ball', color, s * 0.193, 0.183, 0.291, 0.271, 0.257, 0.16);
    part(skull, 'ball', 0xffe6a3, s * 0.204, 0.206, 0.366, 0.139, 0.058, 0.061, 0.17, 0, 0.261 * s);
    part(skull, 'ball', 0xea9883, s * 0.342, -0.083, 0.327, 0.134, 0.072, 0.077, 0.235);
    part(body, 'ball', color, s * 0.334, -0.201, -0.24, 0.434, 0.572, 0.742, 0.299);
    bar(body, 0x51404a, s * 0.172, 0.134, 0.327, s * 0.192, -0.406, 0.411, 0.193);
    part(body, 'ball', snow, s * 0.192, -0.417, 0.443, 0.243, 0.192, 0.346);
    part(body, 'ball', dark, s * 0.379, -0.423, -0.096, 0.227, 0.195, 0.339);
  }
  part(skull, 'ball', snow, 0, -0.116, 0.39, 0.395, 0.254, 0.547);
  part(skull, 'ball', 0x182535, 0, -0.091, 0.623, 0.181, 0.125, 0.129);
  const jaw = group(skull, 0, -0.178, 0.269);
  part(jaw, 'ball', snow, 0, -0.023, 0.166, 0.343, 0.142, 0.374);
  part(jaw, 'ball', 0x502330, 0, 0.026, 0.186, 0.339, 0.082, 0.364);
  part(jaw, 'ball', 0xf98a87, 0, 0.019, 0.288, 0.177, 0.084, 0.173);
  const eyes = sides.map((s) => {
    const v = group(skull, s * 0.201, 0.061, 0.394);
    part(v, 'ball', dark, 0, 0, 0, 0.128, 0.154, 0.119);
    part(v, 'ball', ivory, -0.021, 0.031, 0.044, 0.042, 0.044, 0.036);
    return v;
  });
  const tail = group(fox, 0.177, 0.273, -0.661);
  for (let i = 0; i < 10; i++) {
    const u = i / 9,
      k = -0.414 + 2.434 * u,
      w = 0.237 + 0.217 * sin(PI * u);
    part(
      tail,
      'ball',
      i < 7 ? color : snow,
      0.787 * sin(k) + 0.318,
      0.116 * sin(u * 5.2) + 0.152 * u,
      0.747 - 0.958 * cos(k),
      w,
      w,
      w,
    );
  }
  const echo = group(g);
  for (let i = 0; i < 3; i++)
    part(echo, 'ring', i === 1 ? ivory : scarf, 0, 0, 0, 1.714, 1.726, 0.639, PI / 2);
  return {
    g,
    pose(m: Echo, t: number) {
      const live = m.step === 'listen' && m.call === n ? clamp(m.tone * 3.1, 0, 1) : 0;
      const chorus = m.step === 'chorus' ? 1 : 0,
        sing = Math.max(live, chorus * 0.679);
      const q = m.step === 'reply' && m.call === n && m.tone > 0.146;
      const assist = m.show && m.pattern[m.index] === n;
      const jump = chorus * 0.139 * Math.abs(sin(m.age * 5.239));
      fox.position.y = h + 0.031 + jump;
      body.scale.y = 1 + 0.022 * sin(3.616 * t + n * 3) + 0.062 * live;
      skull.rotation.set(
        -0.586 * sing + 0.056 * sin(2 * t + n),
        0.266 * sin(t * 1.472 + n * 1.7),
        0.112 * cos(t * 1.761 + n),
      );
      const blink = sin(t * 1.965 + n) > 0.992;
      for (const eye of eyes) eye.scale.y = blink ? 0.12 : 1 - sing * 0.929;
      jaw.rotation.x = 0.066 + 0.622 * sing + 0.064 * cos(t * 6.53);
      tail.rotation.y = 0.238 * sin(4 * t + n) + 0.143 * sing;
      echo.visible = !!(live || chorus || assist || q);
      for (const [j, ring] of echo.children.entries()) {
        const u = (t * 1.338 + j / 3) % 1;
        ring.position.y = h + 0.063 + 0.582 * u;
        ring.scale.setScalar(0.717 + u * 0.536);
        ring.scale.z *= 1 - u;
      }
    },
  };
}
export class SnowSingers {
  private voices = [0, 1, 2].map(singer);
  private falling = group();
  private melody = group();
  constructor() {
    for (let i = 0; i < 113; i++) {
      const w = 0.026 + (0.039 * (i % 9)) / 9;
      part(this.falling, 'ball', 0xffffff, 0, 0, 0, w, w, w);
    }
    for (let i = 0; i < 3; i++) part(this.melody, 'ring', 0xfbea96, 0, 0, 0, 0.38, 0.38, 0.163);
  }
  draw(m: Echo, dog: Character, t: number, items: Group[]) {
    const q = peaks[m.selected]!;
    dog.pose(t, 0, m.step === 'start' ? undefined : { x: q.x, y: m.tone > 0 ? 5.628 : 1.96, z: q.z });
    for (const v of this.voices) {
      v.pose(m, t);
      items.push(v.g);
    }
    for (const [i, s] of this.falling.children.entries()) {
      const u = (i * 0.722975 + t * (0.147 + 0.037 * cos(i * 7.327))) % 1;
      s.position.set(
        hillside + sin(i * 3.728) * 8.55 + sin(5 * u + i),
        6.635 * (1 - u),
        -60.61 + 5.183 * cos(i * 6.681) + 0.317 * u,
      );
    }
    items.push(this.falling);
    if (m.tone > 0 && m.step !== 'listen') {
      this.melody.position.copy(dog.at('mouth')!);
      for (const [i, n] of this.melody.children.entries()) {
        const u = clamp(1.295 - m.tone * 2.559 - i * 0.161, 0, 1);
        n.position.set((m.call - 1) * u * 0.87, 1.354 * u, 0.17 + 0.488 * u);
        n.rotation.set(-0.998, 0.132 * (m.call - 1), 0);
        n.visible = u > 0 && u < 1;
        n.scale.set(u * 0.941 + 0.198, u * 0.941 + 0.198, 0.283 * (1 - u));
      }
      items.push(this.melody);
    }
  }
}
