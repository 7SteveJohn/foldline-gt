import { SCREEN_LOSE, SCREEN_PAUSE, SCREEN_RACE, SCREEN_TITLE, SCREEN_WIN } from './world.js';

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    Object.assign(world.state, { screen: SCREEN_RACE, player: 2.70, rival: 2.48, lap: 3, time: 96.4, speed: 128/620, folded: 2, foldTimer: .9, airborne: .56, quality: 'clean', countdown: 0, finished: false });
    return;
  }
  if (name === 'win') {
    Object.assign(world.state, { screen: SCREEN_WIN, player: 3.05, rival: 2.98, lap: 3, time: 107.8, speed: .12, finished: true });
    return;
  }
  if (name === 'lose') {
    Object.assign(world.state, { screen: SCREEN_LOSE, player: 2.96, rival: 3.03, lap: 3, time: 112.3, speed: .06, finished: true });
    return;
  }
  Object.assign(world.state, { screen: SCREEN_TITLE, player: 0, rival: 0, lap: 1, time: 0, speed: 0, countdown: 0 });
}

export const SHOT_NAMES = new Set(['start','play','win','lose']);
