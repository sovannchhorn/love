import { useEffect, useState } from 'react';
import { fileUrl } from '../api.js';
import { useList } from '../hooks/useList.js';
import { isVideoFile } from '../utils.js';

const CONFETTI = ['🌸', '❤', '✨', '💗', '💖'];

export default function Surprise() {
  const { items: photos } = useList('photos');
  const [step, setStep] = useState(0); // 0 button, 1 gift, 2 revealed
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (step !== 2 || !photos.length) return;
    const id = setInterval(() => setSlide((s) => s + 1), 2800);
    return () => clearInterval(id);
  }, [step, photos.length]);

  const current = photos.length ? photos[slide % photos.length] : null;

  return (
    <div className="hero">
      <h2>A little surprise</h2>
      {step === 0 && <button className="main" onClick={() => setStep(1)}>Click If You Love Me</button>}
      {step === 1 && <button className="gift" aria-label="Open the gift" onClick={() => setStep(2)}>🎁</button>}
      {step === 2 && (
        <>
          <p className="script reveal">Every day with you is the best gift I could ever ask for.</p>
          <h1>I Love You Forever ❤️</h1>
          {current && (isVideoFile(current.file) ? (
            <video className="reveal-photo" src={fileUrl(current.file)} autoPlay muted loop playsInline />
          ) : (
            <img className="reveal-photo" src={fileUrl(current.file)} alt="Our memory" />
          ))}
          {Array.from({ length: 70 }, (_, i) => (
            <span key={i} className="pt" aria-hidden="true"
              style={{ left: `${Math.random() * 100}vw`, '--d': `${3 + Math.random() * 4}s`, animationDelay: `${Math.random() * 1.5}s`, fontSize: 14 + Math.random() * 16 }}>
              {CONFETTI[i % CONFETTI.length]}
            </span>
          ))}
        </>
      )}
    </div>
  );
}
