window.BloxSFX = (() => {
  let ctx = null;
  let enabled = true;

  function getContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function playTone(freq, type = 'sine', duration = 0.12, gainVal = 0.14, slideTo = null) {
    if (!enabled) return;
    const audio = getContext();
    if (!audio) return;

    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + duration);
    }

    gain.gain.setValueAtTime(gainVal, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start();
    osc.stop(audio.currentTime + duration);
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    click() {
      playTone(580, 'triangle', 0.055, 0.12, 360);
    },
    pop() {
      playTone(400, 'sine', 0.09, 0.14, 740);
    },
    jump() {
      playTone(320, 'sine', 0.14, 0.13, 660);
    },
    oof() {
      playTone(255, 'sawtooth', 0.26, 0.12, 102);
    },
    star(level) {
      if (level === 1) {
        this.oof();
        return;
      }
      const notes = [440, 523.25, 659.25, 783.99, 1046.5];
      const baseFreq = notes[Math.min(Math.max(level - 1, 0), 4)];
      playTone(baseFreq, 'triangle', 0.15, 0.15, baseFreq * 1.15);
      if (level === 5) {
        setTimeout(() => playTone(1318.5, 'sine', 0.24, 0.14), 85);
      }
    },
    win() {
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        setTimeout(() => playTone(freq, 'triangle', 0.18, 0.12), idx * 70);
      });
    }
  };
})();
