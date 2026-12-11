export default function Nav({ pages, current, onChange }) {
  return (
    <nav className="nav" aria-label="Main">
      {pages.map((page) => (
        <button key={page} className={page === current ? 'on' : ''} onClick={() => onChange(page)}>{page}</button>
      ))}
    </nav>
  );
}
