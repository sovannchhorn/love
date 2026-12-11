import { useEffect, useState } from 'react';
import { MESSAGES } from '../config.js';

export default function Typing() {
  const [text, setText] = useState('');

  useEffect(() => {
    let message = 0, length = 0, deleting = false, timer;
    const step = () => {
      const current = MESSAGES[message % MESSAGES.length];
      length += deleting ? -2 : 1;
      if (!deleting && length > current.length) { deleting = true; timer = setTimeout(step, 2000); return; }
      if (deleting && length <= 0) { length = 0; deleting = false; message += 1; }
      setText(current.slice(0, length));
      timer = setTimeout(step, deleting ? 25 : 60);
    };
    step();
    return () => clearTimeout(timer);
  }, []);

  return <p className="typing">{text}|</p>;
}
