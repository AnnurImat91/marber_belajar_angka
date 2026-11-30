import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import confetti from 'canvas-confetti';
import {
  Apple, ArrowLeft, ArrowRight, BookOpen, Check, CircleCheck, Clover, Eye, Flower, Flower2,
  House, Leaf, Play, Pointer, ShieldCheck, Star, Target, Volume2, VolumeX, X, PartyPopper,
} from 'lucide-react';
import { NUMS } from './clips.js';
import { Art } from './data.jsx';
import { Mascot, Scenery } from './Scenery.jsx';
import { note, say, setEnabled, unlock } from './audio.js';

gsap.registerPlugin(useGSAP);

const TAB = 'px-3.5 sm:px-5 py-1.5 rounded-full font-extrabold text-xs sm:text-sm transition-all flex items-center gap-1.5 ';
const TAB_ON = 'bg-amber-400 text-amber-950 shadow-sm';
const TAB_OFF = 'text-slate-600 hover:bg-amber-100';
const FB = 'text-center font-extrabold text-sm sm:text-base px-4 py-1 rounded-full ';
const COLORS = ['#facc15', '#38bdf8', '#4ade80', '#f97316', '#f43f5e'];
const celebrate = () => confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 }, colors: COLORS });

function makeChoices(target) {
  const s = new Set([target]);
  while (s.size < 3) {
    const off = Math.floor(Math.random() * 5) - 2;
    s.add(Math.min(10, Math.max(1, target + (off === 0 ? 3 : off))));
  }
  return [...s].sort(() => Math.random() - 0.5);
}

const AudioBtn = ({ on, onClick, cls }) => (
  <button onClick={onClick} aria-label="Matikan atau nyalakan suara" className={`btn-bounce bg-amber-400 hover:bg-amber-300 border-4 border-white text-white shadow-bubbly flex items-center justify-center ${cls}`}>
    {on ? <Volume2 className="w-1/2 h-1/2" strokeWidth={2.5} /> : <VolumeX className="w-1/2 h-1/2" strokeWidth={2.5} />}
  </button>
);

const TESTS = [
  [Pointer, 'Tombol & Interaksi', 'Berfungsi baik & responsif (1–10)'],
  [Eye, 'Visual & Animasi', 'Gambar jelas, angka besar, animasi GSAP'],
  [Volume2, 'Audio & Suara', 'Suara pemandu & efek musik jelas'],
  [BookOpen, 'Instruksi', 'Mudah dipahami oleh anak usia dini'],
  [ShieldCheck, 'Keamanan', 'Aman digunakan (tanpa iklan/tautan luar)'],
];

