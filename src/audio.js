import { CLIPS } from './clips.js';

let ctx = null, enabled = true, current = null;
const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);

export function setEnabled(v) { enabled = v; if (!v) stop(); }
export function unlock() {
  if (!ctx && AC) ctx = new AC();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function stop() {
  if (current) current.pause();
  current = null;
  window.speechSynthesis?.cancel();
}

// Cadangan: suara bawaan browser, dipakai bila file mp3 belum ada
function tts(text, rate, pitch) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'id-ID'; u.rate = rate; u.pitch = pitch;
  const v = speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().includes('id'));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/** Putar klip suara pemandu: public/audio/<key>.mp3, fallback ke TTS browser. */
export function say(key, rate = 0.95, pitch = 1.15) {
  if (!enabled) return;
  stop();
  const a = new Audio(`${import.meta.env.BASE_URL}audio/${key}.mp3`);
  current = a;
  let fell = false;
  const fallback = () => { if (!fell && current === a) { fell = true; tts(CLIPS[key], rate, pitch); } };
  a.onerror = fallback;
  a.play().catch(fallback);
}

const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];

/** Efek bunyi xylophone sintetis (Web Audio, tanpa file) */
export function note(step = 1, type = 'pop') {
  if (!enabled) return;
  try {
    unlock(); if (!ctx) return;
    const t = ctx.currentTime;
    const tone = (wave, f0, f1, at, vol, dur) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = wave; o.frequency.setValueAtTime(f0, at);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, at + dur * 0.55);
      g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
      o.connect(g); g.connect(ctx.destination); o.start(at); o.stop(at + dur + 0.01);
    };
    if (type === 'pop') { const f = SCALE[(step - 1) % 10]; tone('sine', f, f * 1.25, t, 0.28, 0.25); }
    else if (type === 'success') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone('triangle', f, 0, t + i * 0.1, 0.22, 0.35));
    else tone('sine', 220, 180, t, 0.18, 0.22);
  } catch { /* audio diblokir sebelum interaksi */ }
}
