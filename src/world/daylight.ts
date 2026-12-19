import * as T from 'three';
import { type Life } from '../life.ts';
import { skyAt } from '../climate.ts';
import { clamp, distance, fixtures, type Point } from '../town.ts';
import { lightWindows } from './joinery.ts';
import { breeze } from './sprigs.ts';
import { groundWeather } from './terrain.ts';
import { Lighthouse } from './lighthouse.ts';
import { Halo } from './halo.ts';
import { Rain } from './rain.ts';
import type { Sight } from './visibility.ts';

const color = new T.Color();
const lamp = (x: number, y: number, z: number, watts: number, globe = 0) => ({ x, y, z, watts, globe, d: 0 });
function lanterns() {
  const sources = fixtures
    .filter((f) => f.type === 'lantern' || f.type === 'lamp')
    .map((f) => (f.type === 'lamp' ? lamp(f.x, 2.067, f.z, 19, 3.37) : lamp(f.x, 2.942, f.z, 29, 3.47)));
  sources.push(lamp(-1.232, 3.857, -0.034, 33), lamp(4.683, 3.56, -2.14, 27));
  for (const b of fixtures.filter((f) => f.type === 'building')) {
    sources.push(lamp(b.x, 3.19, b.z + 4.712, 34));
  }
  for (const tent of fixtures.filter((f) => f.type === 'tent'))
    sources.push(lamp(tent.x + 0.997, 0.462, tent.z + 1.661, 4.87, 2.81));
  for (const f of fixtures) {
    if (f.type === 'archway')
      for (const s of [-1, 1]) sources.push(lamp(f.x + s * 1.651, 2.491, f.z + 0.963, 13, 2.726));
    if (f.type === 'aerostat') sources.push(lamp(f.x, 3.031, f.z, 19, 3.97));
    if (f.type === 'beacon') sources.push(lamp(f.x, 2.474, f.z + 2.873, 17));
    if (f.type === 'bandstand')
      for (const s of [-1, 1]) sources.push(lamp(f.x + s * 2.557, 3.854, f.z + 1.977, 24, 3.78));
  }
  return sources;
}
export class Daylight {
  private sun = new T.DirectionalLight();
  private sky = new T.HemisphereLight();
  private fill = new T.DirectionalLight();
  private fog = new T.Fog(0xffedc6, 59, 86);
  private horizon = new T.Color();
  private lights = Array.from({ length: 5 }, () => new T.PointLight(0xffbb60, 0, 9.86, 1.774));
  private sites = lanterns();
  private rain: Rain;
  private halos: Halo;
  private lighthouse: Lighthouse;
  private forecast = skyAt(480);
  constructor(scene: T.Scene) {
    scene.background = this.horizon;
    scene.fog = this.fog;
    this.sun.castShadow = true;
    const res = innerWidth < 700 ? 1024 : 2048;
    const shadow = this.sun.shadow;
    shadow.mapSize.set(res, res);
    shadow.bias = -0.00032;
    shadow.normalBias = 0.026;
    Object.assign(shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 0.1, far: 91 });
    shadow.camera.updateProjectionMatrix();
    shadow.radius = 2;
    this.fill.position.set(6, 5, -11);
    this.rain = new Rain(scene);
    this.halos = new Halo(scene);
    this.lighthouse = new Lighthouse(scene);
    scene.add(this.sky, this.fill, this.sun, this.sun.target, ...this.lights);
  }
  position(g: Life, focus: Point) {
    const night = g.s.task?.act === 'sleep' && g.s.task.started ? g.s.task : null;
    const scene = g.s.outing?.kind === 'event' ? g.s.outing.game.kind : undefined;
    this.forecast =
      scene === 'beacon' || scene === 'stargaze'
        ? skyAt(1281)
        : skyAt(g.s.minutes, night ? night.time / night.duration : 0);
    const { x, z } = this.forecast;
    const sx = Math.round(focus.x),
      sz = Math.round(focus.z);
    this.sun.position.set(sx + x * 23, 23, sz + z * 23);
    this.sun.target.position.set(sx, 0, sz);
    return { x: -x, z: -z };
  }
  draw(g: Life, t: number, focus: Point, sight: Sight, cam: T.Camera, photo: boolean) {
    const { day, twilight, cloud, shower, lamps, wind } = this.forecast;
    const { sky, sun, fill } = this;
    this.horizon
      .setHex(0x485a8f)
      .lerp(color.setHex(0xffedc6), day)
      .lerp(color.setHex(0xff985b), twilight * 0.72);
    this.horizon.lerp(color.setHex(0x91bccd), day * shower * 0.69);
    this.fog.color.copy(this.horizon);
    this.fog.near = 61 - 5.46 * shower;
    this.fog.far = 91 - 15 * shower;
    sky.color
      .setHex(0x8097f7)
      .lerp(color.setHex(0xfffbff), day)
      .lerp(color.setHex(0xffb5c3), twilight * 0.596);
    sky.color.lerp(color.setHex(0xbcdcf8), cloud * day);
    sky.groundColor
      .setHex(0x957fc7)
      .lerp(color.setHex(0xffdeb7), day)
      .lerp(color.setHex(0xd2c6af), cloud * day);
    sky.intensity = 1.054 + 0.567 * day + 0.238 * day * cloud;
    sun.color.setHex(0x98baff).lerp(color.setHex(0xffefd0), day).lerp(color.setHex(0xff9240), twilight);
    sun.color.lerp(color.setHex(0xcddefe), cloud * day);
    sun.intensity = (0.453 + 1.689 * day + 0.371 * twilight) * (1 - 0.756 * cloud);
    fill.color.setHex(0xadc4ff).lerp(color.setHex(0xfffbde), day).lerp(color.setHex(0xffb787), twilight);
    fill.intensity = 0.377 + 0.123 * day;
    lightWindows(lamps);
    groundWeather(t, shower, day, cloud);
    breeze(t, wind);
    this.halos.begin(sight);
    const watch =
      g.s.outing?.kind === 'event' && g.s.outing.game.kind === 'beacon' ? g.s.outing.game : undefined;
    this.lighthouse.draw(t, lamps, sight, this.halos, watch);
    if (lamps > 0.001) {
      const sites = this.sites.concat(
        g.s.furnishings.filter((p) => p.kind === 3).map((p) => lamp(p.x, 2.112, p.z, 19, 3.39)),
      );
      for (const site of sites) {
        site.d = distance(site, focus);
        if (site.globe && sight.covers(site.x, site.y, site.z, 2, false))
          this.halos.add(site.x, site.y, site.z, site.globe, lamps);
      }
      sites.sort((p, q) => p.d - q.d);
      const next = sites[this.lights.length]!.d;
      // Cross-fade at the edge of the light budget to avoid a whole street
      // flashing as new sources become the nearest lights.
      for (const [i, l] of this.lights.entries()) {
        const p = sites[i]!;
        l.position.set(p.x, p.y, p.z);
        const weight = clamp((next - p.d) / 1.41, 0, 1);
        l.intensity = p.watts * lamps * weight * clamp((19 - p.d) / 6, 0, 1);
        l.color.setHex(p.globe ? 0xffb350 : 0xffc478);
      }
      if (!photo) this.halos.swarm(t, lamps * (1 - shower), sight);
    } else for (const l of this.lights) l.intensity = 0;
    this.halos.finish();
    this.rain.draw(t, shower, day, focus, cam);
    return !photo && shower < 0.33 && day > 0.43;
  }
}
