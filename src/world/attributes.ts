import { DataUtils, Float16BufferAttribute } from 'three';

// Normals, linear colour and small wind amplitudes tolerate half precision.
// Keep positions, UVs and pattern coordinates at full precision so the edges
// of buildings and the lines between adjoining pieces stay aligned.
export function half(values: number[], stride = 3) {
  const packed = new Float16BufferAttribute(values.length, stride);
  for (let i = 0; i < values.length; i++) packed.array[i] = DataUtils.toHalfFloat(values[i]!);
  return packed;
}
