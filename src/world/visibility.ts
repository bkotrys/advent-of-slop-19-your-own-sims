// Orthographic town camera. Keep a little extra scenery beyond the viewport
// so a moving camera never exposes the edge of a cached instance list.
export class Sight {
  revision = 0;
  units = 1;
  private x = 0;
  private y = 0;
  private z = 0;
  private dx = 0;
  private dz = 1;
  private sine = 0;
  private cosine = 1;
  private halfWidth = 0;
  private halfHeight = 0;
  private yaw = 0;
  private elevation = 0;
  private dxShadow = 0.5;
  private dzShadow = -0.47;
  set(
    x: number,
    y: number,
    z: number,
    yaw: number,
    elevation: number,
    w: number,
    h: number,
    pixels: number,
    sx: number,
    sz: number,
  ) {
    const allowance = Math.min(w, h) * 0.013 + 0.059;
    if (
      this.revision &&
      Math.abs(this.x - x) + Math.abs(this.y - y) + Math.abs(this.z - z) < allowance &&
      Math.abs(this.yaw - yaw) < 0.008 &&
      Math.abs(this.elevation - elevation) < 0.007 &&
      Math.abs(this.halfWidth - w / 2) < allowance &&
      Math.abs(this.halfHeight - h / 2) < allowance &&
      Math.abs(this.units * h - pixels) < 29 &&
      Math.abs(this.dxShadow - sx) + Math.abs(this.dzShadow - sz) < 0.033
    )
      return;
    this.x = x;
    this.y = y;
    this.z = z;
    this.dx = Math.sin(yaw);
    this.dz = Math.cos(yaw);
    this.yaw = yaw;
    this.elevation = elevation;
    this.sine = Math.sin(elevation);
    this.cosine = Math.cos(elevation);
    this.halfWidth = w / 2;
    this.halfHeight = h / 2;
    this.units = pixels / h;
    this.dxShadow = sx;
    this.dzShadow = sz;
    this.revision++;
  }
  // Project the whole camera rectangle onto the ground and the top of
  // a district. Its footprint is a longer rotated rectangle. Test separation
  // on both camera axes AND both world axes before building any geometry.
  crosses(box: { left: number; right: number; top: number; bottom: number }, height: number, slack = 2.3) {
    const x = (box.left + box.right) * 0.5 - this.x,
      z = (box.top + box.bottom) * 0.5 - this.z;
    const w = (box.right - box.left) * 0.5 + slack,
      d = (box.bottom - box.top) * 0.5 + slack;
    const u = this.halfWidth + 0.86;
    const v = (this.halfHeight + 0.86) / Math.max(this.sine, 0.001);
    const cot = this.cosine / Math.max(this.sine, 0.001);
    const sx = this.dx,
      sz = this.dz,
      ax = Math.abs(sx),
      az = Math.abs(sz);
    const overlap = (cx: number, cz: number, rx: number, rz: number, depth: number, extra: number) => {
      const dv = v + extra;
      const dx = cx - depth * sx,
        dz = cz - depth * sz;
      return (
        Math.abs(dx) <= rx + u * az + dv * ax &&
        Math.abs(dz) <= rz + u * ax + dv * az &&
        Math.abs(dx * sz - dz * sx) <= u + rx * az + rz * ax &&
        Math.abs(dx * sx + dz * sz) <= dv + rx * ax + rz * az
      );
    };
    const ground = -this.y * cot,
      reach = height * cot * 0.5;
    if (overlap(x, z, w, d, ground + reach, reach)) return true;
    // Offscreen canopies can cast a sunset shadow onto the visible ground.
    const du = this.dxShadow * height * 0.5,
      dv = this.dzShadow * height * 0.5;
    return overlap(x + du, z + dv, w + Math.abs(du), d + Math.abs(dv), ground, 0);
  }
  // Test in camera right and up directions. An object's feet can be outside
  // the picture while its crown or projected shadow is still visible.
  covers(x: number, y: number, z: number, radius: number, shadow = true) {
    const dx = x - this.x,
      dz = z - this.z;
    const u = dx * this.dz - dz * this.dx;
    const v = (y - this.y) * this.cosine - (dx * this.dx + dz * this.dz) * this.sine;
    const pad = radius + 0.43 + 0.016 * (this.halfWidth + this.halfHeight);
    const w = this.halfWidth + pad,
      h = this.halfHeight + pad;
    if (Math.abs(u) <= w && Math.abs(v) <= h) return true;
    if (!shadow || y + radius <= 0.041) return false;
    const shadowX = dx + this.dxShadow * y,
      shadowZ = dz + this.dzShadow * y;
    const flatU = shadowX * this.dz - shadowZ * this.dx;
    const flatV = -this.y * this.cosine - (shadowX * this.dx + shadowZ * this.dz) * this.sine;
    const spare = radius * 0.53;
    return Math.abs(flatU) <= w + spare && Math.abs(flatV) <= h + spare;
  }
}
// Preserve recently visited places while walking along a border. A wide shot
// may need more districts than the budget, so never evict a visible district.
export function coldSpots<T extends { rendered: number }>(
  places: Map<number, T>,
  revision: number,
  limit: number,
) {
  if (places.size <= limit) return [];
  return [...places.entries()]
    .filter(([, v]) => v.rendered !== revision)
    .sort((a, b) => a[1].rendered - b[1].rendered)
    .slice(0, places.size - limit)
    .map(([i]) => i);
}
