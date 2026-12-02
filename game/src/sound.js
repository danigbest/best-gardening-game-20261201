// WebAudio synthesis for every game sound. No audio files anywhere.
export function createSound() {
  let ctx = null;
  let muted = false;

  function audio() {
    if (muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') void ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    const ac = audio();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, freq) {
    const ac = audio();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  }

  return {
    setMuted(m) { muted = m; },
    isMuted() { return muted; },
    unlock() { audio(); },
    plant() { tone(320, 0.12, 'sine', 0.25, 0, 520); },
    water() { noise(0.28, 0.22, 1400); tone(520, 0.15, 'sine', 0.08, 0.05, 300); },
    harvest() { tone(660, 0.12, 'triangle', 0.22); tone(880, 0.18, 'triangle', 0.22, 0.09); },
    coin() { tone(1180, 0.14, 'sine', 0.2); tone(1560, 0.2, 'sine', 0.16, 0.08); },
    dayEnd() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.18, i * 0.09)); },
    season() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.3, 'sine', 0.15, i * 0.11)); },
    click() { tone(700, 0.05, 'square', 0.08); },
    error() { tone(180, 0.15, 'sawtooth', 0.1, 0, 120); },
  };
}
