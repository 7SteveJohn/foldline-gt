import { CRUISE, HAIRPINS, LAPS, MAX_SPEED, SHORTCUT, STEP } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_RACE = 'race';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

export function createWorld(seed = 1) {
  const state = { screen: SCREEN_TITLE, player: 0, rival: 0, speed: 0, rivalSpeed: CRUISE * .99, lane: 0, lap: 1, time: 0, countdown: 0, startDelay: 0, folded: -1, foldTimer: 0, airborne: 0, quality: '', scrape: 0, offroad: 0, finished: false, seed, muted: false };
  function reset() { Object.assign(state, { screen: SCREEN_TITLE, player: 0, rival: 0, speed: 0, rivalSpeed: CRUISE*.99, lane: 0, lap: 1, time: 0, countdown: 0, startDelay: 0, folded: -1, foldTimer: 0, airborne: 0, quality: '', scrape: 0, offroad: 0, finished: false }); }
  function start() { reset(); state.screen = SCREEN_RACE; state.countdown = 3; state.startDelay = 3; }
  function step(dt, input = {}, force = false) {
    if (state.screen !== SCREEN_RACE || (state.countdown > 0 && !force)) {
      if (state.screen === SCREEN_RACE && !force) state.countdown = Math.max(0, state.countdown - dt);
      return;
    }
    state.time += dt;
    const p = state.player;
    const nextPin = HAIRPINS.findIndex((pin) => pin + Math.floor(p) > p + .008 && pin + Math.floor(p) - p < .04);
    const near = nextPin >= 0 && !input.brake && state.folded < 0;
    const turning = near ? .43 : 1;
    const throttle = input.up ? 1 : input.down ? -1.35 : -.16;
    state.speed = Math.max(0, Math.min(MAX_SPEED, state.speed + throttle * .19 * dt));
    state.speed *= (1 - dt * (near ? 1.4 : .15));
    const lane = input.left ? -1 : input.right ? 1 : 0;
    state.lane = Math.max(-.055, Math.min(.055, state.lane + lane * dt * (.16 + state.speed * .8)));
    state.lane *= 1 - dt * 1.7;
    state.offroad = Math.max(0, Math.min(1, state.offroad + (Math.abs(state.lane) > .035 && state.speed > .19 ? dt*2.7 : -dt*1.3)));
    if (state.offroad > .2) state.speed *= 1 - dt * 1.4;
    state.scrape = Math.max(0, state.scrape - dt);
    if (lane && state.speed > .19 && Math.abs(lane) > 0) state.scrape = Math.max(state.scrape, .14);
    let advance = state.speed * dt * turning;
    if (state.airborne > 0) { state.airborne = Math.max(0, state.airborne-dt); advance *= 1.05; }
    if (state.folded >= 0) {
      state.foldTimer -= dt;
      if (state.foldTimer <= 0) { state.folded = -1; state.quality = ''; }
    }
    if (input.fold && nextPin >= 0 && state.folded < 0 && state.speed > .055) {
      state.folded = nextPin; state.foldTimer = 1.8; state.quality = state.speed < .125 ? 'short' : state.speed > .245 ? 'long' : 'clean';
      if (state.quality === 'clean') { state.airborne = .68; advance += SHORTCUT * .58; }
      else if (state.quality === 'short') { state.speed *= .55; state.scrape = .8; }
      else { state.speed *= .18; state.scrape = 1; state.foldTimer = .55; }
    }
    state.player += advance;
    state.rivalSpeed += ((CRUISE + Math.sin(state.time * .17 + state.seed) * .004) - state.rivalSpeed) * dt * .8;
    state.rival += state.rivalSpeed * dt;
    const playerLap = Math.floor(state.player) + 1;
    state.lap = Math.min(LAPS, playerLap);
    if (state.player >= LAPS) { state.finished = true; state.screen = state.player >= state.rival ? SCREEN_WIN : SCREEN_LOSE; }
    else if (state.rival >= LAPS) state.screen = SCREEN_LOSE;
  }
  return { state, reset, start, step };
}
