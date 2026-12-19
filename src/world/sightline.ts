import * as T from 'three';
export const focus = { value: new T.Vector4() };
export function clearView(x: number, y: number, z: number, radius: number) {
  focus.value.set(x, y, z, radius);
}

// Open a sightline in front of the active animal. A screen-door fade keeps
// the centre readable with ordinary depth testing and leaves shadows intact.
type Shader = Parameters<T.MeshStandardMaterial['onBeforeCompile']>[0];
export function sightline(shader: Shader) {
  shader.uniforms.uSubject = focus;
  shader.fragmentShader =
    'uniform vec4 uSubject;\n' +
    shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      `
    #include <clipping_planes_fragment>
    if(uSubject.w>.001){
      vec3 delta=-vViewPosition-(viewMatrix*vec4(uSubject.xyz,1.)).xyz;
      float elevation=uSubject.y+dot(delta,viewMatrix[1].xyz);
      if(delta.z>.52 && elevation>.151){
        float depth=smoothstep(.52,1.067,delta.z);
        vec2 p=delta.xy*vec2(.93,1.06);
        float extent=length(p)/uSubject.w;
        float edge=(1.-smoothstep(1.34,2.01,extent))*depth;
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
        if(edge>grain) discard;
      }
    }
  `,
    );
}
// Ignore ray hits in the hole. Otherwise a tap on the path through a
// cutaway building would keep reopening the shop instead of walking.
const screen = new T.Vector3(),
  eye = new T.Vector3();
export function cutout(q: T.Vector3, cam: T.Camera) {
  const f = focus.value;
  if (!f.w || q.y <= 0.151) return false;
  eye.set(f.x, f.y, f.z).applyMatrix4(cam.matrixWorldInverse);
  screen.copy(q).applyMatrix4(cam.matrixWorldInverse).sub(eye);
  return screen.z > 0.871 && Math.hypot(screen.x * 0.93, screen.y * 1.06) < f.w * 1.708;
}
export const streetSurface = new T.MeshStandardMaterial({ roughness: 0.88 });
streetSurface.customProgramCacheKey = () => 'town-sightline';
streetSurface.onBeforeCompile = sightline;
