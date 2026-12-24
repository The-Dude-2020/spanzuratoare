export const MASTER = 0.5;

/*
 * type: oscillator shape or 'noise'. from/to: pitch or filter sweep in Hz. at/for: seconds.
 * The gains of one sound add up to at most 0.48, so two sounds together stay under the peak limit.
 */
export const RECIPES = {
  tap: [{ type: 'noise', from: 1800, to: 700, at: 0, for: 0.05, gain: 0.3 }],
  creak: [
    { type: 'sawtooth', from: 95, to: 70, at: 0.03, for: 0.3, gain: 0.1, cut: 500 },
    { type: 'sawtooth', from: 101, to: 83, at: 0.18, for: 0.28, gain: 0.08, cut: 600 },
  ],
  hit: [
    { type: 'sine', from: 660, to: 660, at: 0, for: 0.12, gain: 0.24 },
    { type: 'sine', from: 880, to: 880, at: 0.09, for: 0.2, gain: 0.24 },
  ],
  miss: [{ type: 'triangle', from: 220, to: 130, at: 0, for: 0.24, gain: 0.3 }],
  win: [523, 659, 784, 1047].map((note, i) => ({ type: 'triangle', from: note, to: note, at: i * 0.11, for: 0.26, gain: 0.12 })),
  lose: [392, 330, 262].map((note, i) => ({ type: 'triangle', from: note, to: note * 0.96, at: i * 0.17, for: 0.3, gain: 0.16 })),
};

export function createSound({ muted = false, Context = globalThis.AudioContext } = {}) {
  let context = null;
  let master = null;
  let noise = null;
  let silent = muted;

  function voice({ type, from, to, at, for: length, gain, cut }) {
    const start = context.currentTime + at;
    const volume = context.createGain();
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.linearRampToValueAtTime(gain, start + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
    volume.connect(master);

    let source;
    let sweep;
    if (type === 'noise' || cut) {
      sweep = context.createBiquadFilter();
      sweep.type = 'lowpass';
      sweep.Q.value = 0;
      sweep.connect(volume);
    }
    if (type === 'noise') {
      source = context.createBufferSource();
      source.buffer = noise;
      sweep.frequency.setValueAtTime(from, start);
      sweep.frequency.exponentialRampToValueAtTime(to, start + length);
    } else {
      source = context.createOscillator();
      source.type = type;
      source.frequency.setValueAtTime(from, start);
      source.frequency.exponentialRampToValueAtTime(to, start + length);
      if (sweep) sweep.frequency.value = cut;
    }
    source.connect(sweep ?? volume);
    source.start(start);
    source.stop(start + length + 0.02);
  }

  return {
    get muted() { return silent; },
    setMuted(value) { silent = value; },
    /* Browsers allow audio only after a gesture, so the page calls this from its first one. */
    unlock() {
      if (silent || !Context) return;
      if (!context) {
        context = new Context();
        master = context.createGain();
        master.gain.value = MASTER;
        master.connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      if (context.state === 'suspended') context.resume();
    },
    play(name) {
      if (silent || !context) return;
      RECIPES[name].forEach(voice);
    },
  };
}
