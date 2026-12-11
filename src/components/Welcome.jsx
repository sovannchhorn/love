import { A, B } from '../config.js';

export default function Welcome({ onOpen }) {
  return (
    <div className="welcome">
      <div>
        <h2 className="welcome-title">I Made Something Special For You ❤️</h2>
        <div className="env">❤️</div>
        <p className="script welcome-names">{A} & {B}</p>
        <button className="main" onClick={onOpen}>Open My Heart</button>
      </div>
    </div>
  );
}
