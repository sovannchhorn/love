import { useEffect } from 'react';
import { fileUrl } from '../api.js';
import { isVideoFile } from '../utils.js';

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

  const url = fileUrl(photo.file);

  return (
    <div className="viewer">
      <button className="v-close" onClick={onClose} aria-label="Close">✕</button>
      <button className="v-prev" onClick={onPrev} aria-label="Previous">‹</button>
      <button className="v-next" onClick={onNext} aria-label="Next">›</button>
      <div>
        {isVideoFile(photo.file) ? (
          <video src={url} controls autoPlay playsInline />
        ) : (
          <img src={url} alt={photo.caption || ''} />
        )}
        <p className="script viewer-caption">{photo.caption}</p>
      </div>
    </div>
  );
}
