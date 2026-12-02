import { useEffect, useState } from 'react';

export type WorkoutSoundType = 'tick' | 'restDone' | 'setDone' | 'workoutDone';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'sine'
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/**
 * Synthesizes lightweight tactical audio cues via Web Audio API without external audio files.
 */
export function playWorkoutSound(kind: WorkoutSoundType): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (kind === 'tick') {
      scheduleTone(ctx, 680, 0, 0.075, 0.08, 'sine');
      return;
    }

    if (kind === 'setDone') {
      scheduleTone(ctx, 587.33, 0, 0.09, 0.11, 'triangle');
      scheduleTone(ctx, 880, 0.07, 0.11, 0.09, 'sine');
      return;
    }

    if (kind === 'restDone') {
      scheduleTone(ctx, 783.99, 0, 0.13, 0.14, 'triangle');
      scheduleTone(ctx, 1046.5, 0.15, 0.24, 0.16, 'sine');
      return;
    }

    if (kind === 'workoutDone') {
      scheduleTone(ctx, 523.25, 0, 0.14, 0.12, 'triangle');
      scheduleTone(ctx, 659.25, 0.12, 0.14, 0.12, 'triangle');
      scheduleTone(ctx, 783.99, 0.24, 0.18, 0.14, 'sine');
      scheduleTone(ctx, 1046.5, 0.38, 0.3, 0.15, 'sine');
    }
  } catch {
    // Ignore autoplay restrictions gracefully
  }
}

/**
 * Keeps the device screen awake while a live workout session is active.
 */
export function useScreenWakeLock(active: boolean): { supported: boolean; isLocked: boolean } {
  const supported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator && Boolean(navigator.wakeLock);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    if (!supported || !active) {
      setIsLocked(false);
      return;
    }

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const requestLock = async () => {
      try {
        if (!navigator.wakeLock || cancelled) return;
        const lock = await navigator.wakeLock.request('screen');
        if (cancelled) {
          lock.release().catch(() => {});
          return;
        }
        sentinel = lock;
        setIsLocked(true);
        lock.addEventListener('release', () => {
          if (!cancelled) setIsLocked(false);
        });
      } catch {
        if (!cancelled) setIsLocked(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && active && !cancelled) {
        requestLock();
      }
    };

    requestLock();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (sentinel && !sentinel.released) {
        sentinel.release().catch(() => {});
      }
      setIsLocked(false);
    };
  }, [active, supported]);

  return { supported, isLocked };
}
