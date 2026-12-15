import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion';

interface SpeechBubbleProps {
  text: string;
  tail?: 'bottom' | 'left';
  speedMs?: number;
}

/**
 * Gelembung ucapan petani dengan efek mengetik halus.
 * Menghormati prefers-reduced-motion dengan menampilkan teks langsung.
 */
export function SpeechBubble({
  text,
  tail = 'bottom',
  speedMs = 22,
}: SpeechBubbleProps) {
  const [visibleCount, setVisibleCount] = useState(() =>
    prefersReducedMotion() ? text.length : 0
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setVisibleCount(text.length);
      return;
    }

    setVisibleCount(0);
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 1;
      setVisibleCount(idx);
      if (idx >= text.length) {
        window.clearInterval(interval);
      }
    }, speedMs);

    return () => window.clearInterval(interval);
  }, [text, speedMs]);

  const displayed = text.slice(0, visibleCount);
  const isTyping = visibleCount < text.length;

  return (
    <div
      className={`speech-bubble speech-bubble--${tail}`}
      role="status"
      aria-live="polite"
    >
      <p className="speech-bubble__text">
        {displayed}
        {isTyping && <span className="speech-bubble__cursor" aria-hidden="true">|</span>}
      </p>
    </div>
  );
}
