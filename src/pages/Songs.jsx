import { remove, upload } from '../api.js';

export default function Songs({ songs, player }) {
  const addFiles = async (files) => {
    const data = new FormData();
    [...files].forEach((f) => data.append('files', f));
    await upload('songs', data);
    songs.reload();
  };

  return (
    <>
      <h2>Our Songs</h2>
      <div className="card">
        <p>Add songs you own or have the right to play.</p>
        <input type="file" accept="audio/*" multiple onChange={(e) => addFiles(e.target.files)} />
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
