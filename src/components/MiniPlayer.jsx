export default function MiniPlayer({ title, playing, onToggle, onNext, onVolume }) {
  return (
    <div className="player card">
      <div className={`disc${playing ? ' spin' : ''}`} />
      <span className="player-title">{title || 'No song yet'}</span>
      <button onClick={onToggle} aria-label="Play or pause">{playing ? '⏸' : '▶'}</button>
      <button onClick={onNext} aria-label="Next song">⏭</button>
      <input type="range" min="0" max="1" step=".05" defaultValue=".7" aria-label="Volume"
        className="volume" onChange={(e) => onVolume(e.target.value)} />
    </div>
  );
}
