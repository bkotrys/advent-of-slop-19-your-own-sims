import './style.css';
import { openSled, steerSled, runAction } from './winter/run.ts';
import { changeImage } from './display.ts';
import { atHome, craft, hobbyKey, touchHobby, lensHeight } from './hobbies/play.ts';
import { invite as inviteNeighbor, endWalk, bringAlong } from './visits.ts';
import { visitPanel } from './visit-hud.ts';
import { FamilyBook, homes, type FamilySlot, type SaveStatus } from './families.ts';
import { familyPanel, managePanel, confirmPanel } from './family-hud.ts';
import { tryOn, checkout, styleNames, closet } from './rooms/wardrobe.ts';
import { fold, shelves } from './rooms/orders.ts';
import { brushHere } from './rooms/foster-hud.ts';
import { invite, sweep, pour, chooseToy, toss, askHome, moveIn, pageDog } from './rooms/foster.ts';
import { tend } from './rooms/exam.ts';
import {
  enterRequest,
  chooseMember,
  exitRoom,
  syncPack,
  walkInside,
  closestStation,
} from './rooms/inside.ts';
import { hasDoor } from './rooms/layout.ts';
import {
  startJob,
  standDown,
  approach,
  finishRecipe,
  menuIds,
  servings,
  serviceBusy,
} from './rooms/service.ts';

import { album, postcard } from './album-hud.ts';
import { passport, pointSpot } from './outings/hud.ts';
import { eventKey, eventInput } from './activities/play.ts';
import { beginOuting, chooseLanding, pointAt, suggest } from './outings/play.ts';
import { exit as mazeExit } from './outings/hike.ts';
import { flightHeight } from './outings/balloon.ts';
import { survey, livePanel } from './radar.ts';
import { mapPanel, nextPlace, focusPlace, updateDestination, mapSearch } from './cartography.ts';
import { chooseTarget, comeBack, guide as guideSwim } from './swim.ts';
import './creator.css';
import { type Life, Life as World, dog, actions, type Act } from './life.ts';
import { pt, clamp, distance, decor, fixtures, places, type Point, type Decor } from './town.ts';
import { $, read, write, tr, l, button, icon, esc, header, tip, lang, setLanguage } from './common.ts';
import { Creation, menu, guide } from './start.ts';
import { care, placePanel, details, market, pausePanel, journal, decorator } from './panels.ts';
import { Photo } from './photos.ts';
import { buildHud, hud, gamepad, placing, project, photoTools, togglePanel } from './hud.ts';
import { phrases } from './activities/melody.ts';
import { Sound } from './sound.ts';
import { tracks } from './audio/synth.ts';
import type { View } from './view.ts';
import type { Turntable } from './turntable.ts';
import './mobile.css';
const dialog = $<HTMLDialogElement>('dialog'),
  canvas = $<HTMLCanvasElement>('scene');
const audio = new Sound(),
  keys = new Set<string>();
let photo: Photo | undefined;
const book = new FamilyBook({ read, write });
let selected = book.last(),
  pending = selected;
let directory: FamilySlot[] = [];
let saved = selected.game,
  game: Life | undefined,
  view: View | undefined;
let creator = new Creation(),
  page = '',
  arg = 0,
  history: { page: string; arg: number }[] = [];
let listMap = false;
let sheet: ReturnType<typeof survey> | undefined;
let speed = 1,
  previous = 0,
  uiTime = 0,
  saveTime = 0,
  loading = false,
  dirty = false;
let noticeTimer = 0,
  saveFailed = false,
  preview: Decor | undefined,
  moving = -1;
