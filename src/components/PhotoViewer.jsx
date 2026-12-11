import { useEffect } from 'react';
import { fileUrl } from '../api.js';

export default function PhotoViewer({ photo, onPrev, onNext, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'Escape') onClose();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onPrev, onNext, onClose]);

  return (
    <div className="viewer">
      <button className="v-close" onClick={onClose} aria-label="Close">✕</button>
      <button className="v-prev" onClick={onPrev} aria-label="Previous">‹</button>
      <button className="v-next" onClick={onNext} aria-label="Next">›</button>
      <div>
        <img src={fileUrl(photo.file)} alt={photo.caption || ''} />
        <p className="script viewer-caption">{photo.caption}</p>
      </div>
    </div>
  );
}
