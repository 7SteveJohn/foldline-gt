import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { SHOT_NAMES, stageShot } from './shots.js';
import { createWorld, SCREEN_LOSE, SCREEN_PAUSE, SCREEN_RACE, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get('seed') || '34479532', 10) || 34479532;
const world = createWorld(seed);
const audio = createAudio();
const renderer = createRenderer(canvas);
let screen = SCREEN_TITLE;
let last = performance.now();
let accumulator = 0;

function announce(text) { status.textContent = text; }
function begin() { audio.tone(440,.12,'square',.06); world.start(); screen = world.state.screen; announce('Race started. Three laps.'); }
function restart() { audio.tone(330,.1,'square',.05); world.start(); screen=world.state.screen; announce('Restarted.'); }
function click(x,y) {
  audio.tone(260,.06,'triangle',.04);
  if (screen === SCREEN_TITLE && x > .32 && x < .68 && y > .58 && y < .72) begin();
  else if (screen === SCREEN_PAUSE) {
    if (x > .37 && x < .56 && y > .55 && y < .66) { screen=SCREEN_RACE; world.state.screen=SCREEN_RACE; announce('Race resumed.'); }
    else if (x > .56 && x < .75 && y > .55 && y < .66) restart();
  } else if (screen === SCREEN_WIN || screen === SCREEN_LOSE) {
    if (x > .32 && x < .68 && y > .58 && y < .72) begin();
  }
}
const input = createInput(canvas, { click });

function runShot(name) {
  stageShot(name, world);
  screen = world.state.screen;
  let paints = 0;
  function paint() { renderer.draw(world.state, audio); paints += 1; if (paints < 2) requestAnimationFrame(paint); else window.__shotReady = true; }
  requestAnimationFrame(paint);
}

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = Math.min(.25, (now-last)/1000); last=now;
  if (input.action('restart')) restart();
  if (input.action('mute')) { const muted=audio.toggle(); announce(muted?'Sound muted.':'Sound on.'); }
  if (input.action('pause')) {
    if (screen===SCREEN_RACE && world.state.countdown<=0) { screen=SCREEN_PAUSE; world.state.screen=SCREEN_PAUSE; announce('Paused.'); }
    else if (screen===SCREEN_PAUSE) { screen=SCREEN_RACE; world.state.screen=SCREEN_RACE; announce('Race resumed.'); }
  }
  if (screen===SCREEN_TITLE && input.drive().fold) begin();
  if (screen===SCREEN_RACE) {
    accumulator += elapsed;
    while(accumulator >= 1/60) { world.step(1/60,input.drive()); accumulator -= 1/60; }
    screen=world.state.screen;
    audio.drive(world.state.speed, world.state.countdown<=0);
    if (screen===SCREEN_WIN) { audio.tone(784,.3,'sine',.08); announce('Victory. You won the race.'); }
    if (screen===SCREEN_LOSE) { audio.tone(120,.35,'sawtooth',.07); announce('Defeat. The rival reached the finish first.'); }
  } else accumulator=0;
  renderer.draw(world.state,audio);
}

const shot = params.get('shot');
if (SHOT_NAMES.has(shot)) runShot(shot);
else { announce('Foldline GT. Click Start Race or press Space.'); requestAnimationFrame(frame); }
