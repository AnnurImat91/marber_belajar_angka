# Marbel Belajar Angka (React)

Migrasi dari `index.html` tunggal ke **React + Vite + Tailwind v4**. Library: `gsap` + `@gsap/react` (animasi), `canvas-confetti`, `lucide-react` (icon open source, pengganti emoji).

## Jalankan
```bash
npm install
npm run dev              # mode development
npm run build:preview    # satu file HTML mandiri di dist-preview/index.html
```

## Suara pemandu (voice Rehan - ElevenLabs `EtBqZqSAj0Xp6HKzpaa5`)
App memutar `public/audio/<key>.mp3`; bila file belum ada, otomatis pakai suara bawaan browser.
Buat semua klip (73 file, teks ada di `src/clips.js`):
```bash
ELEVENLABS_API_KEY=xxxx npm run audio
```
File mp3 yang sudah dibuat bersifat statis, jadi saat app berjalan tidak butuh API key lagi.
