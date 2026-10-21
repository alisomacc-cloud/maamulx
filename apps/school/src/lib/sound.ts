// src/lib/sound.ts

export const playWarningBeep = (pitch = 880, duration = 0.15) => {
  try {
    const AudioContext =
      window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;

    const audioCtx = new AudioContext();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = "sine"; // nooca mawjada codka
    oscillator.frequency.setValueAtTime(pitch, audioCtx.currentTime); // Hz (Tusaale 880Hz)

    // Fading effect yar si uu sodka u simnaado
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      audioCtx.currentTime + duration
    );

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (err) {
    console.warn("Audio Context blocked or not supported:", err);
  }
};