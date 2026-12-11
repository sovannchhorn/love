import { useCallback, useEffect, useState } from 'react';
import { get } from '../api.js';

/** Loads a table from the API and exposes a reload function. */
export function useList(table) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(false);

  const reload = useCallback(() => get(table).then((rows) => { setItems(rows); setError(false); }).catch(() => setError(true)), [table]);

  useEffect(() => { reload(); }, [reload]);
  return { items, reload, error };
}
