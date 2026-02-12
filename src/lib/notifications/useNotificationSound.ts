/**
 * Hook pour jouer un son lors de l'arrivée d'une notification
 * Utilise Web Audio API pour générer un son de notification à deux notes (A5 → E5)
 */

import { useCallback } from 'react';

export function useNotificationSound() {
  const playNotificationSound = useCallback(() => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();

      // Première note : A5 (880 Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.type = 'sine';
      osc1.frequency.value = 880;
      gain1.gain.setValueAtTime(0.5, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.3);

      // Deuxième note : E5 (660 Hz) après 150ms
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = 'sine';
      osc2.frequency.value = 660;
      const startTime = ctx.currentTime + 0.15;
      gain2.gain.setValueAtTime(0.5, startTime);
      gain2.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
      osc2.start(startTime);
      osc2.stop(startTime + 0.4);

      // Fermer le contexte audio après la fin des notes pour éviter les fuites
      osc2.onended = () => ctx.close();
    } catch {
      // Silently fail — autoplay policy may block audio
    }
  }, []);

  return { playNotificationSound };
}