const pointers = new Map<number, Point>();
function language() {
  document.documentElement.lang = lang;
  document.querySelector<HTMLElement>('advent-badge')!.lang = lang;
  const desc = l(
    'Załóż psią rodzinę, steruj opiekunem i psami, poznaj sąsiadów i odkrywaj miasteczko w grze 3D.',
    'Create your dog family, play as the human or any dog, make friends and explore a 3D town.',
  );
  document.title = l('Psia Przystań', 'Paw Haven') + ' · Your own Sims';
  document.querySelector<HTMLMetaElement>('meta[name=description]')!.content = desc;
  document.querySelector<HTMLMetaElement>('meta[property="og:title"]')!.content = document.title;
  document.querySelector<HTMLMetaElement>('meta[property="og:description"]')!.content = desc;
  if (!game) menu(saved, audio.on);
  else {
    buildHud(game);
    hud(game, speed, false);
    if (preview) placing(game, preview, moving);
  }
}
language();
let booth: Turntable | undefined;
async function showModel() {
  const host = $('turntable');
  if (!host) return;
  const adopt = page === 'adopt';
  try {
    if (!booth) {
      const module = await import('./turntable.ts');
      if (!host.isConnected || !dialog.open) return;
      booth ??= new module.Turntable();
    }
    booth.display(host, creator.preview(adopt));
  } catch (e) {
    // Leave the illustrated portrait and all family controls available.
    console.warn(e);
  }
}
async function familyPhotos() {
  const nodes = Array.from(dialog.querySelectorAll<HTMLElement>('[data-family],[data-neighbor]'));
  if (!nodes.length) return;
  try {
    const module = await import('./turntable.ts');
    for (const node of nodes) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      if (!node.isConnected || !dialog.open) return;
      if (node.dataset.neighbor && game) {
        const id = Number(node.dataset.neighbor);
        const together = game.s.contacts?.[id]?.completed;
        booth ??= new module.Turntable();
        booth.portrait(node, new Photo(game, id + (together ? 100 : 200)), id % 2 ? 2 : 1);
        continue;
      }
      const slot = directory[Number(node.dataset.family)];
      if (!slot) continue;
      const family = node.dataset.old === '1' ? slot.backup : slot.game;
      if (!family) continue;
      booth ??= new module.Turntable();
      booth.portrait(node, new Photo(family, 0), slot.id + 1);
    }
  } catch (e) {
    console.warn(e);
  }
}
function drawPanel() {
  let html = '',
    wide = false;
  const g = game!;
  switch (page) {
    case 'help':
      html = guide();
      break;
    case 'create':
      html = creator.render();
      wide = true;
      break;
    case 'adopt':
      html = creator.render(true);
      break;
    case 'settings':
      html = pausePanel(game || null, audio.on, audio.levels, saveFailed);
      break;
    case 'album':
      html = album(g);
      break;
    case 'postcard':
      html = postcard(g, arg);
      break;
    case 'passport':
      html = passport(g);
      break;
    case 'survey':
      html = livePanel(g);
      break;
    case 'map':
      html = mapPanel(g, arg, listMap);
      wide = true;
      break;
    case 'place':
      html = placePanel(g);
      break;
    case 'profile':
      html = details(g, arg);
      break;
    case 'care':
      html = care(g);
      break;
    case 'tea':
      html =
        header('pie', l('Podwieczorek', 'Afternoon snack')) +
        `<div class="body">${tip(l('Szarlotka dla opiekuna, psie ciasteczka i świeża woda dla psów. Cała rodzina znów będzie najedzona.', 'Apple pie for you, dog biscuits and fresh water for your dogs. Everyone will be full.'))}</div><footer>${button('picnic', icon('food') + l('Zamów · 14 monet', 'Order · 14 coins'), 'primary')}</footer>`;
      break;
    case 'market':
      html = market(g);
      break;
    case 'decor':
      html = decorator(g);
      wide = true;
      break;
    case 'journal':
      html = journal(g, arg);
      break;
    case 'neighbor':
      html = visitPanel(g, arg);
      wide = true;
      break;
    case 'families':
      html = familyPanel(directory, selected.id);
      wide = true;
      break;
    case 'manage':
      html = managePanel(directory[arg]!);
      break;
    case 'replace':
    case 'recover':
      html = confirmPanel(directory[arg]!, page === 'recover');
      break;
    case 'error':
      html =
        header('warning', l('Nie udało się uruchomić gry', 'Couldn’t load the game')) +
        `<div class="body">${tip(l('Sprawdź połączenie i obsługę WebGL 2 w przeglądarce.', 'Check your connection and WebGL 2 support in your browser.'))}</div>`;
      break;
  }
  dialog.classList.toggle('wide', wide);
  dialog.classList.toggle('havenMap', page === 'map');
  dialog.classList.toggle('surveyPanel', page === 'survey');
  dialog.innerHTML = html;
  if (page === 'map') mapSearch(dialog);
  if (page === 'settings') {
    for (const channel of tracks) {
      const f = $<HTMLInputElement>('level-' + channel);
      f.oninput = () => {
        audio.set(channel, f.valueAsNumber, true);
        const value = audio.levels[channel] + '%';
        $('value-' + channel).textContent = value;
        f.setAttribute('aria-valuetext', value);
        const b = dialog.querySelector<HTMLButtonElement>('[data-do="' + channel + '"]')!;
        b.setAttribute('aria-pressed', String(audio.levels[channel] > 0));
      };
    }
  }
  sheet =
    page === 'survey'
      ? survey(g, (p, instant) => {
          if (g.s.outing?.kind === 'balloon') {
            chooseLanding(g, p);
            close();
            save();
            return;
          }
          const inside = !!g.s.room;
          g.navigate(p, instant);
          if (inside) setMode();
          view?.follow();
          dirty = true;
          save();
          handleNews(g);
          if (instant) audio.play('bell');
        })
      : undefined;
  const drafting = page === 'create' || page === 'adopt';
  dialog.classList.toggle('draft', drafting);
  if (drafting) {
    void showModel();
    for (const id of ['lifeStage', 'trait']) {
      $(id).onchange = () => {
        creator.sync();
        redraw();
        $(id).focus({ preventScroll: true });
      };
    }
    for (const id of ['humanName', 'dogName']) {
      const input = $<HTMLInputElement>(id);
      if (input)
        input.oninput = () => {
          if (id === (creator.mode === 1 ? 'humanName' : 'dogName') && creator.mode !== 2)
            $('modelName').textContent = input.value;
        };
    }
  } else {
    booth?.hide();
    if (['families', 'manage', 'recover', 'replace', 'neighbor'].includes(page)) void familyPhotos();
  }
}
function show(next: string, n = 0, replace = false) {
  togglePanel();
  if (page && !replace) history.push({ page, arg });
  if (next === 'map' && page !== 'map') listMap = false;
  page = next;
  arg = n;
  keys.clear();
  pointers.clear();
  drawPanel();
  if (!dialog.open) dialog.showModal();
  sheet?.update(true);
  dialog.scrollTop = 0;
  if (page === 'map') focusPlace(dialog, arg);
  else dialog.querySelector<HTMLButtonElement>('header button')?.focus({ preventScroll: true });
}
function redraw() {
  const scroll = dialog.scrollTop;
  drawPanel();
  dialog.scrollTop = scroll;
}
function close(all = true) {
  if (!all && history.length) {
    const prior = history.pop()!;
    show(prior.page, prior.arg, true);
    return;
  }
  booth?.hide();
  dialog.close();
  history = [];
  page = '';
  sheet = undefined;
  keys.clear();
  previous = performance.now();
  dirty = true;
  uiTime = 0;
}
function notify(text: string, symbol = 'star') {
  const el = $('notice');
  const important = symbol === 'save' || symbol === 'warning';
  if (!el.hidden && el.dataset.priority === 'save' && !important) return;
  el.dataset.priority = important ? 'save' : '';
  el.innerHTML = icon(symbol) + `<span>${esc(text)}</span>`;
  el.hidden = false;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => (el.hidden = true), important ? 5200 : 3200);
}
function message(text: string) {
  if (!page) {
    notify(text, 'bell');
    return;
  }
  let msg = dialog.querySelector('.inlineNotice');
  if (!msg) {
    msg = document.createElement('p');
    msg.className = 'inlineNotice';
    dialog.querySelector('header')?.after(msg);
  }
  msg.textContent = text;
  dialog.scrollTop = 0;
}
function handleNews(g: Life) {
  if (g.s.outing?.kind === 'event') {
    const notes = phrases(g.s.outing);
    if (notes) for (const note of notes) audio.perform(note);
  }
  if (!g.news.length) return;
  const list = g.news.splice(0);
  const last = list.at(-1)!;
  const source = g.s.family[last.who];
  audio.play(last.sound, source?.portrait, source?.age);
  if (page === 'survey' || g.s.outing?.kind === 'event' || g.s.hobby || g.s.sled) return;
  if (g.s.room && (g.s.room.working || g.s.room.report || g.s.room.last || g.s.room.welcome > 2.65) && !page)
    return;
  if (page) {
    message(tr(last.msg));
    return;
  }
  const visible = list.filter(
    (q) =>
      q.sound !== 'click' &&
      q.msg !== places[g.here]!.name &&
      !(g.round && ['jump', 'happy', 'water'].includes(q.sound)),
  );
  if (visible.length) {
    const n = visible.at(-1)!;
    notify(
      visible
        .slice(-2)
        .map((item) => tr(item.msg))
        .join('  ·  '),
      n.symbol,
    );
  }
  uiTime = 0;
}
function savedStatus(result: SaveStatus) {
  saveTime = 0;
  if (result === 'saved') {
    saveFailed = false;
    return;
  }
  if (result === 'moved') {
    saveFailed = false;
    notify(
      l(
        'Nowszy zapis w innej karcie. Ta rodzina ma teraz osobny dom.',
        'A newer save exists in another tab. This family now has a separate home.',
      ),
      'save',
    );
    return;
  }
  if (!saveFailed) {
    notify(
      result === 'conflict'
        ? l(
            'Inna karta zapisała grę. Ten postęp zostanie tylko w tej karcie.',
            'Another tab saved this game. Changes here will only last in this tab.',
          )
        : l('Zapis dostępny tylko do zamknięcia strony.', 'Progress only lasts until you close this tab.'),
      'warning',
    );
    saveFailed = true;
  }
}
function save() {
  if (!game) return;
  savedStatus(book.save(game));
}
function familyMenu() {
  if (game) exit();
  directory = homes.map((i) => book.slot(i));
  show('families');
}
async function start(g: Life, from: FamilySlot) {
  if (loading) return;
  loading = true;
  const trigger = dialog.open ? dialog.querySelector('footer .primary') : $('titles').querySelector('.big');
  if (trigger) trigger.textContent = l('Wczytywanie…', 'Loading…');
  // Hidden tabs suspend animation frames. Let the browser paint the label and
  // start loading the scene without waiting for a visible animation tick.
  await new Promise((resolve) => window.setTimeout(resolve, 0));
  try {
    if (!view) {
      const module = await import('./view.ts');
      view = new module.View(canvas);
    }
    view.reset();
    view.draw(g, 0.01);
  } catch (error) {
    console.error(error);
    loading = false;
    menu(saved, audio.on);
    show('error');
    return;
  }
  loading = false;
  game = g;
  speed = 1;
  preview = undefined;
  $('play').hidden = false;
  $('menu').hidden = true;
  $('notice').hidden = true;
  close();
  buildHud(g);
  setMode();
  hud(g, speed, false);
  audio.play('start');
  saveFailed = false;
  const result = book.begin(from, g);
  savedStatus(result);
  directory = [];
  if (from.recovered && result === 'saved')
    notify(l('Gra odzyskana z kopii.', 'Recovered your game from backup.'), 'save');
  else if (
    result === 'saved' &&
    !g.s.wish &&
    !g.s.room &&
    !g.round &&
    !g.s.count.pet &&
    !g.s.task &&
    g.s.travel < 0
  )
    notify(
      l(
        'Kliknij ziemię, by iść. Wybierz serce, by przytulić psa.',
        'Tap the ground to move. Choose the heart to cuddle your dog.',
      ),
      'paw',
    );
}
function exit() {
  if (game?.round && !game.s.outing) game.cancel();
  save();
  game = undefined;
  selected = book.last();
  saved = selected.game;
  close();
  $('play').hidden = true;
  $('menu').hidden = false;
  menu(saved, audio.on);
}
function select(i: number) {
  if (!game) return;
  close();
  if (game.s.room) chooseMember(game, i);
  else game.select(i);
  view?.follow();
  audio.play(i ? 'woof' : 'click', game.active.portrait, game.active.age);
}
function action(act: Act, other = -1, where?: Point) {
  const g = game!;
  close();
  view!.follow();
  $('notice').hidden = true;
  if (
    hasDoor(g.here) &&
    ((g.here === 7 && act === 'work') ||
      (g.here === 6 && act === 'volunteer') ||
      (g.here === 3 && act === 'vet'))
  ) {
    const first = act === 'work' ? 'coffee' : act === 'vet' ? 'exam' : 'bed0';
    if (g.s.room) approach(g, first);
    else enterRequest(g, first);
    save();
    return;
  }
  if (g.s.room) exitRoom(g);
  if (g.begin(act, other, where)) {
    const j = g.s.task;
    if (j && distance(g.active, j.to) > 8)
      notify(l('W drodze', 'On the way') + ' · ' + tr(actions[act]), 'walk');
  }
  handleNews(g);
}
function setMode() {
  if (photo) return;
  $('hud').hidden = !!game?.round || !!preview || !!game?.s.room;
  $('pins').hidden = $('hud').hidden;
  $('arrange').hidden = !preview;
  if (preview) placing(game!, preview, moving);
  gamepad(game!);
  dirty = true;
  uiTime = 0;
}
function arrange(kind: number, index = -1) {
  const g = game!,
    s = g.s;
  if (index < 0 && s.cash < decor[kind]!.price) {
    message(l('Za mało monet. Zarób w kawiarni.', 'Earn more coins at the café.'));
    return;
  }
  close();
  moving = index;
  $('notice').hidden = true;
  preview = index < 0 ? { kind, rot: 0, tint: 0, x: 0, z: 2 } : { ...s.furnishings[index]! };
  view!.centerAt(pt(0, 1.3));
  setMode();
}
function finishPlacement() {
  preview = undefined;
  moving = -1;
  view!.follow();
  setMode();
  save();
}
function buy(type: string, n: number) {
  const g = game!,
    s = g.s;
  const cost = type === 'buy' ? (n === 0 ? 14 : 12) : type === 'collar' ? 15 : 10;
  if ((type === 'collar' && g.pup.tint === n + 1) || (type === 'outfit' && g.human.tint === n)) return;
  if (g.pay(cost)) {
    if (type === 'buy') {
      if (n === 0) s.food += 5;
      else s.snacks += 5;
    }
    if (type === 'collar') g.pup.tint = n + 1;
    if (type === 'outfit') g.human.tint = n;
    syncPack(g);
    audio.play('coin');
    save();
    redraw();
    dirty = true;
  } else handleNews(g);
}
function cameraMode(index: number) {
  const g = game!;
  close();
  pointers.clear();
  photo = index >= 0 ? new Photo(g, index, photo) : undefined;
  $('hud').hidden = $('pins').hidden = $('minigame').hidden = !!photo;
  $('notice').hidden = true;
  view!.portrait(photo);
  if (photo) photoTools(g, photo);
  else {
    $('gamepad').replaceChildren();
    setMode();
  }
}
function picture() {
  if (!photo || !view || !game) return;
  const link = document.createElement('a');
  link.download = 'paw-haven.png';
  try {
    link.href = view.exportPicture(game);
    link.click();
    notify(l('Zdjęcie gotowe', 'Photo ready'), 'camera');
  } catch {
    notify(l('Nie udało się zapisać zdjęcia', 'Could not save your photo'), 'warning');
  }
}
function command(key: string) {
  if (loading) return;
  audio.start();
  const [cmd, value] = key.split(':'),
    n = Number(value) || 0;
  const g = game!,
    s = g?.s;
  if (key !== 'jump' && cmd !== 'guess' && cmd !== 'field') audio.play('click');
  if (cmd === 'tools' || cmd === 'squad') {
    togglePanel(cmd);
    return;
  }
  if (cmd !== 'zoom' && cmd !== 'rotate' && cmd !== 'follow') togglePanel();
  switch (cmd) {
    case 'lang':
      $('notice').hidden = true;
      setLanguage(value === 'en' ? 'en' : 'pl');
      language();
      if (page) redraw();
      break;
    case 'image': {
      changeImage(value);
      if (value !== 'close') view?.resize();
      dirty = true;
      redraw();
      dialog.querySelector<HTMLButtonElement>('[data-do="' + key + '"]')?.focus({ preventScroll: true });
      break;
    }
    case 'sound':
      audio.toggle();
      if (page) redraw();
      else menu(saved, audio.on);
      break;
    case 'music':
    case 'effects':
    case 'nature':
      audio.mute(cmd);
      redraw();
      dialog.querySelector<HTMLButtonElement>('[data-do="' + cmd + '"]')?.focus({ preventScroll: true });
      break;
    case 'full':
      if (document.fullscreenElement) void document.exitFullscreen();
      else if (document.fullscreenEnabled) void document.documentElement.requestFullscreen().catch(() => {});
      else
        message(
          l('Pełny ekran niedostępny w tej przeglądarce.', 'Full screen is unavailable in this browser.'),
        );
      break;
    case 'close':
      close(page === 'album' || page === 'postcard');
      break;
    case 'back':
      close(false);
      break;
    case 'new':
      if (saved) {
        familyMenu();
        break;
      }
      pending = selected;
      creator = new Creation();
      show('create', 0, true);
      break;
    case 'families':
      familyMenu();
      break;
    case 'vacant':
    case 'make':
      if (!directory[n] || (cmd === 'vacant' && directory[n]!.game)) break;
      pending = directory[n]!;
      creator = new Creation();
      if (cmd === 'make') {
        close(false);
        close(false);
      }
      show('create');
      break;
    case 'family':
    case 'rollBack': {
      const entry = directory[n];
      if (!entry) break;
      const family = cmd === 'rollBack' ? entry.backup : entry.game;
      if (family) void start(family, entry);
      break;
    }
    case 'manage':
    case 'replace':
    case 'recover':
      if (directory[n]?.game && (cmd !== 'recover' || directory[n]?.backup)) show(cmd, n);
      break;
    case 'spinModel':
      booth?.turn((n * Math.PI) / 6);
      break;
    case 'wrap':
    case 'fur':
    case 'viewModel':
    case 'person':
    case 'breed':
    case 'tint':
    case 'morepet':
    case 'include':
      creator.choose(cmd, n, page === 'adopt');
      redraw();
      if (cmd === 'viewModel') dialog.scrollTop = 0;
      break;
    case 'continue':
      selected = book.slot(selected.id);
      if (selected.game) void start(selected.game, selected);
      else familyMenu();
      break;
    case 'create':
      void start(new World(creator.create()), pending);
      break;
    case 'pause':
    case 'settings':
      show('settings');
      break;
    case 'leave':
      exit();
      break;
    case 'help':
    case 'place':
    case 'tea':
    case 'care':
    case 'decor':
    case 'market':
    case 'passport':
    case 'album':
    case 'postcard':
    case 'neighbor':
    case 'profile':
      show(cmd, n);
      break;
    case 'journal':
      show('journal', n, page === 'journal');
      break;
    case 'wallet':
      show('journal', 2);
      break;
    case 'current':
      show('profile', s.active);
      break;
    case 'select':
      select(n);
      break;
    case 'speed':
      speed = speed === 1 ? 2 : speed === 2 ? 4 : 1;
      break;
    case 'survey':
      show('survey', 0, page === 'map');
      break;
    case 'returnPlay':
      close();
      break;
    case 'locate':
    case 'closer':
    case 'farther':
    case 'entire':
    case 'onfoot':
    case 'express':
    case 'labels':
    case 'stoptrip':
      sheet?.action(cmd);
      save();
      break;
    case 'map':
      show('map', g.here, page === 'survey');
      break;
    case 'listmap':
      listMap = !listMap;
      show('map', arg, true);
      break;
    case 'dest':
      if (page === 'map') {
        arg = n;
        updateDestination(g, dialog, arg);
      } else show('map', n);
      break;
    case 'goto':
    case 'walkto':
      close();
      $('notice').hidden = true;
      g.travel(n, cmd === 'goto');
      view!.follow();
      save();
      break;
    case 'stroll':
      if (inviteNeighbor(g, n)) {
        close();
        view?.follow();
        save();
        handleNews(g);
      }
      break;
    case 'joinMe':
      close();
      bringAlong(g, true);
      save();
      break;
    case 'partWays':
      endWalk(g);
      close();
      save();
      break;
    case 'hello':
      action('social', n);
      break;
    case 'respond':
      if (s.wish?.ready) {
        close();
        view?.follow();
        g.respond();
        handleNews(g);
        save();
      }
      break;
    case 'playmate':
      action('play', n);
      break;
    case 'act':
      action(value as Act);
      break;
    case 'checkup':
      select(n);
      action('vet');
      break;
    case 'enter':
      close();
      view?.follow();
      $('notice').hidden = true;
      enterRequest(g);
      save();
      break;
    case 'leaveRoom':
      close();
      keys.clear();
      pointers.clear();
      exitRoom(g);
      view?.follow();
      save();
      break;
    case 'insideSelect':
      chooseMember(g, n);
      break;
    case 'insideZoom':
      if (s.room) {
        s.room.zoomed = false;
        s.room.zoom = clamp(s.room.zoom * (n > 0 ? 1.237 : 1 / 1.237), 0.862, 2.369);
      }
      break;
    case 'roomFrame':
      if (s.room) {
        s.room.zoomed = !s.room.zoomed;
        s.room.zoom = 1;
      }
      break;
    case 'station':
      if (value) approach(g, value);
      break;
    case 'job':
      close();
      if (value) startJob(g, value);
      save();
      break;
    case 'greetHost':
      if (s.room) {
        const id = ({ 7: 'barista', 3: 'doctor', 5: 'clerk', 6: 'host' } as const)[s.room.place];
        approach(g, id);
      }
      break;
    case 'finishJob':
      if (s.room) standDown(g);
      keys.clear();
      save();
      break;
    case 'dish':
      finishRecipe(g);
      save();
      break;
    case 'fabric':
    case 'wrap':
    case 'look':
    case 'fitPose':
    case 'original':
    case 'twirl':
      if (s.room) tryOn(g, cmd, n);
      break;
    case 'saveFit':
      if (s.room) checkout(g);
      save();
      break;
    case 'fold':
      if (s.room) fold(g, value === undefined ? -1 : n);
      break;
    case 'familyAds':
      show('place');
      break;
    case 'candidates':
      if (s.room) pageDog(g, n);
      break;
    case 'invite':
      if (s.room) invite(g);
      break;
    case 'sweep':
      if (s.room) sweep(g, value === undefined ? -1 : n);
      break;
    case 'pour':
      if (s.room) pour(g);
      break;
    case 'toy':
      if (s.room) chooseToy(g, n);
      break;
    case 'toss':
      if (s.room) toss(g);
      break;
    case 'caregiver':
      askHome(g, value === undefined ? undefined : n);
      break;
    case 'welcome':
      moveIn(g);
      save();
      break;
    case 'tend':
      if (s.room) {
        tend(g, value === undefined ? -1 : n);
        save();
      }
      break;
    case 'patients':
      if (s.room?.report) standDown(g);
      show('place');
      break;
    case 'homeMeal':
      g.cancel();
      select(0);
      action('meal');
      break;
    case 'sled':
      if (openSled(g)) {
        close();
        keys.clear();
        view?.follow();
        $('notice').hidden = true;
        save();
      }
      break;
    case 'mush': {
      const [cmd, id] = value!.split('/');
      if (runAction(g, cmd!, id ? Number(id) : -1)) save();
      break;
    }
    case 'hobby':
      if (atHome(g, value ?? '')) {
        close();
        view?.follow();
        keys.clear();
        $('notice').hidden = true;
        save();
      }
      break;
    case 'craft': {
      const [action, index] = value!.split('/');
      if (craft(g, action!, index === undefined ? -1 : Number(index))) save();
      break;
    }
    case 'outing':
      close();
      if (beginOuting(g, value ?? '')) {
        view?.follow();
        keys.clear();
        $('notice').hidden = true;
        save();
      }
      break;
    case 'again':
      if (s.outing?.kind === 'event' && s.outing.result) {
        g.cancel();
        beginOuting(g, 'event');
        keys.clear();
        save();
      }
      break;
    case 'field': {
      const [action, index] = value!.split('/');
      eventInput(g, action!, index === undefined ? -1 : Number(index));
      break;
    }
    case 'land':
      chooseLanding(g);
      break;
    case 'sniffNext':
      suggest(g);
      break;
    case 'findspot': {
      const h = g.s.outing;
      if (h?.kind === 'hike') pointAt(g, h.spots[n] ?? mazeExit);
      break;
    }
    case 'cancel':
      g.cancel();
      keys.clear();
      pointers.clear();
      save();
      setMode();
      break;
    case 'shot':
      cameraMode(n);
      break;
    case 'endphoto':
      cameraMode(-1);
      break;
    case 'pTurn':
      photo!.yaw += (n * Math.PI) / 6;
      break;
    case 'pZoom':
      photo!.magnify(n > 0 ? 1.18 : 1 / 1.18);
      break;
    case 'pReset':
      photo!.reset();
      break;
    case 'pSet':
      photo!.set = n;
      for (const b of document.querySelectorAll('.photoSets button')) {
        b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.do === key));
      }
      break;
    case 'download':
      picture();
      break;
    case 'neckwear':
      g.pup.neckwear = n === 1 ? 1 : 0;
      syncPack(g);
      save();
      redraw();
      dirty = true;
      break;
    case 'wear':
      if (closet(s, n) && styleNames[n]) {
        g.pup.accessory = n;
        save();
        redraw();
        message(tr(styleNames[n]!));
        syncPack(g);
        dirty = true;
      }
      break;
    case 'scent': {
      const clue = g.scent;
      if (!dog(g.active)) select(s.buddy);
      if (g.scent && distance(g.scent, g.active) <= g.range) action('hunt');
      else if (clue) {
        view?.follow();
        g.walk(clue);
        audio.play('woof', g.active.portrait, g.active.age);
        notify(tr(g.story!.goal), 'search');
      } else show('journal', 3);
      break;
    }
    case 'assistSwim':
      if (g.dip) guideSwim(g.dip);
      break;
    case 'toDock':
      if (g.dip) comeBack(g.dip);
      break;
    case 'jump':
      g.input();
      break;
    case 'guess':
      g.input(n);
      break;
    case 'collar':
    case 'outfit':
    case 'buy':
      buy(cmd, n);
      break;
    case 'picnic':
      if (g.pay(14)) {
        for (const f of s.family) {
          f.food = 100;
          f.joy = clamp(f.joy + 18);
        }
        close();
        syncPack(g);
        save();
        audio.play('happy');
        notify(l('Cała rodzina najedzona!', 'Everyone is full!'), 'food');
      }
      break;
    case 'newdog':
      if (s.family.length >= 5) {
        message(
          l(
            'W domu są już cztery psy. Możesz zostać wolontariuszem.',
            'Your home has four dogs. You can still volunteer.',
          ),
        );
        break;
      }
      creator = new Creation();
      creator.breed = Math.max(
        0,
        Array.from({ length: 8 }, (_, k) => k).find((k) => !s.family.some((f) => f.portrait === k)) ?? 0,
      );
      show('adopt');
      break;
    case 'adopt':
      creator.sync();
      if (
        g.adopt(
          creator.names[creator.breed]!,
          creator.breed,
          creator.traits[creator.breed],
          creator.choice(creator.breed),
        )
      ) {
        close();
        view!.follow();
        save();
      }
      break;
    case 'rotate':
      view!.turn(n);
      break;
    case 'zoom':
      view!.magnify(n > 0 ? 1.26 : 1 / 1.26);
      break;
    case 'follow':
      view!.follow();
      break;
    case 'floor':
      s.floor = n;
      redraw();
      save();
      dirty = true;
      break;
    case 'placeitem':
      arrange(n);
      break;
    case 'moveitem':
      arrange(s.furnishings[n]!.kind, n);
      break;
    case 'color':
      preview!.tint = n;
      setMode();
      break;
    case 'pivot':
      preview!.rot = (preview!.rot + 1) % 4;
      setMode();
      break;
    case 'sell':
      if (moving >= 0) g.sell(moving);
      finishPlacement();
      break;
    case 'abort':
      finishPlacement();
      break;
    case 'confirm':
      if (preview && g.place(preview, moving)) finishPlacement();
      break;
  }
  if (game) {
    setMode();
    handleNews(game);
  }
}
document.addEventListener('click', (e) => {
  if (e.target === $('hud')) togglePanel();
  const target = (e.target as Element).closest<HTMLElement>('[data-do]');
  if (target && !target.hasAttribute('disabled')) command(target.dataset.do!);
});
dialog.oncancel = (e) => {
  e.preventDefault();
  close(false);
};
dialog.onclick = (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(false);
};
function clickWorld(x: number, y: number) {
  const g = game!,
    v = view!,
    p = v.projectDown(x, y);
  if (preview) {
    preview.x = Math.round(p.x * 4) / 4;
    preview.z = Math.round(p.z * 4) / 4;
    setMode();
    return;
  }
  if (g.s.room) {
    const r = g.s.room;
    if (r.working?.kind === 'foster' && r.working.stage === 'play') {
      toss(g, p);
      return;
    }
    if (r.working?.kind === 'foster' && r.working.stage === 'brush') {
      brushHere(g, v, x, y);
      return;
    }
    if (serviceBusy(r)) return;
    const id = v.pickRoom(x, y);
    if (id) {
      command('station:' + id);
      return;
    }
    if (!r.working) {
      const k = r.pack.findIndex((a) => {
        const m = v.screen(a, dog(a) ? 0.679 : 1.55);
        return Math.hypot(m.x - x, m.y - y) < 31;
      });
      if (k >= 0) {
        command('insideSelect:' + k);
        return;
      }
    }
    walkInside(g, p);
    return;
  }
  if (g.aiming) {
    g.throwBall(p);
    handleNews(g);
    return;
  }
  const under = (q: Point, height: number, r: number) => {
    const a = v.screen(q),
      b = v.screen(q, height);
    return Math.abs(a.x - x) < r && y >= b.y - r * 0.5 && y <= a.y + r * 0.5;
  };
  if (g.scent && g.story?.find && under(g.story.find, g.story.find.kind === 'hamper' ? 0.812 : 0.382, 25)) {
    command('scent');
    return;
  }
  const actor = g.s.family.findIndex((a) =>
    under(v.actorPosition(a), (dog(a) ? 1.45 : 2.4) + (a.rest?.item.top ?? 0), 22),
  );
  if (actor >= 0) {
    if (actor === g.s.active) show('profile', actor);
    else select(actor);
    return;
  }
  const resident = g.s.town.findIndex((a) => under(a, dog(a) ? 1.45 : 2.4, 24));
  if (resident >= 0) {
    show('neighbor', resident);
    return;
  }
  const hit = v.pickProp(x, y, g.here);
  if (hit) {
    const type = hit.type;
    if (type === 'building') {
      command('enter');
      return;
    }
    if (type === 'stand') show('market');
    else if (type === 'kennel' && g.s.family.length < 5) command('newdog');
    else if (type === 'ball') action('fetch');
    else if (type === 'tub') action('wash');
    else if (type === 'garden') command('hobby:garden');
    else if (type === 'shelf') show('journal');
    else if (type === 'desk' || type === 'table') show('decor');
    else if (type === 'kitchen') command('hobby:bake');
    else if (type === 'bowl') {
      if (!g.s.active) select(g.s.buddy);
      action('meal');
    } else if (['sofa', 'chair', 'cushion', 'kennelyard', 'bench', 'log'].includes(type)) {
      if ((type === 'cushion' || type === 'kennelyard') && !g.s.active) select(g.s.buddy);
      action('rest', -1, pt(hit.x, hit.z));
    } else show('place');
    return;
  }
  // Give the smallest toys a touch-sized safety margin on phones.
  for (const piece of g.s.furnishings) {
    if (piece.kind === 7 && under(piece, 0.54, 16)) {
      action('fetch');
      return;
    }
  }
  for (const f of fixtures) {
    if (f.place !== g.here) continue;
    if (f.type === 'bowl' && under(f, 0.363, 17)) {
      if (!g.s.active) select(g.s.buddy);
      action('meal');
      return;
    }
    if (
      (f.type === 'pond' && Math.abs(p.x - f.x) < 7 && Math.abs(p.z - f.z) < 4.5) ||
      (['hurdle', 'tent', 'fountain'].includes(f.type) && under(f, 1.86, 39))
    ) {
      show('place');
      return;
    }
  }
  view!.follow();
  g.walk(p);
  audio.play('click');
}
function guideOuting(e: PointerEvent, drag = false) {
  const g = game!;
  const o = g.s.outing!;
  if (o.kind === 'event' && o.game.kind === 'stargaze') {
    const lens = $('skyLens')?.getBoundingClientRect();
    if (lens?.width)
      pointAt(
        g,
        pt(((e.clientX - lens.x) * 2) / lens.width - 1, ((e.clientY - lens.y) * 2) / lens.height - 1),
        drag,
      );
    return;
  }
  const q = view!.projectDown(e.clientX, e.clientY, o.kind === 'balloon' ? flightHeight(o) : 0.087);
  pointAt(g, pointSpot(g, q), drag);
}
document.addEventListener('pointermove', (e) => {
  if (!page && game?.s.room?.working?.kind === 'foster' && view && e.buttons === 1 && pointers.size < 2)
    brushHere(game, view, e.clientX, e.clientY);
});
let dragged = false;
canvas.onpointerdown = (e) => {
  if (
    !game ||
    (game.round && !game.dip && !game.s.outing && !game.s.hobby && !game.s.sled) ||
    page ||
    e.button !== 0
  )
    return;
  if (!pointers.size) dragged = false;
  pointers.set(e.pointerId, pt(e.clientX, e.clientY));
  canvas.setPointerCapture(e.pointerId);
  if (game.s.sled) {
    dragged = true;
    steerSled(game.s.sled, e.clientX / innerWidth);
    return;
  }
  if (game.s.hobby && view) {
    dragged = true;
    if (touchHobby(game, view.projectDown(e.clientX, e.clientY, lensHeight(game)))) save();
    return;
  }
  if (game.s.outing && view) {
    dragged = true;
    guideOuting(e);
    return;
  }
  if (game.dip && view) {
    dragged = true;
    chooseTarget(game.dip, view.projectDown(e.clientX, e.clientY, 0.386));
  }
};
canvas.onpointermove = (e) => {
  if (game?.aiming && view && !photo && !page) {
    view.props.aim = view.projectDown(e.clientX, e.clientY);
    if (pointers.size < 2) return;
  }
  const q = pointers.get(e.pointerId);
  if (!q || !view) return;
  if (game?.s.sled) {
    steerSled(game.s.sled, e.clientX / innerWidth);
    return;
  }
  if (game?.s.hobby) {
    const p = pt(e.clientX, e.clientY);
    if (distance(q, p) > 3.8) {
      touchHobby(
        game,
        view.projectDown(p.x, p.z, lensHeight(game)),
        view.projectDown(q.x, q.z, lensHeight(game)),
      );
      pointers.set(e.pointerId, p);
    }
    return;
  }
  if (game?.s.outing) {
    const p = pt(e.clientX, e.clientY);
    if (distance(q, p) > 5.2) {
      guideOuting(e, true);
      pointers.set(e.pointerId, p);
    }
    return;
  }
  if (game?.dip) {
    if (distance(q, pt(e.clientX, e.clientY)) >= 4) {
      chooseTarget(game.dip, view.projectDown(e.clientX, e.clientY, 0.386));
      pointers.set(e.pointerId, pt(e.clientX, e.clientY));
    }
    return;
  }
  const next = pt(e.clientX, e.clientY);
  if (pointers.size >= 2) {
    const other = [...pointers.values()].find((p) => p !== q)!;
    if (distance(other, q) > 4) {
      const factor = distance(next, other) / distance(q, other);
      if (game?.s.room) {
        game.s.room.zoomed = false;
        game.s.room.zoom = clamp(game.s.room.zoom * factor, 0.824, 2.369);
      } else (photo ?? view).magnify(factor);
    }
    dragged = true;
  } else if (dragged || distance(q, next) > 6) {
    if (photo) photo.drag(next.x - q.x, next.z - q.z);
    else if (game?.s.room) {
      if (game.s.room.working?.kind === 'fit') tryOn(game, 'twirl', (next.x - q.x) * 0.019);
      else if (!serviceBusy(game.s.room)) walkInside(game, view.projectDown(e.clientX, e.clientY));
    } else view.panBy(next.x - q.x, next.z - q.z);
    dragged = true;
  } else return;
  pointers.set(e.pointerId, next);
};
canvas.onpointerup = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId);
  if (!dragged && !photo && !game?.round) clickWorld(e.clientX, e.clientY);
};
canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
canvas.onwheel = (e) => {
  e.preventDefault();
  if (!page && game?.s.room) {
    const r = game.s.room;
    r.zoomed = false;
    r.zoom = clamp(r.zoom * Math.exp(-clamp(e.deltaY, -125, 125) * 0.0022), 0.824, 2.369);
    return;
  }
  if (!page && !game?.round) (photo ?? view)?.magnify(Math.exp(-clamp(e.deltaY, -125, 125) * 0.0022));
};
let tabFocus = false;
document.addEventListener(
  'pointerdown',
  () => {
    tabFocus = false;
  },
  true,
);
document.onkeydown = (e) => {
  if (e.key === 'Escape' && !page && togglePanel()) {
    e.preventDefault();
    return;
  }
  if (e.key === 'Enter' && e.repeat && game && !e.isComposing) {
    e.preventDefault();
    return;
  }
  if (e.key !== 'Enter' && e.key !== 'Shift') tabFocus = e.key === 'Tab';
  if (game && page === 'survey' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const key = e.key.toLowerCase();
    if (e.repeat) return;
    const cmd = (
      { '+': 'closer', '=': 'closer', '-': 'farther', c: 'locate', '0': 'entire' } as Record<string, string>
    )[key];
    if (key === 'n') {
      e.preventDefault();
      close(false);
    } else if (key === 'm' && !game.round) {
      e.preventDefault();
      command('map');
    } else if (cmd) {
      e.preventDefault();
      sheet?.action(cmd);
    }
    return;
  }
  if (game && page === 'map' && !listMap && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const sel = nextPlace(arg, e.key);
    if (sel !== undefined) {
      e.preventDefault();
      arg = sel;
      updateDestination(game, dialog, arg);
    }
    if (!e.repeat && e.key.toLowerCase() === 'm') {
      e.preventDefault();
      close(false);
      return;
    }
    if (!e.repeat && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      command('survey');
      return;
    }
  }
  if (
    !game ||
    page ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    (e.target instanceof Element && e.target.closest('advent-badge,input'))
  )
    return;
  if (e.key === 'Enter' && !e.isComposing && !photo && !preview && !e.shiftKey) {
    if (tabFocus && e.target instanceof HTMLButtonElement) return;
    const action = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#play button[aria-keyshortcuts="Enter"]:not(:disabled)'),
    ).find((b) => b.getClientRects().length > 0);
    if (action) {
      e.preventDefault();
      if (e.repeat) return;
      if (e.target instanceof HTMLButtonElement) e.target.blur();
      action.click();
      return;
    }
  }
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (photo) {
    if (key === 'escape') cameraMode(-1);
    else if (!(e.target instanceof HTMLSelectElement)) {
      const keys: Record<string, string> = {
        q: 'pTurn:-1',
        e: 'pTurn:1',
        arrowleft: 'pTurn:-1',
        arrowright: 'pTurn:1',
        '+': 'pZoom:1',
        '=': 'pZoom:1',
        '-': 'pZoom:-1',
        c: 'pReset',
      };
      if (keys[key]) {
        e.preventDefault();
        command(keys[key]!);
      }
    }
    return;
  }
  if (game.s.sled) {
    const s = game.s.sled;
    if (key === 'escape') command('cancel');
    else if (key === 'h') command('mush:assist');
    else if (key === 'c') command('mush:camera');
    else if (key === 'p') command('mush:pause');
    else if (s.phase !== 'ride' && /^[123]$/.test(key)) command('mush:course/' + (Number(key) - 1));
    else if (key === ' ' || key === 'enter' || key === 'w' || key === 'arrowup') command('mush:go');
    else if (['a', 'd', 's', 'arrowleft', 'arrowright', 'arrowdown'].includes(key)) keys.add(key);
    e.preventDefault();
    return;
  }
  if (game.s.hobby) {
    const action = hobbyKey(game, key);
    if (key === 'escape') command('cancel');
    else if (action) {
      e.preventDefault();
      command('craft:' + action);
    }
    return;
  }
  if (game.s.room) {
    const r = game.s.room,
      j = r.working;
    if (j?.kind === 'fit' && ['a', 'd', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
      if (key.startsWith('arrow')) command('look:' + (key === 'arrowleft' ? -1 : 1));
      else command('twirl:' + (key === 'a' ? -0.814 : 0.814));
    } else if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowright', 'arrowleft'].includes(key)) {
      e.preventDefault();
      keys.add(key);
    } else if (key === 'escape')
      command(
        j?.kind === 'foster' && j.confirm !== undefined
          ? 'caregiver'
          : j || r.report
            ? 'finishJob'
            : 'leaveRoom',
      );
    else if (e.code === 'Space') {
      e.preventDefault();
      command('pause');
    } else if (key === 'f') {
      const f = closestStation(game);
      if (f) command('station:' + f.id);
    } else if (key === 'm' && !j) command('map');
    else if (key === 'n' && !j) command('survey');
    else if (key === 'c') command('roomFrame');
    else if (key === '+' || key === '=') command('insideZoom:1');
    else if (key === '-') command('insideZoom:-1');
    else if (/^[1-5]$/.test(key)) {
      const k = Number(key) - 1;
      if (j?.kind === 'cafe' && k < 3) command('station:' + (j.held < 0 ? menuIds : servings)[k]);
      else if (j?.kind === 'pack' && k < 5)
        command(j.step === 'fold' ? 'fold:' + k : 'station:' + shelves[k]);
      else if (j?.kind === 'fit') command('fabric:' + (k + 1));
      else if (j?.kind === 'foster' && k < 3)
        command((j.stage === 'play' ? 'toy:' : j.stage === 'brush' ? 'sweep:' : 'candidates:') + k);
      else if (j?.kind === 'clinic' && k < 2) command('tend:' + k);
      else if (!j) command('insideSelect:' + k);
    }
    return;
  }
  if (game.s.outing) {
    const o = game.s.outing,
      balloon = o.kind === 'balloon';
    if (o.kind === 'event' && eventKey(game, key)) {
      e.preventDefault();
      handleNews(game);
      return;
    }
    if (o.kind === 'event' && key === ' ') {
      e.preventDefault();
      return;
    }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowright', 'arrowleft'].includes(key)) {
      e.preventDefault();
      keys.add(key);
    } else if (key === 'escape') command('cancel');
    else if (balloon && (key === 'm' || key === 'n') && o.phase !== 'land') command('survey');
    else if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      command(balloon ? 'land' : 'sniffNext');
    }
    return;
  }
  if (game.dip) {
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowright', 'arrowleft'].includes(key)) {
      e.preventDefault();
      keys.add(key);
    } else if (key === 'escape') command('toDock');
    else if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      command('assistSwim');
    }
    return;
  }
  if (game.round) {
    if (e.code === 'Space') {
      e.preventDefault();
      if (game.round.kind === 'race') command('jump');
    }
    if (key === 'escape') command('cancel');
    if ((game.round?.kind === 'track' || game.round?.kind === 'show') && /^[1-4]$/.test(key))
      command('guess:' + (Number(key) - 1));
    return;
  }
  if (preview) {
    if (key === 'escape') command('abort');
    if (key === 'r') command('pivot');
    return;
  }
  const bindings: Record<string, string> = {
    escape: 'pause',
    ' ': 'pause',
    m: 'map',
    n: 'survey',
    p: 'shot:0',
    q: 'rotate:-1',
    e: 'rotate:1',
    '+': 'zoom:1',
    '-': 'zoom:-1',
    c: 'follow',
    j: 'journal:0',
    ...(game.here === 9 ? { z: 'sled' } : {}),
    ...(game.here === 4 ? { g: 'hobby:garden', k: 'hobby:bake' } : {}),
    ...(game.s.wish?.ready ? { r: 'respond' } : {}),
  };
  if (bindings[key]) {
    e.preventDefault();
    command(bindings[key]!);
    return;
  }
  if (/^[1-5]$/.test(key)) {
    select(Number(key) - 1);
    return;
  }
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowright', 'arrowleft'].includes(key)) {
    e.preventDefault();
    keys.add(key);
    view?.follow();
    if (game.s.task || game.s.travel >= 0) game.cancel();
  }
};
document.onkeyup = (e) => keys.delete(e.key.toLowerCase());
window.onblur = () => keys.clear();
window.addEventListener('resize', () => {
  view?.resize();
  dirty = true;
});
document.onfullscreenchange = () => {
  if (!game) menu(saved, audio.on);
};
document.onvisibilitychange = () => {
  audio.refresh();
  if (document.hidden && game) {
    save();
    if (!photo && !page && !game.round && !preview) show('settings');
  }
  previous = performance.now();
};
window.addEventListener('pagehide', save);
window.addEventListener('storage', (e) => {
  if (game || page || loading || !e.key?.startsWith('haven19.save')) return;
  selected = book.last();
  saved = selected.game;
  menu(saved, audio.on);
});
const pressed = (letter: string, direction: string) =>
  Number(keys.has(letter) || keys.has('arrow' + direction));
