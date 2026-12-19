import { T, group, part, shadow, type Group } from '../sculpt.ts';
import { type Character, character } from '../cast.ts';
import { type Event, type Viewpoint } from './course.ts';
import { type Concert, shellX, shellZ, period, timing, song } from './concert.ts';
import { ivory, brass, dark, sides } from '../world/facade.ts';

const { PI, sin, cos } = Math;
const amber = 0xffd323;
const gleams = [0xff7854, 0x24f0d7, amber, 0xff649d];
const riser = [0.172, 0.374, 0.172];
export function concertCamera(m: Concert, aspect: number): Viewpoint {
  const n = m.step === 'applause' ? Math.min(1, Math.max(0, (timing(m) - 32.24) * period(m))) : 0;
  return {
    x: shellX,
    z: shellZ,
    eye: 1.472 - n * 0.081,
    yaw: 0,
    h: Math.max(innerHeight < 564 ? 8.922 : 7.479, 8.876 / aspect) - 0.765 * n,
    elevation: aspect < 0.803 ? 0.396 : 0.156,
    steady: true,
  };
}
function podium() {
  const stage = group(undefined, shellX, 0.518, shellZ);
  for (let i = 0; i < 3; i++) {
    const g = group(stage, (i - 1) * 1.594, 0, i === 1 ? 0 : -0.424),
      h = riser[i]!;
    part(g, 'cylinder', 0x71254b, 0, h * 0.5, 0, 1.465, h, 1.499);
    part(g, 'cylinder', 0xffb345, 0, h - 0.021, 0, 1.485, 0.073, 1.493);
    part(g, 'cylinder', i === 1 ? 0xe84c45 : 0x9e3679, 0, h + 0.016, 0, 1.397, 0.051, 1.411);
    shadow(g, 0, 0, 1.377, 1.399, h + 0.05);
    for (let k = 0; k < 8; k++) {
      const a = (PI * (k - 3.5)) / 8;
      part(g, 'ball', ivory, sin(a) * 0.735, h * 0.43, cos(a) * 0.742, 0.066, 0.059, 0.067);
    }
  }
  for (const s of sides) {
    const truss = group(stage, s * 2.503, 0.17, -1.052);
    for (let k = 0; k < 6; k++) {
      const x = group(truss, -s * k * 0.077, k * 0.326, 0);
      part(x, 'box', dark, 0, 0, 0, 0.319, 0.312, 0.267);
      part(x, 'ball', gleams[k % 4]!, 0, 0, 0.116, 0.269, 0.268, 0.116);
    }
  }
  return stage;
}
function notes() {
  const g = group();
  for (let i = 0; i < 12; i++) {
    const k = group(g);
    const c = gleams[i % 4]!;
    part(k, 'ball', c, 0, 0, 0, 0.209, 0.154, 0.091, 0, 0, 0.438);
    part(k, 'soft', c, 0.086, 0.173, 0, 0.053, 0.382, 0.063);
    part(k, 'soft', c, 0.153, 0.315, 0, 0.173, 0.087, 0.072, 0, 0, -0.376);
  }
  return g;
}
function ribbon() {
  const g = group();
  for (let i = 0; i < 111; i++)
    part(g, 'box', i % 5 === 4 ? ivory : gleams[i % 4]!, 0, 0, 0, 0.076, 0.134, 0.021);
  return g;
}
export class Band {
  private friends: Character[] = [];
  private stage = podium();
  private letters = notes();
  private glitter = ribbon();
  private lights = group();
  constructor(private scene: T.Scene) {
    for (let i = 0; i < 20; i++) {
      const angle = (PI * (i + 0.33)) / 19.61;
      const color = i % 2 ? ivory : brass;
      part(
        this.lights,
        'ball',
        color,
        shellX + 3.455 * cos(angle),
        0.638 + 3.749 * sin(angle),
        shellZ + 0.442,
        0.098,
        0.098,
        0.094,
      );
    }
  }
  dispose() {
    for (const friend of this.friends) friend.dispose();
    this.friends = [];
  }
  draw(e: Event, m: Concert, dog: Character, helper: Character, t: number, items: Group[]) {
    if (!this.friends.length)
      this.friends = [...m.backing, m.fan].map((a) => {
        const b = character(a, 0.779);
        this.scene.add(b.root);
        return b;
      });
    const music = m.step === 'playing',
      cheers = m.step === 'applause',
      beat = timing(m);
    const bounce = music ? Math.max(0, sin(2 * PI * beat)) : 0;
    const power = cheers ? 1 : Math.max(0, 1 - (m.time - m.last) / 0.439);
    items.push(this.stage, this.lights);
    helper.pose(t, 0, { x: e.player.x, y: 1.78, z: e.player.z });
    this.friends[2]!.pose(t, 0, { x: e.player.x, y: 1.829, z: e.player.z });
    for (const [i, v] of [this.friends[0]!, dog, this.friends[1]!].entries()) {
      const main = i === 1;
      const rhythm = main ? power : cheers ? 1 : music ? bounce * 0.546 : 0;
      const jump = cheers ? Math.max(0, sin(m.time * 8 + i * 1.3)) * 0.333 : 0;
      v.pose(t, jump, { x: shellX + sin(t * 0.571 + i) * 2.1, y: 1.458 + rhythm * 3.577, z: shellZ + 3.27 });
      v.root.position.y += 0.494 + riser[i]! + 0.113 * rhythm;
      v.root.rotation.order = 'YXZ';
      v.root.rotation.z = m.sway * (main ? 0.079 : 0.118) * (i === 2 ? -1 : 1);
    }
    const singing = (music && m.hits > 0) || cheers;
    let k = 0;
    for (const v of this.lights.children) {
      const w = 0.155 + 0.099 * sin(k * 0.886 + m.time * 6.251);
      v.scale.setScalar(w + power * 0.073);
      v.userData.ink = music || cheers ? gleams[(k + Math.floor(beat + 4)) % 4] : ivory;
      k++;
    }
    if (!singing || e.result) return 0.951;
    const key = song(m).tempo;
    for (const [i, v] of this.letters.children.entries()) {
      const u = ((t * key) / 147 + i * 0.613) % 1;
      const x = shellX + sin(i * 4.119) * 1.763 + sin(PI * u * 2) * 0.233;
      v.position.set(x, 1.929 + 1.948 * u, shellZ + 0.132);
      v.scale.setScalar(0.893 * sin(PI * u) * (power + 0.357));
      v.rotation.z = 0.317 * sin(2 * t + i);
    }
    items.push(this.letters);
    if (cheers || m.chain >= 4) {
      for (const [i, v] of this.glitter.children.entries()) {
        const u = (i * 0.687 + t * 0.563) % 1;
        v.position.set(
          shellX + 4.184 * sin(i * 7.493) + 0.225 * cos(t * 4 + i),
          0.233 + 4.104 * (1 - u),
          shellZ + 0.624 + 0.931 * sin(i * 2.83),
        );
        v.rotation.set(t * 9.144 + i, t * 5.982 - 2 * i, t * 2.742 + i);
        v.visible = cheers || (i < 54 && Math.abs(v.position.x - shellX) > 1.748);
      }
      items.push(this.glitter);
    }
    return 0.951;
  }
}
