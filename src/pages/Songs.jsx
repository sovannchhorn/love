import { useState } from 'react';
import { post, remove, uploadFiles } from '../api.js';

export default function Songs({ songs, player }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const addFiles = async (files) => {
    const list = [...files];
    if (!list.length) return;
    setUploading(true);
    setUploadError('');
    try {
      const uploaded = await uploadFiles(list);
      await post('songs', {
        items: uploaded.map((u) => ({
          file: u.file,
          title: u.originalName.replace(/\.[^.]+$/, ''),
        })),
      });
      songs.reload();
    } catch (err) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <h2>Our Songs</h2>
      <div className="card">
        <p>Add songs you own or have the right to play.</p>
        <input type="file" accept="audio/*,.weba,.mp3,.m4a,.wav,.ogg" multiple disabled={uploading} onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        {uploading && <p className="hint">Uploading...</p>}
        {uploadError && <p className="hint">{uploadError}</p>}
        {!songs.items.length && <p className="hint">No songs yet.</p>}
        {songs.items.map((song, i) => (
          <div key={song.id} className={`song${i === player.index ? ' cur' : ''}`}>
            <span>{song.title}</span>
            <span>
              <button onClick={() => player.play(i)} aria-label="Play">▶</button>{' '}
              <button onClick={() => remove(`songs/${song.id}`).then(songs.reload)} aria-label="Delete">🗑</button>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
