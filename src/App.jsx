import { useEffect, useState } from 'react';
import { TITLE } from './config.js';
import { useList } from './hooks/useList.js';
import { usePlayer } from './hooks/usePlayer.js';
import Hearts from './components/Hearts.jsx';
import Loader from './components/Loader.jsx';
import Welcome from './components/Welcome.jsx';
import Nav from './components/Nav.jsx';
import MiniPlayer from './components/MiniPlayer.jsx';
import Home from './pages/Home.jsx';
import Story from './pages/Story.jsx';
import Album from './pages/Album.jsx';
import Songs from './pages/Songs.jsx';
import Letters from './pages/Letters.jsx';
import Dates from './pages/Dates.jsx';
import Surprise from './pages/Surprise.jsx';

const PAGES = { Home, Story, Album, Songs, Letters, Dates, Surprise };
const LOADING_MS = 2400;

export default function App() {
  const [ready, setReady] = useState(false);
  const [opened, setOpened] = useState(false);
  const [page, setPage] = useState('Home');
  const songs = useList('songs');
  const player = usePlayer(songs.items, () => setPage('Songs'));
  const Page = PAGES[page];

  useEffect(() => {
    document.title = TITLE;
    const id = setTimeout(() => setReady(true), LOADING_MS);
    return () => clearTimeout(id);
  }, []);

  const openWelcome = () => {
    setOpened(true);
    if (songs.items.length) player.play(0);
  };

  return (
    <>
      <Hearts />
      {!ready && <Loader />}
      {ready && !opened && <Welcome onOpen={openWelcome} />}
      <audio {...player.audioProps} />
      <main><Page onNavigate={setPage} songs={songs} player={player} /></main>
      <MiniPlayer title={player.title} playing={player.playing} onToggle={player.toggle} onNext={player.next} onVolume={player.setVolume} />
      <Nav pages={Object.keys(PAGES)} current={page} onChange={setPage} />
    </>
  );
}
