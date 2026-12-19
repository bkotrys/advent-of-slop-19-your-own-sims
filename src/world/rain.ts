import * as T from 'three';
import { seeded, type Point } from '../town.ts';

// Each instance is a streak with a matching splash, in town coordinates.
// Only the outer edge of the volume wraps as the camera moves. The ground
// impact is fixed, even if the player rotates the view or accelerates time.
function geometry() {
  const g = new T.InstancedBufferGeometry();
  const quads = [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1];
  g.setAttribute('position', new T.Float32BufferAttribute(quads, 3));
  g.setIndex([0, 1, 2, 2, 3, 0, 4, 5, 6, 6, 7, 4]);
  const seed = seeded(191927);
  const n = 1950;
  const drops = Float32Array.from({ length: 4 * n }, () => seed());
  g.setAttribute('drop', new T.InstancedBufferAttribute(drops, 4));
  g.instanceCount = n;
  return g;
}

function shower() {
  const uniforms = {
    volume: { value: new T.Vector2() },
    clock: { value: 0 },
    density: { value: 1 },
    brightness: { value: 1 },
    projection: { value: new T.Vector2() },
  };
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms,
    vertexShader: `
   uniform vec2 volume, projection;
   uniform float clock, density, brightness;
   attribute vec4 drop;
   varying vec2 uvDrop;
   varying float opacity;
   varying float stage;
   varying float splash;
   float interior(vec2 xz){
     vec2 edge=abs(xz-vec2(0.,-.965))-vec2(7.05,5.);
     return 1.-smoothstep(-.11,.12,max(edge.x,edge.y));
   }
   void main(){
     float phase=fract(drop.z+clock*(.72+.236*drop.w));
     splash=position.z;
     vec2 hit=volume+mod(drop.xy*46.-volume+23.,46.)-23.;
     float height=12.4*max(0.,1.-phase/.821);
     float distanceToEdge=length(hit-volume);
     float visible=(1.-smoothstep(19.2,23.,distanceToEdge))*density;
     visible*=1.-interior(hit);
     vec2 table=vec2(abs(hit.x)-5.,abs(hit.y-30.15)-2.05);
     if(length(table)<1.76&&height<2.8)visible=0.;
     uvDrop=position.xy*2.-1.;
     stage=(phase-.821)/.179;
     if(splash<.5){
       vec2 p=hit+height*vec2(-.213,-.047);
       float l=.276+.296*drop.w;
       vec3 streak=vec3(-.213,1.,-.047);
       vec3 world=vec3(p.x,height,p.y)+streak*position.y*l;
       // The roof is hidden to show the rooms. Do not draw drops between
       // the cutaway floor and the viewer, either.
       visible*=1.-.946*interior(p-projection*height);
       opacity=visible*(.46+.28*drop.w)*smoothstep(0.,.03,phase)*step(phase,.821);
       vec4 eye=modelViewMatrix*vec4(world,1.);
       eye.x+=uvDrop.x*(.009+.009*drop.w);
       gl_Position=projectionMatrix*eye;
     }else{
       vec2 p=hit+uvDrop*(.12+.107*drop.w);
       opacity=visible*(.59+.22*drop.w)*step(.821,phase)*(1.-max(0.,stage));
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,.025,p.y,1.);
     }
   }`,
    fragmentShader: `
   varying vec2 uvDrop;
   varying float opacity;
   varying float stage;
   varying float splash;
   uniform float brightness;
   void main(){
     if(opacity<.003)discard;
     float a=opacity;
     if(splash<.5){
       a*=(1.-smoothstep(.19,1.,abs(uvDrop.x)))*(1.-smoothstep(-.71,1.,uvDrop.y));
     }else{
       float r=length(uvDrop);
       float ring=abs(r-(.134+.762*stage));
       a*=1.-smoothstep(.036,.16,ring);
     }
     gl_FragColor=vec4(mix(vec3(.29,.481,.734),vec3(.813,.959,1.),brightness),a);
     #include <colorspace_fragment>
   }`,
  });
  const mesh = new T.Mesh(geometry(), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.visible = false;
  return { mesh, uniforms };
}
export class Rain {
  private rain = shower();
  constructor(scene: T.Scene) {
    scene.add(this.rain.mesh);
  }
  draw(t: number, strength: number, light: number, focus: Point, camera: T.Camera) {
    const { mesh, uniforms: u } = this.rain;
    mesh.visible = strength > 0.008;
    if (!mesh.visible) return;
    u.volume.value.set(focus.x, focus.z);
    u.clock.value = t;
    u.brightness.value = light;
    u.density.value = strength;
    const { x, y, z } = camera.position;
    u.projection.value.set((x - focus.x) / y, (z - focus.z) / y);
  }
}
