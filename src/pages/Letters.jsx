import { useState } from 'react';
import { patch, post, remove } from '../api.js';
import { useList } from '../hooks/useList.js';

const EMPTY = { title: '', body: '' };

export default function Letters() {
  const { items, reload } = useList('letters');
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const field = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const add = async () => {
    if (!form.title.trim() || !form.body.trim()) return;
    await post('letters', form);
    setForm(EMPTY);
    reload();
  };
  const edit = (letter) => {
    const body = prompt('Edit letter', letter.body);
    if (body !== null) patch(`letters/${letter.id}`, { body }).then(reload);
  };

  return (
    <>
      <h2>Love Letters</h2>
      <div className="grid">
        {items.map((letter) => (
          <div className="card letter" key={letter.id}>
            <div className="seal" onClick={() => setOpenId(openId === letter.id ? null : letter.id)}>💌</div>
            <h3>{letter.title}</h3>
            {openId === letter.id && <div className="paper">{letter.body}</div>}
            <p>
              <button onClick={() => edit(letter)}>Edit</button>{' '}
              <button onClick={() => confirm('Delete this letter?') && remove(`letters/${letter.id}`).then(reload)}>Delete</button>
            </p>
          </div>
        ))}
      </div>
      <div className="card form-gap">
        <b>Write a letter</b>
        <input placeholder="Title" value={form.title} onChange={field('title')} />
        <textarea rows="4" placeholder="Message" value={form.body} onChange={field('body')} />
        <button className="main" onClick={add}>Seal with a heart</button>
      </div>
    </>
  );
}
