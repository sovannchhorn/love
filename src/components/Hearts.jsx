import { useMemo } from 'react';

const SYMBOLS = ['❤', '💗', '💖', '💕', '🌸'];

export default function Hearts({ count = 14 }) {
  const hearts = useMemo(() => Array.from({ length: count }, () => ({
    left: Math.random() * 100,
    size: 14 + Math.random() * 24,
    duration: 9 + Math.random() * 9,
    delay: -Math.random() * 12,
    symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
  })), [count]);

  return hearts.map((h, i) => (
    <span key={i} className="fl" aria-hidden="true"
      style={{ left: `${h.left}vw`, fontSize: h.size, '--d': `${h.duration}s`, '--w': `${h.delay}s` }}>
      {h.symbol}
    </span>
  ));
}
