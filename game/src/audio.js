// All sound is synthesized with the Web Audio API — no audio files, no network.
// The context is created only after the first gesture, per autoplay policy.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  /** A short oscillator blip: frequency slides from `from` to `to` over `seconds`. */
  function blip(from, to, seconds, type, gain) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    const start = audio.currentTime;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(start);
    osc.stop(start + seconds);
  }

  /** Filtered noise burst for explosions. */
  function noise(seconds, gain) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    const start = audio.currentTime;
    const length = Math.max(1, Math.floor(audio.sampleRate * seconds));
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, start);
    filter.frequency.exponentialRampToValueAtTime(120, start + seconds);
    const amp = audio.createGain();
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter);
    filter.connect(amp);
    amp.connect(audio.destination);
    source.start(start);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** A quiet 16-step bass loop (A minor) that ticks while a run is in progress. */
    startMusic() {
      if (musicTimer !== null) return;
      ensure();
      musicStep = 0;
      // A2 C3 E3 G2 A2 C3 E3 A3 | A2 C3 E3 G2 E3 D3 C3 B2 — 0 means rest.
      const bass = [110, 0, 130.81, 0, 164.81, 0, 98, 0, 110, 0, 130.81, 0, 164.81, 220, 0, 0];
      const sparkle = [0, 0, 0, 0, 0, 0, 0, 0, 440, 0, 0, 0, 523.25, 0, 0, 0];
      musicTimer = setInterval(() => {
        if (muted || !ctx || ctx.state !== 'running') {
          musicStep = (musicStep + 1) % 16;
          return;
        }
        const note = bass[musicStep];
        if (note) blip(note, note, 0.16, 'triangle', 0.05);
        const high = sparkle[musicStep];
        if (high) blip(high, high, 0.12, 'sine', 0.035);
        musicStep = (musicStep + 1) % 16;
      }, 150);
    },
    stopMusic() {
      if (musicTimer !== null) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    pickup(combo) {
      const base = 520 + Math.min(combo, 8) * 60;
      blip(base, base * 1.6, 0.09, 'sine', 0.16);
    },
    shoot() {
      blip(880, 240, 0.08, 'square', 0.07);
    },
    droneDown() {
      blip(320, 60, 0.22, 'sawtooth', 0.14);
      noise(0.18, 0.1);
    },
    hit() {
      noise(0.45, 0.3);
      blip(220, 40, 0.4, 'sawtooth', 0.2);
    },
    waveClear() {
      blip(440, 440, 0.1, 'sine', 0.14);
      setTimeout(() => blip(660, 660, 0.12, 'sine', 0.14), 110);
      setTimeout(() => blip(880, 880, 0.18, 'sine', 0.14), 230);
    },
    gameOver() {
      blip(392, 392, 0.16, 'triangle', 0.16);
      setTimeout(() => blip(311, 311, 0.16, 'triangle', 0.16), 170);
      setTimeout(() => blip(233, 180, 0.4, 'triangle', 0.16), 340);
    },
  };
}
