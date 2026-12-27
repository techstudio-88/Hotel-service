// Synthesized luxury boutique concierge bell chime via Web Audio API
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playHotelChime(variant: 'order' | 'service' | 'done' = 'order') {
  try {
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes =
      variant === 'order'
        ? [587.33, 880, 1174.66] // D5 - A5 - D6 bright warm chime
        : variant === 'service'
          ? [523.25, 659.25, 783.99] // C5 - E5 - G5 soft bell
          : [659.25, 987.77]; // E5 - B5 gentle completion

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.085);

      gain.gain.setValueAtTime(0.0001, now + i * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.075, now + i * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 0.7);
    });
  } catch {
    // Ignore autoplay errors gracefully
  }
}
