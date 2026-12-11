import { START } from '../config.js';
import { useClock } from '../hooks/useClock.js';
import { elapsed } from '../utils.js';

export default function Counter() {
  const time = elapsed(START, useClock());
  return (
    <div className="counter">
      {Object.entries(time).map(([unit, value]) => (
        <div className="card" key={unit}><b>{value}</b><span>{unit}</span></div>
      ))}
    </div>
  );
}
