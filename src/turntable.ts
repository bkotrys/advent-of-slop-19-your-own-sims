import { T } from './sculpt.ts';
import { character, type Character } from './cast.ts';
import { Studio } from './studio.ts';
import type { Photo } from './photos.ts';

// One preview context, reused across edits and when visiting the shelter.
// Replacing a DOM panel does not create another WebGL renderer.
export class Turntable {
  private stage = new Studio();
  private camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 69);
  private renderer = new T.WebGLRenderer({ antialias: true });
  private models: Character[] = [];
  private key = '';
  private run = 0;
  private photo?: Photo;
  private width = 0;
  private height = 0;
  private dragging?: { id: number; x: number };
  private since = 0;
  private last = 0;
  private reduce = matchMedia('(prefers-reduced-motion: reduce)');
  constructor() {
    const r = this.renderer;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    const c = r.domElement;
    c.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      c.setPointerCapture(e.pointerId);
      this.dragging = { id: e.pointerId, x: e.clientX };
    });
    c.addEventListener('pointermove', (e) => {
      if (this.dragging?.id !== e.pointerId || !this.photo) return;
      this.turn(((e.clientX - this.dragging.x) * 5.418) / this.width);
      this.dragging.x = e.clientX;
    });
    c.onlostpointercapture = () => {
      this.dragging = undefined;
    };
  }
  turn(value: number) {
    if (this.photo) this.photo.yaw += value;
  }
  display(host: HTMLElement, photo: Photo) {
    const key = JSON.stringify(
      photo.cast.map((a) => [a.portrait, a.tint, a.age, a.trait, a.coat, a.neckwear]),
    );
    if (this.key !== key) {
      const yaw = this.photo?.solo === photo.solo && this.photo?.keeper === photo.keeper ? this.photo.yaw : 0;
      this.hide();
      this.key = key;
      this.photo = photo;
      photo.yaw = yaw;
      this.since = performance.now();
      this.models = photo.cast.map((a) => character(a, photo.solo ? 1.071 : 0.843));
      for (const m of this.models) this.stage.scene.add(m.root);
    }
    host.replaceChildren(this.renderer.domElement);
    cancelAnimationFrame(this.run);
    this.run = requestAnimationFrame(this.tick);
  }
  private tick = (now: number) => {
    const canvas = this.renderer.domElement;
    if (!canvas.isConnected || !this.photo) return;
    this.run = requestAnimationFrame(this.tick);
    if (now - this.last < 30 && !this.dragging) return;
    this.last = now;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w < 1 || h < 1) return;
    const photo = this.photo;
    const aspect = w / h;
    if (w !== this.width || h !== this.height) {
      this.width = w;
      this.height = h;
      this.renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio, 2));
    }
    const t = (now - this.since) * 0.001;
    const phase = t % 11;
    photo.pose = this.reduce.matches
      ? 0
      : photo.keeper
        ? +(phase < 3)
        : !photo.solo
          ? 6
          : phase > 6 && phase < 8
            ? 2
            : phase > 4 && phase < 6
              ? 1
              : 0;
    const { h: height, eye, elevation } = photo.compose(aspect);
    const cam = this.camera;
    const zoom = photo.solo ? 1.076 : 1;
    this.stage.update(1, photo.origin, aspect, this.renderer);
    const dy = (photo.keeper ? 0.045 : 0.029) * height;
    cam.position.set(0, eye + dy + Math.sin(elevation) * 24, Math.cos(elevation) * 24);
    cam.lookAt(0, eye + dy, 0);
    cam.right = (height * 0.5 * aspect) / zoom;
    cam.left = -cam.right;
    cam.top = (height * 0.5) / zoom;
    cam.bottom = -cam.top;
    cam.updateProjectionMatrix();
    const focus = { ...photo.focus(), portrait: false };
    for (const m of this.models) m.pose(t, 0, focus);
    this.renderer.render(this.stage.scene, this.camera);
  };
  hide() {
    cancelAnimationFrame(this.run);
    this.dragging = undefined;
    this.key = '';
    this.renderer.domElement.remove();
    this.photo = undefined;
    for (const m of this.models) m.dispose();
    this.models = [];
  }
}
