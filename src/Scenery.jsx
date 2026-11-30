import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

const CLOUD_A = 'M35 65 H145 C162 65 172 54 172 41 C172 29 162 19 149 19 C145 8 133 2 120 4 C110 -3 93 -2 84 8 C72 3 57 9 53 21 C38 22 26 33 26 46 C26 57 30 65 35 65 Z';
const CLOUD_B = 'M40 70 H160 C178 70 190 58 190 43 C190 30 179 20 165 20 C160 8 147 2 133 4 C122 -4 103 -2 93 9 C80 4 63 10 59 23 C42 24 29 36 29 50 C29 61 34 70 40 70 Z';

const Cloud = ({ cls, vb, d, fill }) => (
  <div className={`cloud absolute ${cls}`}>
    <svg viewBox={vb} className="w-full h-auto drop-shadow-sm"><path d={d} fill={fill} /></svg>
  </div>
);

const Tree = ({ cls, c, dots, dotColor }) => (
  <div className={`${cls} hidden sm:block absolute w-28 md:w-36`}>
    <svg viewBox="0 0 140 180" className="w-full h-auto">
      <rect x="58" y="100" width="24" height="70" rx="6" fill="#92400e" />
      <circle cx="70" cy="75" r="46" fill={c[0]} /><circle cx="44" cy="88" r="32" fill="#22c55e" />
      <circle cx="96" cy="88" r="32" fill={c[1]} /><circle cx="70" cy="48" r="34" fill="#4ade80" />
      {dots.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={dotColor} />)}
    </svg>
  </div>
);

