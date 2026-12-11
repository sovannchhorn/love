import { START } from '../config.js';
import { useClock } from '../hooks/useClock.js';
import { nextOccurrence } from '../utils.js';

export default function Dates() {
  const now = useClock();
  const start = new Date(`${START}T00:00:00`);
  const events = [
    ['Next anniversary', nextOccurrence(start.getMonth(), start.getDate(), now)],
    ['Valentine’s Day', nextOccurrence(1, 14, now)],
  ];

  return (
    <>
      <h2>Special Dates</h2>
      <div className="grid">
        {events.map(([name, date]) => {
          const isToday = date.toDateString() === now.toDateString();
          return (
            <div className="card cd" key={name}>
              <h3>{name}</h3>
              <b>{isToday ? 'Today! 🎉' : `${Math.ceil((date - now) / 864e5)} days`}</b>
              <small>{date.toDateString()}</small>
            </div>
          );
        })}
      </div>
    </>
  );
}
