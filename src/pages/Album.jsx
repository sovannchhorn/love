import { useEffect, useMemo, useState } from 'react';
import { post, uploadFiles } from '../api.js';
import { useList } from '../hooks/useList.js';
import { ALBUMS, isVideoFile } from '../utils.js';
import PhotoCard from '../components/PhotoCard.jsx';
import PhotoViewer from '../components/PhotoViewer.jsx';

export default function Album() {
  const { items, reload, error } = useList('photos');
  const [album, setAlbum] = useState(ALBUMS[0]);
  const [caption, setCaption] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);
  const [slideshow, setSlideshow] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const photos = useMemo(() => (favoritesOnly ? items.filter((p) => p.fav) : items), [items, favoritesOnly]);
  const count = photos.length;
  const shift = (step) => setOpenIndex((i) => (i + step + count) % count);
  const close = () => { setOpenIndex(null); setSlideshow(false); };

  useEffect(() => {
    if (openIndex === null || !slideshow || !count) return;
    const id = setInterval(() => shift(1), 3500);
    return () => clearInterval(id);
  }, [openIndex, slideshow, count]);

  const addFiles = async (files) => {
    const media = [...files].filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/') || isVideoFile(f.name));
    if (!media.length) return;
    setUploading(true);
    setUploadError('');
    try {
      const uploaded = await uploadFiles(media);
      await post('photos', {
        items: uploaded.map((u) => ({ file: u.file, caption, album })),
      });
      reload();
    } catch (err) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const current = openIndex !== null ? photos[openIndex % Math.max(count, 1)] : null;

  return (
    <>
      <h2>Photo &amp; Video Album</h2>
      <div className="card" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
        <select value={album} onChange={(e) => setAlbum(e.target.value)}>
          {ALBUMS.map((a) => <option key={a}>{a}</option>)}
        </select>
        <input placeholder="Caption (optional)" value={caption} onChange={(e) => setCaption(e.target.value)} />
        <input type="file" accept="image/*,video/*" multiple disabled={uploading} onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        <p className="hint">{uploading ? 'Uploading...' : 'Drop photos or videos here or choose files. They are saved in the shared database.'}</p>
        {uploadError && <p className="hint">{uploadError}</p>}
        <div className="row">
          <button onClick={() => { if (count) { setSlideshow(true); setOpenIndex(0); } }}>▶ Slideshow</button>
          <button onClick={() => setFavoritesOnly(!favoritesOnly)}>{favoritesOnly ? '❤ Favourites only' : '♡ Favourites only'}</button>
        </div>
      </div>
      {error && <p className="hint">Can't reach the server. Check your server or Supabase configuration.</p>}
      <div className="grid">
        {!count && !error && <p className="hint">No photos or videos yet. Add the first one above.</p>}
        {photos.map((photo, i) => (
          <PhotoCard key={photo.id} photo={photo} tilt={(i % 5) - 2} onChange={reload}
            onOpen={() => { setSlideshow(false); setOpenIndex(i); }} />
        ))}
      </div>
      {current && <PhotoViewer photo={current} onPrev={() => shift(-1)} onNext={() => shift(1)} onClose={close} />}
    </>
  );
}
