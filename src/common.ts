import {
  createElement,
  CakeSlice,
  GlassWater,
  DoorOpen,
  Brush,
  HeartPulse,
  Scale,
  ShoppingCart,
  ScanLine,
  Hand,
  PackageCheck,
  MountainSnow,
  Telescope,
  Wheat,
  AirVent,
  Disc3,
  Route,
  Castle,
  Sailboat,
  Shell,
  TowerControl,
  Turtle,
  type IconNode,
  Play,
  BookOpen,
  Settings,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
  Dog,
  House,
  Heart,
  PawPrint,
  Map as MapIcon,
  TreePine,
  Trees,
  ShoppingBag,
  Store,
  Trophy,
  Stethoscope,
  Coffee,
  Waves,
  Clock,
  Sun,
  Moon,
  Cloud,
  CloudRain,
  Smile,
  Coins,
  Plus,
  Minus,
  X,
  Check,
  Sparkles,
  Camera,
  Pause,
  FastForward,
  Footprints,
  Gift,
  Bone,
  Star,
  Fish,
  Apple,
  ShowerHead,
  Paintbrush,
  Sofa,
  NotebookTabs,
  HandHeart,
  ZoomIn,
  ZoomOut,
  Compass,
  CircleHelp,
  Cookie,
  CircleDot,
  CalendarDays,
  Users,
  ChevronDown,
  Gamepad2,
  Target,
  Flag,
  Zap,
  Medal,
  Shovel,
  Leaf,
  Droplets,
  Flower2,
  Search,
  MapPin,
  Crosshair,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Armchair,
  Save,
  ShoppingBasket,
  LogOut,
  Shirt,
  Lock,
  Package,
  MousePointer2,
  Navigation,
  Pencil,
  ChevronsRight,
  Maximize,
  Minimize,
  Soup,
  Music2,
  Wind,
  TriangleAlert,
  Sunrise,
  Rabbit,
  Dumbbell,
  BriefcaseBusiness,
  HeartHandshake,
  Backpack,
  Menu,
  Rotate3D,
} from 'lucide';
import type { Lang, Phrase } from './town.ts';
export function read(key: string) {
  try {
    return localStorage.getItem('haven19.' + key);
  } catch {
    return null;
  }
}
export function write(key: string, v: string) {
  try {
    localStorage.setItem('haven19.' + key, v);
    return true;
  } catch {
    return false;
  }
}
export let lang: Lang = read('language') === 'en' ? 'en' : 'pl';
export function setLanguage(next: Lang) {
  lang = next;
  write('language', next);
}
export const tr = (p: Phrase) => p[lang === 'pl' ? 0 : 1];
export const l = (pl: string, en: string) => (lang === 'pl' ? pl : en);
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const txt = (id: string, v: string | number) => {
  const a = $(id);
  if (a && a.textContent !== String(v)) a.textContent = String(v);
};
export const esc = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
export function clean(s: string) {
  return s
    .trim()
    .replace(/[\x00-\x1f<>]/g, '')
    .slice(0, 16);
}
const icons: Record<string, IconNode> = {
  pie: CakeSlice,
  juice: GlassWater,
  door: DoorOpen,
  brush: Brush,
  pulse: HeartPulse,
  scale: Scale,
  cart: ShoppingCart,
  scan: ScanLine,
  hand: Hand,
  parcel: PackageCheck,
  peak: MountainSnow,
  sleigh: [['path', { d: 'M2 19h16a4 4 0 0 0 4-4v-1M6 19v-5m10 5v-5M2 5h2l2 9h12l2-4H5m3 0V6h6v4' }]],
  scope: Telescope,
  farm: Wheat,
  balloon: AirVent,
  disc: Disc3,
  maze: Route,
  castle: Castle,
  boat: Sailboat,
  shell: Shell,
  light: TowerControl,
  turtle: Turtle,
  camera: Camera,
  play: Play,
  help: BookOpen,
  gear: Settings,
  sound: Volume2,
  mute: VolumeX,
  left: ChevronLeft,
  right: ChevronRight,
  back: ArrowLeft,
  retry: RotateCcw,
  turn: RotateCw,
  dog: Dog,
  home: House,
  heart: Heart,
  paw: PawPrint,
  map: MapIcon,
  tree: TreePine,
  trees: Trees,
  shop: ShoppingBag,
  store: Store,
  cup: Trophy,
  vet: Stethoscope,
  cafe: Coffee,
  water: Waves,
  clock: Clock,
  sun: Sun,
  moon: Moon,
  cloud: Cloud,
  rain: CloudRain,
  smile: Smile,
  coin: Coins,
  add: Plus,
  minus: Minus,
  close: X,
  check: Check,
  spark: Sparkles,
  pause: Pause,
  speed: FastForward,
  walk: Footprints,
  gift: Gift,
  bone: Bone,
  star: Star,
  fish: Fish,
  food: Apple,
  wash: ShowerHead,
  meal: Soup,
  paint: Paintbrush,
  furnish: Sofa,
  book: NotebookTabs,
  pet: HandHeart,
  plus: ZoomIn,
  less: ZoomOut,
  compass: Compass,
  question: CircleHelp,
  treat: Cookie,
  ball: CircleDot,
  calendar: CalendarDays,
  people: Users,
  down: ChevronDown,
  controller: Gamepad2,
  target: Target,
  flag: Flag,
  energy: Zap,
  medal: Medal,
  dig: Shovel,
  leaf: Leaf,
  drop: Droplets,
  flower: Flower2,
  search: Search,
  pin: MapPin,
  center: Crosshair,
  delete: Trash2,
  next: ArrowRight,
  chair: Armchair,
  save: Save,
  basket: ShoppingBasket,
  exit: LogOut,
  shirt: Shirt,
  lock: Lock,
  pack: Package,
  pointer: MousePointer2,
  go: Navigation,
  pencil: Pencil,
  fast: ChevronsRight,
  full: Maximize,
  small: Minimize,
  music: Music2,
  wind: Wind,
  warning: TriangleAlert,
  dawn: Sunrise,
  run: Rabbit,
  train: Dumbbell,
  work: BriefcaseBusiness,
  friend: HeartHandshake,
  bag: Backpack,
  menu: Menu,
  rotate: Rotate3D,
};
const html = new Map<string, string>();
export function icon(name: string) {
  if (!html.has(name)) {
    const svg = createElement(icons[name] || Star);
    svg.setAttribute('aria-hidden', 'true');
    html.set(name, svg.outerHTML);
  }
  return html.get(name)!;
}
export const face = (i: number) =>
  `<span class="face" aria-hidden="true" style="--x:${((i % 4) * 100) / 3}%;--y:${Math.floor(i / 4) * 50}%"></span>`;