function loop(now: number) {
  requestAnimationFrame(loop);
  const dt = clamp((now - previous) / 1000, 0, 0.2);
  previous = now;
  if (!game || !view || document.hidden) return;
  if (sheet) {
    if (game.s.travel >= 0 && !game.round) {
      let remaining = dt * speed;
      while (remaining > 0) {
        const n = Math.min(remaining, 1 / 45);
        game.step(n);
        remaining -= n;
      }
      saveTime += dt;
      if (saveTime >= 3 || game.s.travel < 0) save();
      handleNews(game);
    }
    sheet.update();
    return;
  }
  if (page && !dirty) return;
  const g = game;
  if (photo) {
    view.draw(g, dt);
    return;
  }
  if (!preview && !page) {
    const x = pressed('d', 'right') - pressed('a', 'left'),
      z = pressed('s', 'down') - pressed('w', 'up');
    const d = Math.hypot(x, z);
    const v = d ? (g.s.sled ? pt(x, z) : view.direction(x / d, z / d)) : undefined;
    const was = g.round,
      priorRoom = g.s.room;
    const activity = priorRoom?.working,
      balance = g.s.cash;
    let remaining = dt * (g.round || g.aiming || priorRoom ? 1 : speed);
    while (remaining > 0) {
      const n = Math.min(remaining, 1 / 45);
      g.step(n, v);
      remaining -= n;
      if (was !== g.round || priorRoom !== g.s.room) {
        save();
        pointers.clear();
        $('notice').hidden = true;
        setMode();
        keys.clear();
        break;
      }
    }
    if (g.round || g.s.room) gamepad(g);
    if (g.s.room?.panel) {
      const cmd = g.s.room.panel;
      delete g.s.room.panel;
      command(cmd);
    }
    handleNews(g);
    saveTime += dt;
    if (
      saveTime >= 4 ||
      ((g.s.outing?.kind === 'event' || g.s.hobby || g.s.sled) && balance !== g.s.cash) ||
      (g.s.room && (activity !== g.s.room.working || balance !== g.s.cash))
    )
      save();
  }
  view.draw(g, dt, preview, moving);
  if (!page && !preview) audio.update(g);
  project(g, view, preview);
  uiTime -= dt;
  if (uiTime <= 0) {
    hud(g, speed, false);
    uiTime = 0.1;
  }
  dirty = false;
}
requestAnimationFrame(loop);
