import { A, B } from '../config.js';

export default function Loader() {
  return (
    <div className="loader" role="status" aria-label="Loading">
      <div className="lheart">❤️</div>
      <p className="script loader-names">{A} & {B}</p>
      <p className="hint">Preparing our story…</p>
      <div className="bar"><i /></div>
    </div>
  );
}