export function Scenery() {
  const root = useRef(null);
  const tufts = useMemo(() => Array.from({ length: window.innerWidth < 640 ? 10 : 18 }, (_, i) => i), []);

  useGSAP(() => {
    gsap.to('.sun-rays', { rotation: 360, svgOrigin: '70 70', duration: 38, repeat: -1, ease: 'none' });
    gsap.utils.toArray('.cloud').forEach((el, i) => {
      const dur = [46, 58, 38][i];
      gsap.fromTo(el, { x: '-35vw' }, { x: '115vw', duration: dur, repeat: -1, ease: 'none' }).progress([0.3, 0.55, 0.05][i]);
    });
    gsap.to('.tree-l', { rotation: 2.2, transformOrigin: '50% 100%', duration: 3.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.tree-r', { rotation: -2.2, transformOrigin: '50% 100%', duration: 3.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.blade', { rotation: (i) => (i % 2 ? -7 : 7), transformOrigin: '50% 100%', duration: (i) => 1.8 + (i % 4) * 0.35, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: 0.1 });
  }, { scope: root });

  return (
    <div ref={root} className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -top-8 -left-8 sm:top-3 sm:left-6 w-28 h-28 sm:w-36 sm:h-36 opacity-95">
        <svg viewBox="0 0 140 140" className="w-full h-full">
          <g className="sun-rays">
            <circle cx="70" cy="70" r="56" fill="#fef08a" opacity=".45" />
            <path d="M70 4 L77 24 L63 24 Z M70 136 L77 116 L63 116 Z M4 70 L24 77 L24 63 Z M136 70 L116 77 L116 63 Z M23 23 L40 33 L31 42 Z M117 117 L100 107 L109 98 Z M117 23 L107 40 L98 31 Z M23 117 L33 100 L42 109 Z" fill="#facc15" />
          </g>
          <circle cx="70" cy="70" r="36" fill="#fde047" stroke="#f59e0b" strokeWidth="4" />
          <circle cx="58" cy="64" r="4" fill="#92400e" /><circle cx="82" cy="64" r="4" fill="#92400e" />
          <path d="M58 76 Q70 86 82 76" stroke="#92400e" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      </div>
      <Cloud cls="top-8 w-32 sm:w-44 opacity-95" vb="0 0 180 80" d={CLOUD_A} fill="#fff" />
      <Cloud cls="top-16 w-36 sm:w-52 opacity-90" vb="0 0 200 85" d={CLOUD_B} fill="#fff" />
      <Cloud cls="top-5 w-28 sm:w-40 opacity-85" vb="0 0 180 80" d={CLOUD_A} fill="#f0f9ff" />
      <svg viewBox="0 0 1440 360" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-[38vh] sm:h-[42vh]">
        <path d="M0,140 Q320,40 720,130 T1440,100 L1440,360 L0,360 Z" fill="#65a30d" opacity=".55" />
        <path d="M0,180 Q440,100 900,175 T1440,150 L1440,360 L0,360 Z" fill="#4ade80" />
        <path d="M0,235 Q360,195 760,230 T1440,210 L1440,360 L0,360 Z" fill="#22c55e" />
      </svg>
      <Tree cls="tree-l bottom-[16%] left-[2%]" c={['#16a34a', '#15803d']} dots={[[52, 72], [88, 82]]} dotColor="#ef4444" />
      <Tree cls="tree-r bottom-[17%] right-[2%]" c={['#15803d', '#16a34a']} dots={[[62, 66], [85, 76]]} dotColor="#facc15" />
      <div className="absolute bottom-0 left-0 w-full h-20 flex justify-around items-end px-4">
        {tufts.map((i) => (
          <svg key={i} viewBox="0 0 60 60" className="blade w-10 h-10 sm:w-14 sm:h-14">
            <path d="M30 58 Q22 30 10 18 Q24 34 30 58 Z" fill="#15803d" /><path d="M30 58 Q30 22 30 10 Q34 28 30 58 Z" fill="#16a34a" /><path d="M30 58 Q38 30 50 20 Q36 36 30 58 Z" fill="#15803d" />
            {i % 3 === 0 && <><circle cx="30" cy="12" r="6" fill="#fef08a" /><circle cx="30" cy="12" r="2.5" fill="#f97316" /></>}
          </svg>
        ))}
      </div>
    </div>
  );
}

export function Mascot() {
  const ref = useRef(null);
  useGSAP(() => { gsap.to('.wave-arm', { rotation: 16, svgOrigin: '155 168', duration: 0.65, repeat: -1, yoyo: true, ease: 'sine.inOut' }); }, { scope: ref });
  const o = '#1e293b';
  return (
    <div ref={ref} className="w-40 sm:w-48 md:w-56 drop-shadow-xl">
      <svg viewBox="0 0 220 240" className="w-full h-auto">
        <path d="M65 165 C65 140 155 140 155 165 L165 230 L55 230 Z" fill="#fff" stroke={o} strokeWidth="4" />
        <path d="M75 165 L145 165 L152 230 L68 230 Z" fill="#ef4444" stroke={o} strokeWidth="4" />
        <rect x="82" y="152" width="12" height="32" rx="4" fill="#dc2626" stroke={o} strokeWidth="3" />
        <rect x="126" y="152" width="12" height="32" rx="4" fill="#dc2626" stroke={o} strokeWidth="3" />
        <circle cx="88" cy="176" r="4" fill="#facc15" /><circle cx="132" cy="176" r="4" fill="#facc15" />
        <g className="wave-arm">
          <path d="M152 168 Q185 145 192 122" stroke="#fed7aa" strokeWidth="18" strokeLinecap="round" fill="none" />
          <path d="M152 168 Q185 145 192 122" stroke={o} strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="194" cy="118" r="12" fill="#fed7aa" stroke={o} strokeWidth="3.5" />
        </g>
        <circle cx="110" cy="95" r="54" fill="#fed7aa" stroke={o} strokeWidth="4" />
        <path d="M54 90 C50 45 85 26 115 28 C148 30 170 52 166 90 C156 68 140 58 122 62 C105 66 92 52 76 62 C64 70 58 80 54 90 Z" fill="#78350f" stroke={o} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="90" cy="94" r="7" fill={o} /><circle cx="92" cy="91" r="2.5" fill="#fff" />
        <circle cx="130" cy="94" r="7" fill={o} /><circle cx="132" cy="91" r="2.5" fill="#fff" />
        <ellipse cx="78" cy="108" rx="8" ry="5" fill="#fca5a5" opacity=".8" /><ellipse cx="142" cy="108" rx="8" ry="5" fill="#fca5a5" opacity=".8" />
        <path d="M94 114 Q110 132 126 114 Z" fill="#ef4444" stroke={o} strokeWidth="3.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
