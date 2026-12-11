import { fileUrl, patch, remove } from '../api.js';
import { formatDate } from '../utils.js';

export default function PhotoCard({ photo, tilt, onOpen, onChange }) {
  const toggleFavorite = () => patch(`photos/${photo.id}`, { fav: photo.fav ? 0 : 1 }).then(onChange);
  const editCaption = () => {
    const caption = prompt('Edit caption', photo.caption || '');
    if (caption !== null) patch(`photos/${photo.id}`, { caption }).then(onChange);
  };
  const destroy = () => confirm('Delete this photo?') && remove(`photos/${photo.id}`).then(onChange);

  return (
    <div className="pol" style={{ '--r': `${tilt}deg` }}>
      <img loading="lazy" src={fileUrl(photo.file)} alt={photo.caption || 'Memory'} onClick={onOpen} />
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
