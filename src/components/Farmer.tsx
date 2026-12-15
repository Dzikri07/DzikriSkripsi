import { useEffect, useRef } from 'react';
import anime from 'animejs';
import type { FarmerPose } from '../types';
import { prefersReducedMotion } from '../lib/motion';

interface FarmerProps {
  pose?: FarmerPose;
  size?: number;
  className?: string;
}

/**
 * Maskot Petani Sawi berlapis SVG dengan bagian terpisah,
 * ekspresi mata/alis/mulut dinamis, dan animasi spring via anime.js v3.
 */
export function Farmer({ pose = 'idle', size = 168, className = '' }: FarmerProps) {
  const rootRef = useRef<SVGSVGElement | null>(null);
  const bodyGroupRef = useRef<SVGGElement | null>(null);
  const headGroupRef = useRef<SVGGElement | null>(null);
  const hatGroupRef = useRef<SVGGElement | null>(null);
  const leftArmRef = useRef<SVGGElement | null>(null);
  const rightArmRef = useRef<SVGGElement | null>(null);
  const leftLegRef = useRef<SVGGElement | null>(null);
  const rightLegRef = useRef<SVGGElement | null>(null);
  const eyesRef = useRef<SVGGElement | null>(null);
  const pupilsRef = useRef<SVGGElement | null>(null);
  const eyebrowsRef = useRef<SVGGElement | null>(null);
  const walletRef = useRef<SVGGElement | null>(null);
  const binocularRef = useRef<SVGGElement | null>(null);
  const glowRef = useRef<SVGCircleElement | null>(null);

  // Kedip mata acak pada pose dengan mata terbuka
  useEffect(() => {
    if (
      prefersReducedMotion() ||
      pose === 'binocular' ||
      pose === 'laugh' ||
      pose === 'jump'
    ) {
      return;
    }
    let timerId: number | undefined;
    let cancelled = false;

    const scheduleBlink = () => {
      const delay = 2000 + Math.random() * 2400;
      timerId = window.setTimeout(() => {
        if (cancelled || !eyesRef.current) return;
        anime({
          targets: eyesRef.current,
          scaleY: [1, 0.08, 1],
          duration: 200,
          easing: 'easeInOutQuad',
          complete: () => {
            if (!cancelled) scheduleBlink();
          },
        });
      }, delay);
    };

    scheduleBlink();
    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [pose]);

  // Animasi utama per pose
  useEffect(() => {
    const allTargets = [
      bodyGroupRef.current,
      headGroupRef.current,
      hatGroupRef.current,
      leftArmRef.current,
      rightArmRef.current,
      leftLegRef.current,
      rightLegRef.current,
      pupilsRef.current,
      eyebrowsRef.current,
      walletRef.current,
      binocularRef.current,
      glowRef.current,
    ].filter(Boolean);

    anime.remove(allTargets);

    const reduced = prefersReducedMotion();
    const baseSpring = 'spring(1, 80, 11, 0)';

    if (reduced) {
      if (walletRef.current) {
        walletRef.current.style.opacity = pose === 'wallet' ? '1' : '0';
      }
      if (binocularRef.current) {
        binocularRef.current.style.opacity = pose === 'binocular' ? '1' : '0';
      }
      if (glowRef.current) {
        glowRef.current.style.opacity = pose === 'glow' ? '0.65' : '0';
      }
      return;
    }

    // Aksesori dompet & teropong
    anime({
      targets: walletRef.current,
      opacity: pose === 'wallet' ? 1 : 0,
      scale: pose === 'wallet' ? [0.4, 1.05, 1] : 0.6,
      translateY: pose === 'wallet' ? [14, -4, 0] : 8,
      translateX: pose === 'wallet' ? [0, 8] : 0,
      duration: 420,
      easing: baseSpring,
    });

    anime({
      targets: binocularRef.current,
      opacity: pose === 'binocular' ? 1 : 0,
      scale: pose === 'binocular' ? [0.7, 1] : 0.7,
      duration: 360,
      easing: baseSpring,
    });

    if (pose === 'glow') {
      anime({
        targets: glowRef.current,
        opacity: [0.35, 0.75],
        scale: [0.95, 1.08],
        duration: 1200,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else {
      anime({
        targets: glowRef.current,
        opacity: 0,
        scale: 0.9,
        duration: 240,
        easing: 'easeOutQuad',
      });
    }

    const resetMember = (el: SVGGElement | null) => {
      if (!el) return;
      anime({
        targets: el,
        translateX: 0,
        translateY: 0,
        rotate: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 280,
        easing: 'easeOutQuad',
      });
    };

    resetMember(leftArmRef.current);
    resetMember(rightArmRef.current);
    resetMember(leftLegRef.current);
    resetMember(rightLegRef.current);
    resetMember(headGroupRef.current);
    resetMember(hatGroupRef.current);
    resetMember(bodyGroupRef.current);
    resetMember(pupilsRef.current);
    resetMember(eyebrowsRef.current);

    if (pose === 'idle') {
      anime({
        targets: bodyGroupRef.current,
        translateY: [0, -3],
        duration: 1600,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: headGroupRef.current,
        rotate: [-1.5, 1.5],
        duration: 2400,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else if (pose === 'wave') {
      anime({
        targets: bodyGroupRef.current,
        translateY: [0, -3],
        duration: 900,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: rightArmRef.current,
        rotate: [-128, -92],
        duration: 380,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: headGroupRef.current,
        rotate: [-4, 4],
        duration: 780,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else if (pose === 'think') {
      anime({
        targets: headGroupRef.current,
        rotate: 7,
        duration: 460,
        easing: baseSpring,
      });
      anime({
        targets: pupilsRef.current,
        translateX: 2.2,
        translateY: -1.8,
        duration: 380,
        easing: baseSpring,
      });
      anime({
        targets: eyebrowsRef.current,
        translateY: -2,
        duration: 380,
        easing: baseSpring,
      });
      anime({
        targets: rightArmRef.current,
        rotate: -110,
        translateX: -6,
        translateY: -6,
        duration: 480,
        easing: baseSpring,
      });
    } else if (pose === 'wallet') {
      // Pegang dompet dengan tangan kanan, mata melirik serius ke dompet
      anime({
        targets: headGroupRef.current,
        rotate: [-3, 5],
        duration: 600,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: pupilsRef.current,
        translateY: 2.4,
        translateX: 1.2,
        duration: 320,
        easing: baseSpring,
      });
      anime({
        targets: rightArmRef.current,
        rotate: [-42, -55],
        translateX: -8,
        duration: 440,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: leftArmRef.current,
        rotate: 22,
        duration: 380,
        easing: baseSpring,
      });
    } else if (pose === 'walk' || pose === 'binocular') {
      anime({
        targets: bodyGroupRef.current,
        translateY: [0, -4, 0],
        duration: 520,
        loop: true,
        easing: 'easeInOutQuad',
      });
      anime({
        targets: leftLegRef.current,
        rotate: [-16, 16],
        duration: 520,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: rightLegRef.current,
        rotate: [16, -16],
        duration: 520,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      if (pose === 'binocular') {
        anime({
          targets: [leftArmRef.current, rightArmRef.current],
          rotate: (el: Element) => (el === leftArmRef.current ? 112 : -112),
          duration: 400,
          easing: baseSpring,
        });
        anime({
          targets: headGroupRef.current,
          rotate: [-8, 8],
          duration: 1200,
          direction: 'alternate',
          loop: true,
          easing: 'easeInOutSine',
        });
      } else {
        anime({
          targets: leftArmRef.current,
          rotate: [14, -14],
          duration: 520,
          direction: 'alternate',
          loop: true,
          easing: 'easeInOutSine',
        });
        anime({
          targets: rightArmRef.current,
          rotate: [-14, 14],
          duration: 520,
          direction: 'alternate',
          loop: true,
          easing: 'easeInOutSine',
        });
      }
    } else if (pose === 'ready') {
      // Siap-siap: mata serius fokus, kedua tangan mengepal siap aksi
      anime({
        targets: bodyGroupRef.current,
        translateY: [0, -5, 0],
        duration: 620,
        loop: true,
        easing: 'easeInOutQuad',
      });
      anime({
        targets: leftArmRef.current,
        rotate: [55, 68],
        translateY: -4,
        duration: 310,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: rightArmRef.current,
        rotate: [-55, -68],
        translateY: -4,
        duration: 310,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: eyebrowsRef.current,
        translateY: 2.5,
        duration: 300,
        easing: baseSpring,
      });
    } else if (pose === 'laugh') {
      // Ketawa ceria: bahu & badan berguncang, tangan terangkat
      anime({
        targets: bodyGroupRef.current,
        translateY: [0, -6, 0],
        duration: 340,
        loop: true,
        easing: 'easeInOutQuad',
      });
      anime({
        targets: headGroupRef.current,
        rotate: [-4, 4],
        duration: 340,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: leftArmRef.current,
        rotate: [80, 105],
        duration: 340,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: rightArmRef.current,
        rotate: [-80, -105],
        duration: 340,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else if (pose === 'jump') {
      anime({
        targets: bodyGroupRef.current,
        translateY: [0, -24, 0],
        scaleY: [1, 1.06, 0.94, 1],
        duration: 680,
        loop: true,
        easing: 'easeInOutQuad',
      });
      anime({
        targets: leftArmRef.current,
        rotate: [0, 128, 0],
        duration: 680,
        loop: true,
        easing: 'easeInOutQuad',
      });
      anime({
        targets: rightArmRef.current,
        rotate: [0, -128, 0],
        duration: 680,
        loop: true,
        easing: 'easeInOutQuad',
      });
    } else if (pose === 'glow') {
      anime({
        targets: bodyGroupRef.current,
        translateY: [0, -7],
        duration: 1100,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
      anime({
        targets: rightArmRef.current,
        rotate: -90,
        duration: 520,
        easing: baseSpring,
      });
    }

    return () => {
      anime.remove(allTargets);
    };
  }, [pose]);

  const isHappyEyes = pose === 'laugh' || pose === 'jump';
  const isFocusedEyes = pose === 'ready' || pose === 'wallet';

  const mouthPath =
    pose === 'jump' || pose === 'laugh' || pose === 'glow'
      ? 'M 88 90 Q 100 107 112 90 Z'
      : pose === 'ready'
      ? 'M 90 93 Q 100 99 110 93'
      : pose === 'think' || pose === 'wallet'
      ? 'M 93 95 Q 100 92 107 95'
      : 'M 90 92 Q 100 101 110 92';

  return (
    <svg
      ref={rootRef}
      width={size}
      height={size}
      viewBox="0 0 200 220"
      className={`farmer-svg ${className}`}
      role="img"
      aria-label="Maskot Petani Sawi"
    >
      <defs>
        <radialGradient id="farmerGlowGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
          <stop offset="65%" stopColor="#86efac" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#86efac" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle
        ref={glowRef}
        cx="100"
        cy="118"
        r="86"
        fill="url(#farmerGlowGrad)"
        opacity="0"
        style={{ transformOrigin: '100px 118px' }}
      />

      <ellipse cx="100" cy="204" rx="44" ry="8" fill="#14532d" opacity="0.14" />

      <g ref={bodyGroupRef} style={{ transformOrigin: '100px 140px' }}>
        <g ref={leftLegRef} style={{ transformOrigin: '86px 162px' }}>
          <rect x="78" y="160" width="16" height="32" rx="7" fill="#1e3a8a" />
          <ellipse cx="84" cy="194" rx="12" ry="7" fill="#78350f" />
        </g>

        <g ref={rightLegRef} style={{ transformOrigin: '114px 162px' }}>
          <rect x="106" y="160" width="16" height="32" rx="7" fill="#1e3a8a" />
          <ellipse cx="116" cy="194" rx="12" ry="7" fill="#78350f" />
        </g>

        <g ref={leftArmRef} style={{ transformOrigin: '68px 118px' }}>
          <rect x="52" y="112" width="16" height="40" rx="8" fill="#fef08a" />
          <circle cx="60" cy="154" r="8" fill="#f3c69f" />
        </g>

        <g ref={rightArmRef} style={{ transformOrigin: '132px 118px' }}>
          <rect x="132" y="112" width="16" height="40" rx="8" fill="#fef08a" />
          <circle cx="140" cy="154" r="8" fill="#f3c69f" />
        </g>

        {/* Badan & overall */}
        <rect x="68" y="106" width="64" height="60" rx="20" fill="#fde047" />
        <path
          d="M 72 122 L 128 122 L 128 156 Q 128 166 116 166 L 84 166 Q 72 166 72 156 Z"
          fill="#22c55e"
        />
        <rect x="78" y="106" width="10" height="22" rx="4" fill="#16a34a" />
        <rect x="112" y="106" width="10" height="22" rx="4" fill="#16a34a" />
        <circle cx="83" cy="124" r="3" fill="#fef08a" />
        <circle cx="117" cy="124" r="3" fill="#fef08a" />

        <path
          d="M 86 136 L 114 136 L 114 150 Q 114 156 100 156 Q 86 156 86 150 Z"
          fill="#15803d"
        />
        <path
          d="M 100 140 Q 106 142 104 148 Q 98 148 100 140 Z"
          fill="#bbf7d0"
        />

        {/* Dompet muncul di tangan/saku (pose wallet) */}
        <g
          ref={walletRef}
          opacity="0"
          style={{ transformOrigin: '100px 134px' }}
        >
          <rect x="86" y="120" width="34" height="22" rx="5" fill="#92400e" />
          <rect x="88" y="122" width="30" height="6" rx="2" fill="#b45309" />
          <circle cx="112" cy="133" r="2.6" fill="#fde047" />
        </g>

        {/* Kepala */}
        <g ref={headGroupRef} style={{ transformOrigin: '100px 104px' }}>
          <rect x="92" y="96" width="16" height="14" rx="6" fill="#e6b084" />
          <circle cx="68" cy="78" r="8" fill="#f3c69f" />
          <circle cx="132" cy="78" r="8" fill="#f3c69f" />
          <rect x="70" y="48" width="60" height="58" rx="26" fill="#f7cfb0" />

          <ellipse cx="82" cy="84" rx="6" ry="3.5" fill="#fb7185" opacity="0.45" />
          <ellipse cx="118" cy="84" rx="6" ry="3.5" fill="#fb7185" opacity="0.45" />

          {/* Mata */}
          <g ref={eyesRef} style={{ transformOrigin: '100px 74px' }}>
            {isHappyEyes ? (
              <>
                <path
                  d="M 81 75 Q 87 68 93 75"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M 107 75 Q 113 68 119 75"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <circle cx="87" cy="74" r="6" fill="#ffffff" />
                <circle cx="113" cy="74" r="6" fill="#ffffff" />
                <g ref={pupilsRef} style={{ transformOrigin: '100px 74px' }}>
                  <circle cx="87" cy="74" r="3.6" fill="#1e293b" />
                  <circle cx="113" cy="74" r="3.6" fill="#1e293b" />
                  <circle cx="88.3" cy="72.4" r="1.3" fill="#ffffff" />
                  <circle cx="114.3" cy="72.4" r="1.3" fill="#ffffff" />
                </g>
              </>
            )}
          </g>

          {/* Alis ekspresif */}
          <g ref={eyebrowsRef} style={{ transformOrigin: '100px 65px' }}>
            {isFocusedEyes ? (
              <>
                <path
                  d="M 80 64 L 93 67"
                  fill="none"
                  stroke="#78350f"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 120 64 L 107 67"
                  fill="none"
                  stroke="#78350f"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <path
                  d="M 81 66 Q 87 63 92 66"
                  fill="none"
                  stroke="#78350f"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 108 66 Q 113 63 119 66"
                  fill="none"
                  stroke="#78350f"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>

          {/* Mulut */}
          <path
            d={mouthPath}
            fill={
              pose === 'jump' || pose === 'laugh' || pose === 'glow'
                ? '#dc2626'
                : 'none'
            }
            stroke="#7c2d12"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Teropong */}
          <g
            ref={binocularRef}
            opacity="0"
            style={{ transformOrigin: '100px 74px' }}
          >
            <rect x="75" y="66" width="20" height="16" rx="5" fill="#334155" />
            <rect x="105" y="66" width="20" height="16" rx="5" fill="#334155" />
            <rect x="93" y="70" width="14" height="7" rx="2" fill="#475569" />
            <circle cx="85" cy="74" r="5" fill="#38bdf8" />
            <circle cx="115" cy="74" r="5" fill="#38bdf8" />
          </g>

          {/* Topi caping */}
          <g ref={hatGroupRef} style={{ transformOrigin: '100px 54px' }}>
            <path
              d="M 40 56 Q 100 12 160 56 Q 100 64 40 56 Z"
              fill="#eab308"
              stroke="#ca8a04"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M 62 49 Q 100 22 138 49"
              fill="none"
              stroke="#fef08a"
              strokeWidth="2"
              opacity="0.7"
            />
            <path
              d="M 74 52 Q 100 57 126 52"
              fill="none"
              stroke="#16a34a"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
