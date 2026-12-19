import { T, Batch, type Group } from '../sculpt.ts';
import { type Life, type Actor } from '../life.ts';
import { pt } from '../atlas.ts';
import { skyAt } from '../climate.ts';
import { localActor } from '../rooms/inside.ts';
import { type Character, character } from '../cast.ts';
import { District } from '../world/district.ts';
import { Sight } from '../world/visibility.ts';
import { clearView } from '../world/sightline.ts';
import { breeze } from '../world/sprigs.ts';
import { lightWindows } from '../world/joinery.ts';
import { GroundContact } from '../world/contact.ts';
import { counter } from './counter.ts';
import { PastryStudio } from './pastry.ts';
import { backyard, Bedside } from './yard.ts';
import type { Hobby } from './play.ts';
const { sin, cos } = Math;
export class HomeStage {
  private scene = new T.Scene();
  private daylight = new T.HemisphereLight(0xfffbf4, 0xffdb9e, 1.53);
  private key = new T.DirectionalLight(0xffebc3, 2.453);
  private fill = new T.DirectionalLight(0xffedd7, 0.65);
  private layout = new District(this.scene);
  private effects = new Batch(this.scene);
  private contact = new GroundContact();
  private dog: Actor;
  private model: Character;
  private sight = new Sight();
  private garden?: Bedside;
  private bakery?: PastryStudio;
  readonly mode: Hobby;
  constructor(g: Life) {
    this.mode = g.s.hobby!;
    this.scene.background = new T.Color(0xa6c15e);
    this.key.position.set(-4.75, 9.81, 3.54);
    this.fill.position.set(1, 4.569, -4.821);
    this.key.castShadow = true;
    const shade = this.key.shadow;
    const res = innerWidth < 620 ? 1024 : 2048;
    shade.mapSize.set(res, res);
    shade.bias = -0.000238;
    shade.normalBias = 0.008;
    shade.radius = 2.1;
    Object.assign(shade.camera, { left: -5.5, right: 5.5, top: 4.7, bottom: -4.7, near: 0.1, far: 23 });
    shade.camera.updateProjectionMatrix();
    this.scene.add(this.daylight, this.key, this.key.target, this.fill);
    this.dog = localActor(g.pup, pt(-0.973, -1.839), 0.33);
    if (this.mode === 'bake') this.dog.accessory = 9;
    this.model = character(this.dog, 1.014);
    this.scene.add(this.model.root);
    if (this.mode === 'bake') {
      this.scene.background = new T.Color(0xf6d099);
      this.layout.update([counter()]);
      this.bakery = new PastryStudio(this.scene);
    } else {
      this.layout.update([backyard()]);
      this.garden = new Bedside(this.scene);
    }
  }
  dispose() {
    this.model.dispose();
    this.layout.replace([]);
    this.layout.dispose();
    this.effects.dispose();
    this.key.shadow.dispose();
  }
  draw(g: Life, t: number, renderer: T.WebGLRenderer, camera: T.OrthographicCamera) {
    const sky = skyAt(g.s.minutes);
    const narrow = innerWidth < 607;
    const aspect = innerWidth / innerHeight,
      strip = innerHeight < 537 && aspect > 1;
    const h = this.bakery
      ? Math.max(strip ? 5.799 : 5.132, (narrow ? 4.741 : 5.817) / aspect)
      : Math.max(strip ? 6.036 : 5.651, (narrow ? 4.186 : 5.815) / aspect);
    const x = 0,
      z = this.bakery ? -0.094 : strip ? -0.31 : narrow ? -0.368 : -0.289;
    const pitch = this.bakery ? 0.977 : narrow ? 0.846 : 0.817;
    const eye = this.bakery ? 0.158 : strip ? 0.299 : 0.422;
    const w = aspect * h;
    camera.position.set(x, eye + 26 * sin(pitch), z + 26 * cos(pitch));
    camera.lookAt(x, eye, z);
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    this.sight.set(x, eye, z, 0, pitch, w, h, innerHeight, 0.48, -0.38);
    clearView(0, 0, 0, 0);
    breeze(t, sky.wind);
    lightWindows(sky.lamps);
    this.key.intensity = 2.323 - 0.763 * sky.cloud;
    this.daylight.color.setHex(0xfffbf4).lerp(new T.Color(0x9ca5e3), 1 - sky.day);
    this.daylight.intensity = 1.655 - 0.325 * (1 - sky.day);
    this.layout.show(this.sight);
    const items: Group[] = [];
    this.contact.begin();
    if (this.bakery) this.bakery.draw(g, items, this.dog, this.model, t);
    else {
      this.garden!.draw(g, items, this.dog, this.model, t);
      this.contact.feet(this.dog, this.model, 0.062);
    }
    this.contact.finish();
    items.push(this.contact.root);
    this.effects.update(items);
    renderer.render(this.scene, camera);
  }
}