export default function App() {
  const [screen, setScreen] = useState('splash');
  const [mode, setMode] = useState('learn');
  const [num, setNum] = useState(1);
  const [stage, setStage] = useState(0);
  const [counted, setCounted] = useState([]);
  const [done, setDone] = useState([]);
  const [sound, setSound] = useState(true);
  const [modal, setModal] = useState(false);
  const [choices, setChoices] = useState([]);
  const [fb, setFb] = useState(null); // null | {ok, qty}
  const [pulse, setPulse] = useState(false);

  const countedRef = useRef([]);
  const timer = useRef(null);
  const skipIntro = useRef(false);
  const gridRef = useRef(null), numRef = useRef(null), nextRef = useRef(null), quizRef = useRef(null), appRef = useRef(null);
  const d = NUMS[num - 1];

  const clearAuto = () => { clearInterval(timer.current); timer.current = null; };
  const reset = (n = num, m = mode) => {
    clearAuto(); countedRef.current = []; setCounted([]); setPulse(false); setFb(null);
    setNum(n); setMode(m); setStage((s) => s + 1);
  };

  // Tiap panggung baru: siapkan kuis + ucapkan instruksi
  useEffect(() => {
    if (screen !== 'app') return;
    if (mode === 'quiz') setChoices(makeChoices(num));
    if (skipIntro.current) skipIntro.current = false;
    else say(mode === 'learn' ? `intro-${num}` : `quiz-${num}`);
  }, [stage, screen]); // eslint-disable-line

  // Animasi
  useGSAP(() => {
    gsap.fromTo(appRef.current, { opacity: 0, y: 15, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.35 });
    if (screen === 'splash') gsap.to('.play-btn', { scale: 1.07, duration: 0.9, repeat: -1, yoyo: true, ease: 'power1.inOut' });
  }, { dependencies: [screen], scope: appRef });

  useGSAP(() => {
    if (screen !== 'app') return;
    if (mode === 'learn' && gridRef.current) {
      const items = [...gridRef.current.children];
      gsap.fromTo(numRef.current, { scale: 0.4, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(1.8)' });
      gsap.fromTo(items, { scale: 0, y: 20, opacity: 0 }, {
        scale: 1, y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'back.out(1.7)',
        onComplete: () => items.forEach((el, i) => gsap.to(el, { y: i % 2 ? 6 : -6, duration: 1.4 + (i % 3) * 0.25, repeat: -1, yoyo: true, ease: 'sine.inOut' })),
      });
    }
  }, { dependencies: [stage, screen] });

  useGSAP(() => {
    if (mode === 'quiz' && quizRef.current)
      gsap.fromTo(quizRef.current.children, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'back.out(1.6)' });
  }, { dependencies: [choices] });

  useGSAP(() => {
    if (!nextRef.current) return;
    if (pulse) gsap.to(nextRef.current, { scale: 1.15, duration: 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    else gsap.set(nextRef.current, { scale: 1 });
  }, { dependencies: [pulse, screen] });

  const finish = (n) => { setDone((s) => (s.includes(n) ? s : [...s, n])); setPulse(true); };

  const tap = (i) => {
    const c = countedRef.current;
    const el = gridRef.current?.children[i];
    if (!c.includes(i)) {
      c.push(i); const k = c.length; setCounted([...c]);
      el && gsap.fromTo(el, { scale: 1.38, rotation: -10 }, { scale: 1.05, rotation: 0, duration: 0.4, ease: 'elastic.out(1, 0.45)' });
      note(k);
      if (k === num) {
        finish(num); say(`done-${num}`);
        setTimeout(() => { note(num, 'success'); celebrate(); }, 350);
      } else say(`count-${k}`, 1.05, 1.2);
    } else {
      el && gsap.fromTo(el, { scale: 1.25 }, { scale: 1.05, duration: 0.3, ease: 'back.out(2)' });
      note(i + 1); say(`again-${num}`);
    }
  };

  const autoCount = () => {
    skipIntro.current = true; reset();
    let s = 0;
    timer.current = setInterval(() => { if (s < num) tap(s++); else clearAuto(); }, 650);
  };

  const answer = (e, qty) => {
    if (qty === num) {
      gsap.fromTo(e.currentTarget, { scale: 1.15 }, { scale: 1.03, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
      note(num, 'success'); say(`win-${num}`); finish(num); celebrate(); setFb({ ok: true, qty });
    } else {
      gsap.fromTo(e.currentTarget, { x: -8 }, { x: 0, duration: 0.35, ease: 'elastic.out(1, 0.3)' });
      note(1, 'oops'); say('oops'); setFb({ ok: false, qty });
    }
  };

  const toggleSound = () => {
    const v = !sound; setSound(v); setEnabled(v);
    if (v) { unlock(); note(4); say('on'); }
  };
  const start = () => { unlock(); note(5); reset(num, 'learn'); setScreen('app'); };
  const home = () => { clearAuto(); note(1); setScreen('splash'); };
  const step = (n) => { note(1); reset(n); };
  const speakInstruction = () => {
    unlock(); note(3); gsap.fromTo('.speaker-pulse', { scale: 1.3 }, { scale: 1, duration: 0.3 });
    say(mode === 'learn' ? `intro-${num}` : `quiz-${num}`);
  };
  const sayNumber = () => {
    unlock(); note(num); gsap.fromTo(numRef.current, { scale: 1.25 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' }); say(`num-${num}`);
  };

  const sizeCls = num >= 7 ? 'w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20' : num >= 4 ? 'w-16 h-16 sm:w-22 sm:h-22 md:w-24 md:h-24' : 'w-24 h-24 sm:w-28 sm:h-28';

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden">
      <Scenery />

      {screen === 'splash' ? (
        <section ref={appRef} className="relative z-20 flex-1 flex flex-col items-center justify-between p-4 sm:p-6 max-w-6xl mx-auto w-full">
          <div className="w-full flex items-center justify-between">
            <button onClick={() => { note(5); setModal(true); }} className="btn-bounce bg-white/95 hover:bg-white text-emerald-700 border-4 border-emerald-500 rounded-full px-4 py-2 font-bold text-sm sm:text-base shadow-bubbly flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center"><Check className="w-4 h-4" strokeWidth={4} /></span>
              <span>Aspek Testing (Poin 2)</span>
            </button>
            <AudioBtn on={sound} onClick={toggleSound} cls="w-12 h-12 sm:w-14 sm:h-14 rounded-full" />
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-10 my-auto w-full py-2">
            <div className="flex flex-col items-center text-center">
              <div className="mb-3 sm:mb-4">
                <div className="inline-block bg-red-500 text-white font-extrabold text-xl sm:text-2xl px-5 py-1 rounded-full border-4 border-white shadow-md -rotate-2 mb-1">Marbel</div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-sky-400 title-stroke tracking-wide leading-tight">Belajar</h1>
                <h2 className="text-5xl sm:text-6xl md:text-7xl font-black text-amber-300 title-stroke tracking-wide -mt-2">Angka</h2>
              </div>
              <Mascot />
            </div>

            <div className="wood-board wood-grain rounded-3xl p-6 sm:p-8 w-56 sm:w-64 flex flex-col items-center justify-center">
              <Leaf className="absolute -top-5 -left-5 w-9 h-9 text-green-700 fill-green-400" />
              <Flower className="absolute -top-5 -right-5 w-9 h-9 text-pink-600 fill-pink-300" />
              <div className="text-7xl sm:text-8xl font-black number-stroke leading-none mb-2">1</div>
              <div className="w-full h-1 bg-amber-700/30 rounded-full my-2" />
              <div className="w-16 h-16 sm:w-20 sm:h-20 mt-1 animate-bounce"><Art n={1} /></div>
            </div>

            <div className="flex flex-col items-center gap-3">
              <button onClick={start} aria-label="Mulai belajar" className="play-btn btn-bounce w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-b from-amber-400 via-orange-500 to-orange-600 border-8 border-white shadow-bubbly-orange flex items-center justify-center">
                <Play className="w-14 h-14 sm:w-16 sm:h-16 ml-2 text-white fill-white" strokeLinejoin="round" />
              </button>
              <span className="bg-white/95 text-orange-600 font-extrabold px-5 py-1.5 rounded-full text-base sm:text-lg shadow border-2 border-orange-300">Mulai Belajar!</span>
            </div>
          </div>

          <div className="text-center bg-white/90 backdrop-blur-sm px-5 py-2 rounded-2xl border-2 border-sky-200 shadow-sm text-slate-700 text-xs sm:text-sm font-bold">
            Aplikasi edukasi interaktif mengenal angka 1–10 melalui gambar, animasi, dan suara.
          </div>
        </section>
      ) : (
        <main ref={appRef} className="relative z-20 flex-1 flex flex-col justify-between p-3 sm:p-5 max-w-6xl mx-auto w-full h-full">
          <header className="w-full flex flex-wrap items-center justify-between gap-2">
            <button onClick={home} aria-label="Kembali ke Beranda" className="btn-bounce bg-white hover:bg-sky-50 text-sky-600 border-4 border-sky-400 rounded-2xl px-3.5 py-2 font-extrabold text-sm sm:text-base shadow-bubbly flex items-center gap-1.5">
              <House className="w-5 h-5" strokeWidth={2.5} /><span className="hidden sm:inline">Beranda</span>
            </button>

            <div className="bg-white/95 p-1.5 rounded-full border-4 border-amber-400 shadow-bubbly flex items-center gap-1">
              <button onClick={() => reset(num, 'learn')} className={TAB + (mode === 'learn' ? TAB_ON : TAB_OFF)}><Apple className="w-4 h-4" strokeWidth={2.5} />Hitung 1–10</button>
              <button onClick={() => reset(num, 'quiz')} className={TAB + (mode === 'quiz' ? TAB_ON : TAB_OFF)}><Target className="w-4 h-4" strokeWidth={2.5} />Tebak Jumlah</button>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-white/95 border-4 border-yellow-400 rounded-2xl px-3 py-1.5 font-extrabold text-amber-600 text-sm sm:text-base shadow-bubbly flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-500" /><span>{done.length}</span><span className="text-slate-400 text-xs">/10</span>
              </div>
              <AudioBtn on={sound} onClick={toggleSound} cls="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl" />
              <button onClick={() => { note(5); setModal(true); }} aria-label="Info Hasil Testing" className="btn-bounce w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-400 border-4 border-white text-white shadow-bubbly flex items-center justify-center">
                <Check className="w-5 h-5" strokeWidth={4} />
              </button>
            </div>
          </header>

          <div className="w-full flex justify-center my-1.5 sm:my-2">
            <button onClick={speakInstruction} className="btn-bounce group bg-white/95 hover:bg-yellow-50 border-4 border-sky-400 rounded-full px-4 sm:px-7 py-2 sm:py-2.5 shadow-bubbly flex items-center gap-3 max-w-2xl">
              <span className="speaker-pulse w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-sky-500 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform"><Volume2 className="w-5 h-5" strokeWidth={2.5} /></span>
              <span className="text-slate-800 font-extrabold text-sm sm:text-lg md:text-xl text-left leading-snug">
                {mode === 'learn' ? `Ketuk setiap ${d.item} untuk menghitung sampai ${num}!` : `Pilih jumlah ${d.item} yang sesuai dengan angka ${num}!`}
              </span>
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center gap-2 sm:gap-5 w-full my-1">
            <button onClick={() => step(num > 1 ? num - 1 : 10)} aria-label="Angka Sebelumnya" className="btn-bounce shrink-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-b from-sky-400 to-blue-600 border-4 sm:border-6 border-white text-white shadow-bubbly-blue flex items-center justify-center">
              <ArrowLeft className="w-1/2 h-1/2" strokeWidth={3.5} />
            </button>

            <div className="wood-board wood-grain rounded-3xl sm:rounded-[2rem] p-4 sm:p-6 md:p-7 flex-1 max-w-3xl min-h-[290px] sm:min-h-[340px] md:min-h-[370px] flex flex-col justify-between">
              <Leaf className="absolute -top-5 -left-4 w-8 h-8 sm:w-10 sm:h-10 text-green-700 fill-green-400 pointer-events-none" />
              <Flower2 className="absolute -top-5 -right-4 w-8 h-8 sm:w-10 sm:h-10 text-orange-600 fill-yellow-300 pointer-events-none" />
              <Clover className="absolute -bottom-4 -left-4 w-8 h-8 sm:w-9 sm:h-9 text-green-700 fill-green-400 pointer-events-none" />

              {mode === 'learn' ? (
                <div className="w-full h-full flex-1 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex md:flex-col items-center justify-center gap-3 md:gap-2 md:w-1/3 md:border-r-4 md:border-amber-700/20 md:pr-4">
                    <button onClick={sayNumber} title="Ketuk untuk mendengar angka" className="btn-bounce flex flex-col items-center group">
                      <div ref={numRef} className="text-7xl sm:text-8xl md:text-9xl font-black number-stroke leading-none">{num}</div>
                      <div className="mt-1 bg-amber-800 text-amber-100 px-4 py-1 rounded-full text-base sm:text-xl font-extrabold tracking-wider uppercase shadow">{d.word}</div>
                    </button>
                    <div className="flex flex-col items-center gap-1.5 mt-1">
                      <div className="bg-white/90 border-2 border-amber-600 rounded-2xl px-3.5 py-1 text-center shadow-sm">
                        <span className="text-xs font-bold text-slate-500 block">Terhitung:</span>
                        <span className={`text-base sm:text-lg font-black ${counted.length === num ? 'text-emerald-600' : 'text-amber-600'}`}>{counted.length} / {num}</span>
                      </div>
                      <button onClick={autoCount} className="btn-bounce bg-emerald-500 hover:bg-emerald-400 text-white text-xs sm:text-sm font-extrabold px-3.5 py-1.5 rounded-full border-2 border-white shadow flex items-center gap-1">
                        <Play className="w-3.5 h-3.5 fill-white" />Hitung Semua
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 w-full flex flex-col items-center justify-center">
                    <div ref={gridRef} key={stage} className="w-full flex flex-wrap items-center justify-center gap-3 sm:gap-4 p-2 min-h-[180px] sm:min-h-[220px]">
                      {Array.from({ length: num }, (_, i) => {
                        const n = counted.indexOf(i) + 1;
                        return (
                          <button key={i} type="button" onClick={() => tap(i)} aria-label={`${d.item} ke-${i + 1}`}
                            className={`count-item relative ${sizeCls} rounded-2xl p-1.5 flex items-center justify-center border-2 shadow-sm transition-colors ${n ? 'bg-emerald-100/90 border-emerald-500 ring-4 ring-emerald-300' : 'bg-white/45 hover:bg-white/80 border-amber-500/40'}`}>
                            <Art n={num} />
                            {n > 0 && <span className="absolute -top-2.5 -right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500 text-white border-2 border-white font-black text-sm sm:text-base flex items-center justify-center shadow-md">{n}</span>}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-2 bg-white/85 text-amber-900 font-extrabold text-sm sm:text-base px-4 py-1 rounded-full border-2 border-amber-400">{num} {d.item}</div>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex-1 flex flex-col items-center justify-between gap-3">
                  <div className="flex items-center gap-3 bg-white/90 px-5 py-2 rounded-2xl border-3 border-amber-500 shadow-sm">
                    <span className="text-slate-700 font-extrabold text-base sm:text-xl">Cari kelompok berjumlah:</span>
                    <span className="text-4xl sm:text-5xl font-black number-stroke leading-none">{num}</span>
                  </div>
                  <div ref={quizRef} className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full flex-1 items-stretch my-1">
                    {choices.map((qty, idx) => {
                      const picked = fb && fb.qty === qty;
                      const mini = qty <= 3 ? 'w-11 h-11 sm:w-12 sm:h-12' : qty <= 6 ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-6 h-6 sm:w-7 sm:h-7';
                      return (
                        <button key={qty} type="button" onClick={(e) => answer(e, qty)}
                          className={`btn-bounce border-4 rounded-3xl p-3 flex flex-col items-center justify-center gap-2 shadow-bubbly min-h-[135px] ${picked && fb.ok ? 'border-emerald-500 bg-emerald-100 ring-4 ring-emerald-300' : picked ? 'border-rose-400 bg-rose-50' : 'bg-white/95 hover:bg-sky-50 border-amber-500'}`}>
                          <div className="flex flex-wrap items-center justify-center gap-1.5 flex-1">
                            {Array.from({ length: qty }, (_, i) => <div key={i} className={`${mini} pointer-events-none`}><Art n={num} /></div>)}
                          </div>
                          <span className="text-xs font-extrabold text-slate-400 bg-slate-100 px-3 py-0.5 rounded-full">Pilihan {idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className={FB + (fb?.ok ? 'text-white bg-emerald-600 shadow flex items-center gap-1.5' : fb ? 'text-rose-800 bg-rose-200' : 'text-amber-950 bg-amber-200/80')}>
                    {fb?.ok ? <><PartyPopper className="w-4 h-4" />Benar! Jumlahnya ada {num} {d.item}!</>
                      : fb ? `Yuk hitung lagi! Kotak itu berisi ${fb.qty}, cari yang jumlahnya ${num}!`
                      : `Ketuk kotak yang berisi ${num} ${d.item}!`}
                  </div>
                </div>
              )}
            </div>

            <button ref={nextRef} onClick={() => step(num < 10 ? num + 1 : 1)} aria-label="Angka Berikutnya" className="btn-bounce shrink-0 w-14 h-14 sm:w-18 sm:h-18 md:w-22 md:h-22 rounded-full bg-gradient-to-b from-amber-400 via-orange-500 to-orange-600 border-4 sm:border-6 border-white text-white shadow-bubbly-orange flex items-center justify-center">
              <ArrowRight className="w-1/2 h-1/2" strokeWidth={3.5} />
            </button>
          </div>

          <footer className="w-full pt-1 pb-1">
            <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar py-2.5 px-2">
              {NUMS.map(({ num: n }) => (
                <button key={n} onClick={() => step(n)} aria-label={`Angka ${n}`}
                  className={`btn-bounce relative shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-2xl font-black text-lg sm:text-xl border-4 transition-all flex items-center justify-center ${n === num ? 'bg-orange-500 text-white border-white scale-110 shadow-bubbly-orange' : done.includes(n) ? 'bg-emerald-500 text-white border-white shadow-bubbly-green' : 'bg-white text-sky-700 border-sky-300 hover:bg-sky-50 shadow'}`}>
                  {n}
                  {done.includes(n) && <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-yellow-300 flex items-center justify-center border border-white shadow"><Star className="w-3 h-3 fill-emerald-900 text-emerald-900" /></span>}
                </button>
              ))}
            </div>
          </footer>
        </main>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-8 border-emerald-500 max-w-xl w-full p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-lg">2</span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-800">Proses Testing & Kualitas Media</h3>
              </div>
              <button onClick={() => { note(2); setModal(false); }} aria-label="Tutup" className="btn-bounce w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center shadow"><X className="w-5 h-5" strokeWidth={4} /></button>
            </div>
            <div className="overflow-hidden rounded-2xl border-2 border-emerald-200 mb-4">
              <table className="w-full text-left border-collapse text-sm sm:text-base">
                <thead><tr className="bg-emerald-100 text-emerald-950 font-extrabold"><th className="p-2.5 sm:p-3">Aspek Pengujian</th><th className="p-2.5 sm:p-3">Hasil Pengamatan</th><th className="p-2.5 sm:p-3 text-center">Status</th></tr></thead>
                <tbody className="divide-y divide-emerald-100 font-bold text-slate-700">
                  {TESTS.map(([Icon, a, b], i) => (
                    <tr key={a} className={i % 2 ? 'bg-emerald-50/40' : ''}>
                      <td className="p-2.5 sm:p-3"><span className="flex items-center gap-2"><Icon className="w-4 h-4 shrink-0 text-emerald-700" />{a}</span></td>
                      <td className="p-2.5 sm:p-3">{b}</td>
                      <td className="p-2.5 sm:p-3"><CircleCheck className="w-6 h-6 mx-auto text-emerald-600" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button onClick={() => { unlock(); note(5, 'success'); say('test'); }} className="btn-bounce bg-sky-500 hover:bg-sky-400 text-white font-extrabold px-4 py-2 rounded-full text-sm shadow flex items-center gap-1.5"><Volume2 className="w-4 h-4" />Uji Suara Aplikasi</button>
              <button onClick={() => { note(2); setModal(false); }} className="btn-bounce bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-6 py-2 rounded-full text-sm shadow">Tutup & Lanjut Bermain</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