export const cash = (n: number) => `<span class="money"><i class="coin">${icon('paw')}</i>${n}</span>`;
export function button(key: string, body: string, cls = '', tip = '', extra = '') {
  return `<button type="button" class="${cls}" data-do="${key}" ${tip ? `title="${esc(tip)}" aria-label="${esc(tip)}"` : ''} ${extra}>${body}</button>`;
}
// Mark the one on-screen action that Enter can trigger while exploring.
export function enterButton(key: string, body: string, cls = 'pill sniffKey') {
  return button(
    key,
    body + '<kbd class="enterHint" aria-hidden="true">Enter</kbd>',
    cls,
    '',
    'aria-keyshortcuts="Enter"',
  );
}
export const circle = (key: string, name: string, label: string, cls = '') =>
  button(key, icon(name), 'circle ' + cls, label);
export function languages() {
  return `<div class="langs" role="group" aria-label="${l('Język', 'Language')}">${['pl', 'en'].map((code) => button('lang:' + code, code.toUpperCase(), '', code === 'pl' ? 'Polski' : 'English', `lang="${code}" aria-pressed="${lang === code}"`)).join('')}</div>`;
}
export const actIcons: Record<string, string> = {
  hunt: 'search',
  show: 'medal',
  meal: 'meal',
  rest: 'moon',
  sleep: 'moon',
  wash: 'wash',
  pet: 'pet',
  train: 'star',
  fetch: 'ball',
  dig: 'dig',
  race: 'cup',
  track: 'search',
  swim: 'water',
  vet: 'vet',
  work: 'work',
  volunteer: 'friend',
  social: 'people',
  sniff: 'search',
  play: 'ball',
  bark: 'sound',
  walk: 'walk',
  idle: 'smile',
  garden: 'flower',
  delivery: 'pack',
  treat: 'treat',
};
export const hex = (c: number) => '#' + c.toString(16).padStart(6, '0');
export const tip = (text: string) => `<p class="tip">${text}</p>`;
export const header = (name: string, title: string, back = false) =>
  `<header>${back ? circle('back', 'left', l('Wstecz', 'Back')) : icon(name)}<h2 id="heading">${title}</h2>${circle('close', 'close', l('Zamknij', 'Close'))}</header>`;
export const percent = (n: number, c: string) =>
  `<i class="meter"><i style="width:${n}%;background:${c}"></i></i>`;
