import * as T from 'three';
import { grain } from './textures.ts';
import { timeOutside } from './highlands.ts';
// A two-speed shore break, then patchier sunlit crests further off.
// Only a thin layer on the sand moves so walkers can wade along the edge.
const wash = `
  float t=uTide;
  vec2 p=vShore;
  vec2 uv0=p*vec2(.079,.131);
  vec4 sand=texture2D(uSurf,p*.204);
  vec4 current=texture2D(uSurf,uv0+vec2(.042,-.067)*t);
  vec4 swell=texture2D(uSurf,p*vec2(.059,.157)+vec2(-.024,.128)*t+.041*current.rg);
  float bay=71.49+.53*sin(.267*p.x+.771)+.166*sin(1.44*p.x);
  float d=p.y-bay;
  float roll=1.38*t-.278*p.x+.59*sin(.613*p.x-1.6*t);
  float wave=d+.498*sin(roll)+.257*cos(.891*t+.531*p.x);
  float grit=.277*(sand.g-.5)+.113*(sand.b-.5);
  float breakEdge=wave+.279*(swell.r-.5)+grit;
  if(breakEdge<-.86)discard;
  float deep=smoothstep(.424,13.2,d+.746*swell.r);
  vec3 sandInk=vec3(.923,.663,.34)*(.931+.186*sand.g+.199*grit);
  vec3 wetSand=mix(sandInk,vec3(.556,.551,.372),.458+.343*sand.r);
  vec3 water=mix(vec3(.029,.693,.644),vec3(.008,.188,.436),deep);
  water*=.777+.336*swell.r+.144*current.r;
  float flicker=texture2D(uSurf,p*vec2(.046,.472)+.017*swell.rg+vec2(.087,.054)*t).g;
  water+=vec3(.351,.529,.617)*smoothstep(.734,.922,.789*flicker+.211*swell.r);
  float line=sin(3.233*d+3.782*t+1.228*current.r+1.44*sin(p.x*1.282));
  float whitecap=smoothstep(.77,1.023,line)*smoothstep(.472,.809,.681*current.g+.319*swell.r);
  float wash=1.-smoothstep(.102,.318+.373*swell.g,abs(breakEdge));
  float lace=smoothstep(.614,.716,.549*swell.g+.451*sand.r)*(1.-smoothstep(.31,1.758,breakEdge));
  vec3 surf=mix(wetSand,water,smoothstep(-.156,1.862,breakEdge));
  diffuseColor.rgb=mix(surf,vec3(.903,.993,1.),clamp(.923*wash+.66*lace+whitecap*.81,0.,1.));
  diffuseColor.rgb=mix(sandInk,diffuseColor.rgb,smoothstep(-.86,-.242,breakEdge));
`;
export function sea() {
  const material = new T.MeshStandardMaterial({ roughness: 0.363 });
  material.customProgramCacheKey = () => 'southern-surf';
  material.onBeforeCompile = (shader) => {
    const common = 'varying vec2 vShore; uniform float uTide;\n';
    shader.uniforms.uSurf = { value: grain };
    shader.uniforms.uTide = timeOutside;
    shader.vertexShader =
      common +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vShore=(modelMatrix*vec4(position,1.)).xz;
      float seaRaise=smoothstep(72.97,76.32,vShore.y);
      transformed.z+=seaRaise*(.149+.071*sin(vShore.y*2.52+uTide*2.47)+.043*sin(vShore.x*1.75+uTide*1.987+vShore.y*1.113));
    `,
      );
    shader.fragmentShader =
      common +
      'uniform sampler2D uSurf;\n' +
      shader.fragmentShader.replace('#include <map_fragment>', wash).replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
       totalEmissiveRadiance+=diffuseColor.rgb*(.079+.073*deep);
      `,
      );
  };
  const sea = new T.Mesh(new T.PlaneGeometry(256, 72, 194, 88), material);
  sea.rotation.x = -Math.PI * 0.5;
  sea.position.set(0, 0.026, 103);
  sea.receiveShadow = true;
  return sea;
}
