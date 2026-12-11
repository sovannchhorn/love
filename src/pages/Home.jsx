import { A, B, START, TITLE } from '../config.js';
import { formatDate } from '../utils.js';
import Typing from '../components/Typing.jsx';
import Counter from '../components/Counter.jsx';

export default function Home({ onNavigate }) {
  return (
    <div className="hero">
      <p className="script hero-title">{TITLE}</p>
      <h1>{A} <b>❤️</b> {B}</h1>
      <p>Together since {formatDate(START)}</p>
      <Typing />
      <div className="row c">
        <button className="main" onClick={() => onNavigate('Story')}>Our Love Story</button>
        <button onClick={() => onNavigate('Album')}>Explore Our Memories</button>
      </div>
      <Counter />
    </div>
  );
}
