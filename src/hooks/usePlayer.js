import { useCallback, useRef, useState } from 'react';
import { fileUrl } from '../api.js';

/** Controls one shared <audio> element so music keeps playing between pages. */
export function usePlayer(songs, onEmpty) {
  const audioRef = useRef(null);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);

  const play = useCallback((i) => {
    if (!songs.length) return onEmpty?.();
    const next = (i + songs.length) % songs.length;
    setIndex(next);
    audioRef.current.src = fileUrl(songs[next].file);
    audioRef.current.play().catch(() => {});
  }, [songs, onEmpty]);

  const toggle = () => {
    if (index < 0) return play(0);
    const audio = audioRef.current;
    audio.paused ? audio.play() : audio.pause();
  };

  const audioProps = {
    ref: audioRef,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => play(index + 1),
  };

  return {
    audioProps, index, playing, play, toggle,
    title: songs[index]?.title,
    next: () => play(index + 1),
    setVolume: (value) => { audioRef.current.volume = value; },
  };
}
