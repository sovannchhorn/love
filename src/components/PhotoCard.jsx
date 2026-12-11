import { fileUrl, patch, remove } from '../api.js';
import { formatDate, isVideoFile } from '../utils.js';

export default function PhotoCard({ photo, tilt, onOpen, onChange }) {
  const toggleFavorite = () => patch(`photos/${photo.id}`, { fav: photo.fav ? 0 : 1 }).then(onChange);
  const editCaption = () => {
    const caption = prompt('Edit caption', photo.caption || '');
    if (caption !== null) patch(`photos/${photo.id}`, { caption }).then(onChange);
  };
  const destroy = () => confirm('Delete this item?') && remove(`photos/${photo.id}`).then(onChange);
  const url = fileUrl(photo.file);

  return (
    <div className="pol" style={{ '--r': `${tilt}deg` }}>
      {isVideoFile(photo.file) ? (
        <video src={url} muted playsInline preload="metadata" onClick={onOpen} />
      ) : (
        <img loading="lazy" src={url} alt={photo.caption || 'Memory'} onClick={onOpen} />
      )}
      <p>{photo.caption}</p>
      <small>{formatDate(photo.date)} · {photo.album}</small>
      <div className="row">
        <button onClick={toggleFavorite} aria-label="Favourite">{photo.fav ? '❤' : '♡'}</button>
        <button onClick={editCaption} aria-label="Edit caption">✎</button>
        <button onClick={destroy} aria-label="Delete">🗑</button>
      </div>
    </div>
  );
}
