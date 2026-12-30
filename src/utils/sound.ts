// Subtle Web Audio API synthesizer for optional Solo Leveling system cues.
// Strictly disabled by default; requires explicit user toggle.

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSystemChime(kind: 'tap' | 'notify' | 'open' = 'tap') {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === 'notify') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (kind === 'open') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.24);
  } else {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1020, now + 0.05);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}

let ariseAudio: HTMLAudioElement | null = null;

/**
 * Plays the bundled Solo Leveling "Arise" sound clip when the user clicks
 * [ ENTER THE SYSTEM ]. Falls back cleanly to the synth chime if unavailable.
 */
export function playAriseAudio(volume = 0.85) {
  if (typeof window === 'undefined') return;
  try {
    if (!ariseAudio) {
      ariseAudio = new Audio(`${import.meta.env.BASE_URL}audio/arise-solo-leveling.mp3`);
      ariseAudio.preload = 'auto';
    }
    ariseAudio.volume = Math.max(0, Math.min(1, volume));
    ariseAudio.currentTime = 0;
    const p = ariseAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        playSystemChime('notify');
      });
    }
  } catch {
    playSystemChime('notify');
  }
}
