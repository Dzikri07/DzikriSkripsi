import { useEffect, useRef } from 'react';
import anime from 'animejs';
import { prefersReducedMotion } from '../lib/motion';

interface TutorialSceneProps {
  step: 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * Ilustrasi sudut pandang orang pertama (First-Person POV) yang detail,
 * memperlihatkan tangan memegang alat & bahan serta animasi anime.js yang halus.
 */
export function TutorialScene({ step }: TutorialSceneProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const root = svgRef.current;
    if (!root || prefersReducedMotion()) return;

    const targets = root.querySelectorAll('[data-anim]');
    anime.remove(targets);

    if (step === 1) {
      // Gunting membuka-menutup & maju memotong botol
      anime({
        targets: root.querySelector('[data-anim="blade-top"]'),
        rotate: [-14, 2],
        duration: 480,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutQuad',
      });
      anime({
        targets: root.querySelector('[data-anim="blade-bottom"]'),
        rotate: [14, -2],
        duration: 480,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutQuad',
      });
      anime({
        targets: root.querySelector('[data-anim="right-hand-cut"]'),
        translateX: [0, -10],
        duration: 1800,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else if (step === 2) {
      // Tangan memasukkan sumbu flanel ke lubang tutup botol
      anime({
        targets: root.querySelector('[data-anim="wick-hand"]'),
        translateY: [-8, 8],
        duration: 1100,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: root.querySelector('[data-anim="wick-strand"]'),
        translateY: [-5, 7],
        duration: 1100,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else if (step === 3) {
      // Tetesan air jatuh ke rockwool & tunas tumbuh
      anime({
        targets: root.querySelector('[data-anim="water-drop"]'),
        translateY: [0, 26],
        opacity: [1, 0],
        duration: 1100,
        loop: true,
        easing: 'easeInQuad',
      });
      anime({
        targets: root.querySelector('[data-anim="sprout"]'),
        scale: [0.85, 1.06],
        duration: 1300,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else if (step === 4) {
      // Tangan mengaduk larutan & riak air bergerak
      anime({
        targets: root.querySelector('[data-anim="stir-hand"]'),
        translateX: [-12, 12],
        rotate: [-6, 6],
        duration: 950,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: root.querySelector('[data-anim="water-ripple"]'),
        scaleX: [0.92, 1.08],
        opacity: [0.45, 0.85],
        duration: 950,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else if (step === 5) {
      // Kedua tangan menurunkan netpot hingga celah udara 1-2 cm
      anime({
        targets: root.querySelector('[data-anim="netpot-drop"]'),
        translateY: [-8, 2],
        duration: 1300,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else if (step === 6) {
      // Sinar matahari pagi & daun bergoyang segar
      anime({
        targets: root.querySelector('[data-anim="sun-rays"]'),
        opacity: [0.35, 0.75],
        duration: 1500,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: root.querySelector('[data-anim="plant-fresh"]'),
        rotate: [-2.5, 2.5],
        duration: 1600,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    }

    return () => {
      anime.remove(targets);
    };
  }, [step]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 180"
      className="tutorial-scene-svg"
      role="img"
      aria-label={`Ilustrasi first-person langkah ${step}`}
    >
      <defs>
        <linearGradient id="deskMatGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2ece5" />
          <stop offset="100%" stopColor="#cbdcd0" />
        </linearGradient>
        <linearGradient id="plasticGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.88" />
          <stop offset="30%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="70%" stopColor="#bae6fd" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbd5b5" />
          <stop offset="100%" stopColor="#eab68d" />
        </linearGradient>
        <linearGradient id="sunBeamGrad" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Meja kerja berperspektif (POV melihat ke bawah ke meja) */}
      <rect x="0" y="0" width="320" height="180" fill="#f3f7f2" />
      <polygon points="16,42 304,42 320,180 0,180" fill="url(#deskMatGrad)" />
      {/* Garis grid alas potong agar terasa perspektif nyata */}
      <line x1="40" y1="76" x2="280" y2="76" stroke="#b6cbbd" strokeWidth="1" />
      <line x1="25" y1="114" x2="295" y2="114" stroke="#b6cbbd" strokeWidth="1" />
      <line x1="10" y1="152" x2="310" y2="152" stroke="#b6cbbd" strokeWidth="1" />

      {/* LANGKAH 1: Tangan kiri memegang botol, tangan kanan menggunting */}
      {step === 1 && (
        <g>
          {/* Bayangan botol di alas */}
          <ellipse cx="144" cy="146" rx="54" ry="11" fill="#1e293b" opacity="0.12" />

          {/* Botol plastik 1.5L miring sedikit di meja */}
          <g transform="translate(86, 46) rotate(-6 55 55)">
            <rect
              x="22"
              y="26"
              width="70"
              height="96"
              rx="14"
              fill="url(#plasticGrad)"
              stroke="#38bdf8"
              strokeWidth="2"
            />
            {/* Leher & tutup botol */}
            <path d="M36 26 L44 10 L70 10 L78 26 Z" fill="url(#plasticGrad)" stroke="#38bdf8" strokeWidth="2" />
            <rect x="43" y="2" width="28" height="10" rx="3" fill="#0284c7" />
            {/* Kilau plastik */}
            <rect x="31" y="34" width="7" height="76" rx="3.5" fill="#ffffff" opacity="0.55" />
            {/* Garis potong 1/3 atas */}
            <line
              x1="18"
              y1="52"
              x2="96"
              y2="52"
              stroke="#ef4444"
              strokeWidth="2.4"
              strokeDasharray="5 4"
            />
          </g>

          {/* Tangan kiri (POV dari bawah-kiri) menggenggam badan botol */}
          <g>
            <path
              d="M -10 185 L 48 120 L 76 138 L 28 192 Z"
              fill="#fef08a"
              stroke="#eab308"
              strokeWidth="1.5"
            />
            {/* Pergelangan & telapak */}
            <path
              d="M 48 118 Q 74 96 108 104 Q 116 112 106 122 L 74 140 Z"
              fill="url(#skinGrad)"
              stroke="#d49b72"
              strokeWidth="1.5"
            />
            {/* Jari menggenggam sisi botol */}
            <rect x="94" y="102" width="24" height="9" rx="4.5" fill="url(#skinGrad)" stroke="#d49b72" strokeWidth="1.2" />
            <rect x="96" y="112" width="25" height="9" rx="4.5" fill="url(#skinGrad)" stroke="#d49b72" strokeWidth="1.2" />
            <rect x="93" y="122" width="22" height="9" rx="4.5" fill="url(#skinGrad)" stroke="#d49b72" strokeWidth="1.2" />
          </g>

          {/* Tangan kanan (POV dari kanan) memegang gunting dan memotong */}
          <g data-anim="right-hand-cut">
            {/* Gunting */}
            <g transform="translate(168, 72)">
              {/* Bilah atas */}
              <g data-anim="blade-top" style={{ transformOrigin: '34px 20px' }}>
                <path d="M 34 20 L -18 14 L 30 25 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
                <ellipse cx="54" cy="10" rx="14" ry="8" fill="none" stroke="#f59e0b" strokeWidth="4.5" />
              </g>
              {/* Bilah bawah */}
              <g data-anim="blade-bottom" style={{ transformOrigin: '34px 20px' }}>
                <path d="M 34 20 L -16 29 L 30 16 Z" fill="#94a3b8" stroke="#475569" strokeWidth="1.4" />
                <ellipse cx="54" cy="30" rx="14" ry="8" fill="none" stroke="#f59e0b" strokeWidth="4.5" />
              </g>
              <circle cx="34" cy="20" r="2.8" fill="#334155" />
            </g>

            {/* Tangan kanan menggenggam gagang gunting */}
            <path
              d="M 224 72 Q 254 68 272 94 L 330 144 L 298 186 L 236 122 Q 214 104 224 72 Z"
              fill="url(#skinGrad)"
              stroke="#d49b72"
              strokeWidth="1.5"
            />
            <path
              d="M 268 112 L 334 150 L 310 188 L 246 138 Z"
              fill="#fef08a"
              stroke="#eab308"
              strokeWidth="1.5"
            />
          </g>
        </g>
      )}

      {/* LANGKAH 2: Memasukkan sumbu kain flanel lewat tutup botol */}
      {step === 2 && (
        <g>
          <ellipse cx="160" cy="154" rx="52" ry="10" fill="#1e293b" opacity="0.12" />
          {/* Wadah bawah botol */}
          <path
            d="M 116 84 L 204 84 L 200 150 Q 200 156 192 156 L 128 156 Q 120 156 120 150 Z"
            fill="url(#plasticGrad)"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          {/* Corong atas terbalik */}
          <path
            d="M 112 64 L 208 64 L 176 106 L 144 106 Z"
            fill="url(#plasticGrad)"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <rect x="144" y="102" width="32" height="9" rx="3" fill="#0284c7" />

          {/* Sumbu flanel */}
          <path
            data-anim="wick-strand"
            d="M 157 44 Q 162 96 158 148"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Tangan kiri menahan corong */}
          <path
            d="M -6 142 L 96 86 Q 114 82 118 96 L 106 108 L 12 178 Z"
            fill="url(#skinGrad)"
            stroke="#d49b72"
            strokeWidth="1.5"
          />
          {/* Tangan kanan menjepit & mendorong sumbu flanel ke bawah */}
          <g data-anim="wick-hand">
            <path
              d="M 164 38 Q 186 24 226 30 L 326 62 L 314 98 L 210 62 Q 178 58 164 48 Z"
              fill="url(#skinGrad)"
              stroke="#d49b72"
              strokeWidth="1.5"
            />
            <ellipse cx="162" cy="44" rx="10" ry="6" fill="url(#skinGrad)" stroke="#d49b72" strokeWidth="1.2" />
          </g>
        </g>
      )}

      {/* LANGKAH 3: Semai benih & tetes air pada rockwool */}
      {step === 3 && (
        <g>
          {/* Tray semai perspektif */}
          <polygon points="74,98 246,98 262,152 58,152" fill="#64748b" />
          <polygon points="82,92 238,92 252,140 68,140" fill="#94a3b8" />

          {/* 3 dadu rockwool */}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${94 + i * 48}, 86)`}>
              <rect x="0" y="10" width="36" height="32" rx="4" fill="#d9f99d" stroke="#84cc16" strokeWidth="1.8" />
              <ellipse cx="18" cy="18" rx="5" ry="3" fill="#4d7c0f" opacity="0.35" />
              {i < 2 && <circle cx="18" cy="18" r="2.5" fill="#78350f" />}
              {i === 2 && (
                <g data-anim="sprout" style={{ transformOrigin: '18px 18px' }}>
                  <path d="M 18 18 L 18 2" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
                  <ellipse cx="12" cy="2" rx="6" ry="3.5" transform="rotate(-15 12 2)" fill="#4ade80" />
                  <ellipse cx="24" cy="2" rx="6" ry="3.5" transform="rotate(15 24 2)" fill="#22c55e" />
                </g>
              )}
            </g>
          ))}

          {/* Tangan kanan memegang pipet / botol semprot meneteskan air */}
          <g transform="translate(150, 10)">
            <path
              d="M 38 22 L 176 -6 L 184 30 L 48 48 Z"
              fill="url(#skinGrad)"
              stroke="#d49b72"
              strokeWidth="1.5"
            />
            <path d="M 10 42 L 46 22 L 52 38 L 14 48 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.6" />
            <path
              data-anim="water-drop"
              d="M 10 52 Q 16 62 10 68 Q 4 62 10 52 Z"
              fill="#0ea5e9"
            />
          </g>
        </g>
      )}

      {/* LANGKAH 4: Menuang Pekatan A & B terpisah lalu mengaduk */}
      {step === 4 && (
        <g>
          {/* Botol A & B di sisi meja */}
          <g transform="translate(24, 54)">
            <rect x="0" y="18" width="34" height="66" rx="7" fill="#fecaca" stroke="#ef4444" strokeWidth="2" />
            <rect x="9" y="8" width="16" height="10" rx="2" fill="#dc2626" />
            <text x="12" y="56" fontSize="14" fontWeight="800" fill="#991b1b">A</text>
          </g>
          <g transform="translate(68, 54)">
            <rect x="0" y="18" width="34" height="66" rx="7" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="2" />
            <rect x="9" y="8" width="16" height="10" rx="2" fill="#1d4ed8" />
            <text x="12" y="56" fontSize="14" fontWeight="800" fill="#1e3a8a">B</text>
          </g>

          {/* Ember air larutan */}
          <path
            d="M 134 62 L 246 62 L 234 156 L 146 156 Z"
            fill="url(#plasticGrad)"
            stroke="#0ea5e9"
            strokeWidth="2.2"
          />
          <path d="M 139 88 L 241 88 L 234 156 L 146 156 Z" fill="#7dd3fc" opacity="0.55" />
          <ellipse
            data-anim="water-ripple"
            cx="190"
            cy="88"
            rx="46"
            ry="8"
            fill="#bae6fd"
            stroke="#38bdf8"
            strokeWidth="1.5"
            style={{ transformOrigin: '190px 88px' }}
          />

          {/* Tangan kanan memegang sendok pengaduk */}
          <g data-anim="stir-hand" style={{ transformOrigin: '205px 30px' }}>
            <line x1="196" y1="24" x2="184" y2="128" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <path
              d="M 192 16 Q 214 6 244 18 L 328 58 L 314 92 L 224 46 Q 196 38 192 16 Z"
              fill="url(#skinGrad)"
              stroke="#d49b72"
              strokeWidth="1.5"
            />
          </g>
        </g>
      )}

      {/* LANGKAH 5: Penampang close-up netpot + celah udara 1-2 cm */}
      {step === 5 && (
        <g>
          {/* Bak nutrisi cross-section */}
          <rect x="86" y="72" width="148" height="90" rx="12" fill="url(#plasticGrad)" stroke="#0ea5e9" strokeWidth="2.2" />
          {/* Air nutrisi */}
          <rect x="89" y="106" width="142" height="53" rx="9" fill="#38bdf8" opacity="0.45" />
          {/* Tutup wadah */}
          <rect x="78" y="66" width="164" height="10" rx="5" fill="#94a3b8" />

          {/* Kedua tangan menurunkan netpot */}
          <g data-anim="netpot-drop">
            {/* Netpot + bibit sawi */}
            <path d="M 132 54 L 188 54 L 180 86 L 140 86 Z" fill="#64748b" />
            <rect x="155" y="86" width="10" height="62" rx="4" fill="#f43f5e" />
            <path d="M 160 54 L 160 28" stroke="#16a34a" strokeWidth="3.5" />
            <ellipse cx="146" cy="28" rx="14" ry="7" transform="rotate(-18 146 28)" fill="#4ade80" />
            <ellipse cx="174" cy="28" rx="14" ry="7" transform="rotate(18 174 28)" fill="#22c55e" />

            {/* Tangan kiri & kanan memegang pinggir netpot */}
            <path d="M -8 76 L 122 52 Q 134 50 134 62 L 116 68 L 4 114 Z" fill="url(#skinGrad)" stroke="#d49b72" strokeWidth="1.5" />
            <path d="M 328 76 L 198 52 Q 186 50 186 62 L 204 68 L 316 114 Z" fill="url(#skinGrad)" stroke="#d49b72" strokeWidth="1.5" />
          </g>

          {/* Indikator Celah Udara 1-2 cm */}
          <line x1="246" y1="86" x2="246" y2="106" stroke="#f59e0b" strokeWidth="2.5" />
          <line x1="241" y1="86" x2="251" y2="86" stroke="#f59e0b" strokeWidth="2" />
          <line x1="241" y1="106" x2="251" y2="106" stroke="#f59e0b" strokeWidth="2" />
          <text x="255" y="99" fontSize="10" fontWeight="800" fill="#b45309">
            Celah 1–2 cm
          </text>
        </g>
      )}

      {/* LANGKAH 6: Wadah berlapis pelindung gelap di bawah sinar matahari pagi */}
      {step === 6 && (
        <g>
          {/* Berkas cahaya matahari pagi */}
          <polygon data-anim="sun-rays" points="250,0 320,0 320,76 140,150 96,120" fill="url(#sunBeamGrad)" />
          <circle cx="286" cy="28" r="18" fill="#fde047" stroke="#eab308" strokeWidth="2" />

          {/* Wadah gelap anti-lumut */}
          <rect x="108" y="82" width="104" height="78" rx="12" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <rect x="108" y="106" width="104" height="14" fill="#334155" />
          <path d="M 134 72 L 186 72 L 180 86 L 140 86 Z" fill="#94a3b8" />

          {/* Sawi tumbuh segar */}
          <g data-anim="plant-fresh" style={{ transformOrigin: '160px 72px' }}>
            <ellipse cx="136" cy="54" rx="18" ry="9" transform="rotate(-24 136 54)" fill="#22c55e" />
            <ellipse cx="184" cy="54" rx="18" ry="9" transform="rotate(24 184 54)" fill="#16a34a" />
            <ellipse cx="148" cy="40" rx="13" ry="18" transform="rotate(-12 148 40)" fill="#4ade80" />
            <ellipse cx="172" cy="40" rx="13" ry="18" transform="rotate(12 172 40)" fill="#4ade80" />
            <ellipse cx="160" cy="36" rx="12" ry="18" fill="#86efac" />
          </g>

          {/* Label pelindung */}
          <rect x="122" y="128" width="76" height="18" rx="9" fill="#0f172a" />
          <text x="160" y="140" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e2e8f0">
            Anti-Lumut
          </text>
        </g>
      )}
    </svg>
  );
}
