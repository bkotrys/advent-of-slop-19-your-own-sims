import * as T from 'three';
import { pool, type Dip } from '../swim.ts';
import { grain } from './textures.ts';

export const surface = 0.182;
export const deck = 0.245;
const extent = [17.4, 10.43] as const;
const vertex = `
  varying vec2 vLake;
`;
const edge = `
  varying vec2 vLake;
  uniform sampler2D uSilt;
  uniform float uTime;
  uniform vec4 uPaddle;
  uniform vec3 uBirds[4];
  float shore(vec2 p){
    // The dry edges form little coves. Even the narrowest inlet leaves
    // room for the largest swimming dog to turn around.
    vec2 k=abs(p)-vec2(5.62,2.088);
    float r=2.034+.179*sin(.79*p.x+1.822*p.y)
      +.117*sin(2.346*p.x+.696*p.y)+.076*sin(3.289*p.y-.278*p.x);
    vec4 n=texture2D(uSilt,p*.258);
    return min(max(k.x,k.y),0.) + length(max(k,0.)) - r
      +.153*(n.r-.5)+.058*(n.g-.5);
  }
  float ringlets(float d, float t, float speed) {
    float w=sin(d*14.564-t*4.789*speed);
    return smoothstep(.902,1.,w)*(1.-smoothstep(.415,1.56,d));
  }
`;
const shallows = `
   vec2 p=vLake;
   float bank=shore(p);
   if(bank>.51) discard;
   vec4 n=texture2D(uSilt,p*.187);
   vec3 sand=mix(vec3(.823,.536,.265),vec3(.923,.761,.483),smoothstep(.023,.384,bank));
   sand*=.911+.184*n.b+.208*(n.a-.5);
   vec3 algae=mix(vec3(.042,.232,.202),vec3(.094,.522,.476),n.r);
   algae=mix(algae,vec3(.346,.666,.448),smoothstep(-2.024,-.37,bank)*.63);
   vec3 color=mix(algae,sand,smoothstep(-1.152,-.056,bank));
   diffuseColor.rgb=color*(.844+.21*n.g+.121*n.a);
`;
const waves = `
  vec2 p=vLake;
  float t=uTime;
  vec4 water=texture2D(uSilt,p*vec2(.191,.183)+vec2(.0162*t,-.012*t));
  float bank=shore(p)+.032*sin(t*2.33+11.*water.r);
  if(bank>0.)discard;

  // Two directional swells and short crossing waves break up the reflection.
  vec2 drift=vec2(.012*t,.077*t);
  vec4 light=texture2D(uSilt,p*vec2(.073,.379)+drift+.062*water.rg);
  vec4 chop=texture2D(uSilt,p*vec2(.146,.331)-drift+.121*water.gr);
  float caustic=1.-smoothstep(.023,.087,abs(light.r-chop.r+.197*(chop.g-.5)));
  float bright=water.r*.65+light.r*.35;
  float glimmer=smoothstep(.761,.907,light.g*.485+.515*chop.r);
  float line=smoothstep(.597,.886,light.g)*smoothstep(.33,.722,light.r);
  float shelf=smoothstep(-2.861,-.31,bank);
  vec3 lagoon=mix(vec3(.011,.238,.348),vec3(.076,.478,.537),bright);
  vec3 color=mix(lagoon,vec3(.156,.789,.699),shelf*.874);
  float lace=smoothstep(-.35,0.,bank);
  color+=vec3(.061,.101,.148)*(water.g*light.r+caustic*.48)+vec3(.271,.328,.333)*line;
  color+=vec3(.792,.896,.887)*(glimmer+.867*smoothstep(-.064,-.037,bank));
  color=mix(color,vec3(.783,.949,.823),lace*(.232+.58*water.r));

  // Advect the dog's wake in its own local frame. The ducklings each
  // displace water too, even on quiet visits outside a swimming round.
  vec2 q=p-uPaddle.xy;
  vec2 axis=vec2(sin(uPaddle.z),cos(uPaddle.z));
  float along=dot(q,axis);
  float across=abs(dot(q,axis.yx*vec2(1.,-1.)));
  float dist=length(q-vec2(.034*(light.r-.5)));
  float ripple=ringlets(dist,t,1.413)*.637;
  float bow=abs(across-.53+.39*along+.116*(water.g-.5));
  float v=(1.-smoothstep(.008,.144,bow))*smoothstep(-2.43,.34,along)*(1.-smoothstep(.451,1.,along));
  ripple+=v*uPaddle.w*(.82+.561*light.r);
  float shade=(1.-smoothstep(.247,1.,dist))*.544;
  for(int i=0;i<4;i++){
    float d=distance(p,uBirds[i].xy)/uBirds[i].z;
    ripple+=ringlets(d,t+float(i),.87)*.492;
    shade+=.636*(1.-smoothstep(.327,1.09,d));
  }
  color=mix(color,vec3(.92,.999,.98),min(1.,ripple));
  color*=1.-min(.671,shade);
  diffuseColor.rgb=color;
  diffuseColor.a=clamp(.683+.244*ripple+.218*glimmer+.221*lace+.061*light.r-.114*shelf,.54,.981);
`;

export function waterPlanes() {
  const time = { value: 0 },
    dog = new T.Vector4(100, 100, 0, 0);
  const birds = Array.from({ length: 4 }, () => new T.Vector3(100, 100, 1));
  const root = new T.Group();
  for (const wet of [false, true]) {
    const material = new T.MeshStandardMaterial({ roughness: wet ? 0.381 : 0.92, transparent: wet });
    material.customProgramCacheKey = () => (wet ? 'pond-surface-1' : 'pond-bed-1');
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      shader.uniforms.uSilt = { value: grain };
      shader.uniforms.uPaddle = { value: dog };
      shader.uniforms.uBirds = { value: birds };
      shader.vertexShader =
        vertex +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        vLake=position.xy*vec2(1.,-1.);
      `,
        );
      shader.fragmentShader =
        edge + shader.fragmentShader.replace('#include <map_fragment>', wet ? waves : shallows);
    };
    const mesh = new T.Mesh(new T.PlaneGeometry(...extent), material);
    mesh.position.set(pool.x, wet ? surface : 0.037, pool.z);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  return {
    root,
    update(t: number, flock: Dip, inWater: boolean) {
      time.value = t;
      if (inWater) dog.set(flock.x - pool.x, flock.z - pool.z, flock.yaw, Math.min(1, flock.speed * 0.336));
      else dog.set(100, 100, 0, 0);
      for (const [i, p] of birds.entries()) {
        const b = flock.ducks[i] ?? flock.mum;
        p.set(b.x - pool.x, b.z - pool.z, i === 3 ? 0.713 : 0.537);
      }
    },
  };
}
