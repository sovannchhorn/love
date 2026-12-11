import { useState } from 'react';
import { post, remove } from '../api.js';
import { useList } from '../hooks/useList.js';
import { formatDate } from '../utils.js';

const EMPTY = { date: '', title: '', body: '' };

export default function Story() {
  const { items, reload } = useList('story');
  const [form, setForm] = useState(EMPTY);
  const field = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date));

  const add = async () => {
    if (!form.title.trim()) return;
    await post('story', form);
    setForm(EMPTY);
    reload();
  };

  return (
    <>
      <h2>Our Love Story</h2>
      <div className="tl">
        {sorted.map((s) => (
          <div className="card" key={s.id}>
            <small>{formatDate(s.date)}</small>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            <button onClick={() => remove(`story/${s.id}`).then(reload)}>Remove</button>
          </div>
        ))}
      </div>
      <div className="card">
        <b>Add a milestone</b>
        <input type="date" value={form.date} onChange={field('date')} />
        <input placeholder="Title" value={form.title} onChange={field('title')} />
        <textarea rows="2" placeholder="What happened" value={form.body} onChange={field('body')} />
        <button className="main" onClick={add}>Add to timeline</button>
      </div>
    </>
  );
}
