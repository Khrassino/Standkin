import { GameSettings } from './settings';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  return audioCtx;
}

export function playMenuTone(
  type: 'hover' | 'select' | 'confirm' | 'back',
  settings: GameSettings
): void {
  const effectiveGain = (settings.masterVolume / 100) * (settings.sfxVolume / 100);
  if (effectiveGain <= 0.01) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  let freqStart = 180;
  let freqEnd = 140;
  let duration = 0.055;
  let peakGain = 0.035 * effectiveGain;

  if (type === 'hover') {
    osc.type = 'sine';
    freqStart = 190;
    freqEnd = 165;
    duration = 0.035;
    peakGain = 0.018 * effectiveGain;
  } else if (type === 'select') {
    osc.type = 'triangle';
    freqStart = 240;
    freqEnd = 150;
    duration = 0.07;
    peakGain = 0.04 * effectiveGain;
  } else if (type === 'confirm') {
    osc.type = 'triangle';
    freqStart = 170;
    freqEnd = 260;
    duration = 0.12;
    peakGain = 0.05 * effectiveGain;
  } else if (type === 'back') {
    osc.type = 'sine';
    freqStart = 210;
    freqEnd = 115;
    duration = 0.08;
    peakGain = 0.032 * effectiveGain;
  }

  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.01);
}
