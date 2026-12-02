export function createAudio() {
  let context = null, muted = false, engine = null, engineGain = null;
  function wake() {
    if (!context) {
      context = new AudioContext();
      engine = context.createOscillator(); engine.type = 'sawtooth';
      engineGain = context.createGain(); engineGain.gain.value = 0;
      engine.connect(engineGain).connect(context.destination); engine.start();
    }
    if (context.state === 'suspended') context.resume();
  }
  function tone(freq, duration, type = 'sine', volume = .08) {
    wake(); if (muted) return;
    const osc = context.createOscillator(), gain = context.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, context.currentTime);
    gain.gain.setValueAtTime(volume, context.currentTime); gain.gain.exponentialRampToValueAtTime(.001, context.currentTime+duration);
    osc.connect(gain).connect(context.destination); osc.start(); osc.stop(context.currentTime+duration);
  }
  return {
    tone,
    drive(speed, active) { if (!context || !engineGain) return; engine.frequency.setTargetAtTime(58 + speed*520, context.currentTime, .08); engineGain.gain.setTargetAtTime(active && !muted ? .018 + speed*.04 : 0, context.currentTime, .08); },
    toggle() { muted = !muted; if (muted && engineGain) engineGain.gain.setTargetAtTime(0, context.currentTime, .03); return muted; },
    get muted() { return muted; },
  };
}
