/**
 * Procedural Web Audio V8 Engine Synthesizer
 * Generates multi-harmonic firing rumble, throttle load growl,
 * intake rasp, and gear-shift transients without external audio files.
 */
export function createEngineAudio() {
  let ctx = null;
  let masterGain = null;
  let filter = null;
  let oscMain = null;
  let oscSub = null;
  let oscHarm = null;
  let noiseGain = null;
  let muted = false;
  let started = false;

  function init() {
    if (started) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.22;

    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    filter.Q.value = 2.4;

    oscMain = ctx.createOscillator();
    oscMain.type = 'sawtooth';
    oscMain.frequency.value = 56;

    oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.value = 28;

    oscHarm = ctx.createOscillator();
    oscHarm.type = 'sawtooth';
    oscHarm.frequency.value = 84;
    oscHarm.detune.value = 14;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.7;
    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.35;

    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 520;
    noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.03;

    oscMain.connect(filter);
    oscSub.connect(subGain).connect(filter);
    oscHarm.connect(harmGain).connect(filter);
    noise.connect(noiseFilter).connect(noiseGain).connect(filter);

    filter.connect(masterGain).connect(ctx.destination);

    oscMain.start();
    oscSub.start();
    oscHarm.start();
    noise.start();
    started = true;
  }

  function unlock() {
    if (!started) init();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function toggleMute() {
    unlock();
    muted = !muted;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.22, ctx.currentTime, 0.04);
    }
    return !muted;
  }

  function update(rpm, throttle, isShifting) {
    if (!started || !ctx || muted) return;
    const now = ctx.currentTime;
    // 4-stroke V8 firing frequency = (RPM / 60) * 4
    const firingHz = Math.max(32, (rpm / 60) * 2.2);

    oscMain.frequency.setTargetAtTime(firingHz, now, 0.03);
    oscSub.frequency.setTargetAtTime(firingHz * 0.5, now, 0.03);
    oscHarm.frequency.setTargetAtTime(firingHz * 1.5, now, 0.03);

    const loadBoost = throttle * 420;
    const cutoff = 110 + (rpm / 6500) * 780 + loadBoost;
    filter.frequency.setTargetAtTime(isShifting ? cutoff * 0.6 : cutoff, now, 0.04);

    const gainLevel = 0.14 + throttle * 0.12 + (rpm / 6800) * 0.08;
    masterGain.gain.setTargetAtTime(isShifting ? 0.1 : gainLevel, now, 0.04);
    noiseGain.gain.setTargetAtTime(0.02 + throttle * 0.06, now, 0.04);
  }

  function destroy() {
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
  }

  return { unlock, toggleMute, update, destroy, isActive: () => started && !muted };
}
