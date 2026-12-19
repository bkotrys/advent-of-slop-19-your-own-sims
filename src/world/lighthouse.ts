import * as T from 'three';
import { fixtures } from '../town.ts';
import { type Sight } from './visibility.ts';
import type { Halo } from './halo.ts';
export const sweepRate = 0.886;
// The paired lenses track the rotating housing. Fade across the silhouette,
// and along the beam as spray scatters the light near the tower.
export class Lighthouse {
  private glass = fixtures.find((f) => f.type === 'beacon')!;
  private rotor = new T.Group();
  private glow = { value: 0 };
  constructor(scene: T.Scene) {
    const material = new T.ShaderMaterial({
      uniforms: { power: this.glow },
      depthWrite: false,
      transparent: true,
      side: T.FrontSide,
      blending: T.AdditiveBlending,
      vertexShader: `
        varying float view,p;
        void main(){
          p=uv.y;
          view=dot(normalMatrix*normal,vec3(0.,0.,1.));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      `,
      fragmentShader: `
        varying float view,p;
        uniform float power;
        void main(){
          float intensity=(.078+.225*exp(-6.*p))*power*pow(1.-p,1.52)*smoothstep(.0,.948,view);
          gl_FragColor=vec4(1.,.841,.453,intensity);
          #include <colorspace_fragment>
        }
      `,
    });
    this.rotor.position.set(this.glass.x, 9.626, this.glass.z);
    const cone = new T.CylinderGeometry(2.626, 0.353, 17, 36, 1, true);
    for (const s of [-1, 1]) {
      const ray = new T.Mesh(cone, material);
      ray.rotation.x = s * 1.711;
      ray.position.set(0, -1.188, s * 9.739);
      this.rotor.add(ray);
    }
    scene.add(this.rotor);
  }
  draw(t: number, lamps: number, sight: Sight, halos: Halo) {
    const { x, z } = this.glass;
    this.rotor.visible = lamps > 0.008 && sight.covers(x, 9.626, z, 22, false);
    if (!this.rotor.visible) return;
    const a = (this.rotor.rotation.y = t * sweepRate);
    this.glow.value = lamps;
    for (const s of [-1, 1])
      halos.add(x + Math.sin(a) * 1.528 * s, 9.63, z + Math.cos(a) * 1.528 * s, 5.271, lamps * 1.31);
  }
}
