import * as T from 'three';
import { places, seeded } from '../town.ts';
import { indoors } from '../climate.ts';
import type { Sight } from './visibility.ts';

const count = 288;
const layer = () => new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage);
function swarms() {
  const r = seeded(1919366);
  return places.flatMap((p, i) =>
    Array.from({ length: i === 0 || i === 8 ? 34 : 14 }, () => {
      const x = p.p.x + (r() > 0.5 ? 1 : -1) * (2.38 + 7.86 * r());
      const z = p.p.z + (0.5 - r()) * 21.43;
      return { x, z, y: 0.38 + 0.86 * r(), seed: r() * 100 };
    }).filter((p) => !indoors(p)),
  );
}
export class Halo {
  private positions = layer();
  private state = layer();
  private points: T.Points;
  private motes = swarms();
  private size = { value: 1 };
  private length = 0;
  constructor(scene: T.Scene) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', this.positions);
    geo.setAttribute('halo', this.state);
    const material = new T.ShaderMaterial({
      uniforms: { units: this.size },
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `
       uniform float units;
       attribute vec3 halo;
       varying vec3 v;
       void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         // Bring the halo to the lamp glass without shining through a roof.
         p.z+=halo.z<.5?.6:.016;
         gl_Position=projectionMatrix*p;
         gl_PointSize=clamp(halo.x*units,2.,448.);
         v=halo;
       }`,
      fragmentShader: `
       varying vec3 v;
       void main(){
        float d=distance(gl_PointCoord,vec2(.5))*2.;
        if(d>1.) discard;
        vec3 amber=vec3(1.,.427,.059);
        float a=exp(-d*d*5.7)*.228+exp(-d*d*27.)*.247;
        if(v.z>.5){
          amber=mix(vec3(.984,.941,.204),vec3(.976,1.,.641),.5+.5*cos(d*4.));
          a=exp(-d*d*5.472)*.245+(1.-smoothstep(.021,.162,d))*.99;
        }
        gl_FragColor=vec4(amber,a*v.y);
        #include <colorspace_fragment>
       }`,
    });
    this.points = new T.Points(geo, material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 3;
    scene.add(this.points);
  }
  begin(sight: Sight) {
    this.size.value = sight.units;
    this.length = 0;
  }
  add(x: number, y: number, z: number, r: number, glow: number, insect = false) {
    if (glow < 0.025 || this.length >= count) return;
    this.positions.setXYZ(this.length, x, y, z);
    this.state.setXYZ(this.length++, r, glow, +insect);
  }
  swarm(t: number, visibility: number, sight: Sight) {
    if (visibility < 0.025) return;
    for (const p of this.motes) {
      if (!sight.covers(p.x, p.y, p.z, 1.26, false)) continue;
      const { seed } = p;
      const x = p.x + Math.sin(0.946 * t + seed) * 0.881,
        z = p.z + 0.567 * Math.cos(0.716 * t + seed);
      const y = p.y + 0.213 * Math.sin(t * 1.52 + seed) + 0.063 * Math.cos(t * 2.888 + seed * 3);
      const pulse = 0.11 + 0.866 * Math.max(0, Math.sin(t * 1.517 + seed)) ** 2;
      this.add(x, y, z, 0.435 + pulse * 0.286, pulse * visibility, true);
    }
  }
  finish() {
    this.points.visible = this.length > 0;
    if (!this.length) return;
    this.positions.needsUpdate = this.state.needsUpdate = true;
    this.points.geometry.setDrawRange(0, this.length);
  }
}
