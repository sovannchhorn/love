import express, { Router } from 'express';
import {
  TABLES,
  FILE_TABLES,
  listRows,
  insertRows,
  updateRow,
  deleteRow,
  createUploadTarget,
  saveLocalUpload,
} from './store.js';

/** Keeps only the columns a table allows. */
const pick = (table, body) =>
  Object.fromEntries(TABLES[table].filter((c) => body?.[c] !== undefined).map((c) => [c, body[c]]));

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const router = Router();

router.post('/upload-url', asyncHandler(async (req, res) => {
  const { filename } = req.body || {};
  if (!filename || typeof filename !== 'string') {
    return res.status(400).json({ error: 'filename is required' });
  }
  res.json(await createUploadTarget(filename));
}));

router.put(
  '/local-upload/:filename',
  express.raw({ type: '*/*', limit: '80mb' }),
  (req, res) => {
    saveLocalUpload(req.params.filename, req.body);
    res.json({ ok: true });
  },
);

router.param('table', (req, res, next, table) =>
  (TABLES[table] ? next() : res.status(404).json({ error: 'Unknown table' })),
);

router.get('/:table', asyncHandler(async (req, res) => {
  res.json(await listRows(req.params.table));
}));

router.post('/:table', asyncHandler(async (req, res) => {
  const { table } = req.params;
  if (!FILE_TABLES.includes(table)) {
    await insertRows(table, [pick(table, req.body)]);
    return res.json({ ok: true });
  }

  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [req.body];
  const rows = rawItems
    .filter((item) => item && typeof item.file === 'string' && item.file.length > 0)
    .map((item) => ({
      file: item.file,
      ...(table === 'photos' && { date: item.date || new Date().toISOString().slice(0, 10) }),
      ...pick(table, item),
    }));

  if (!rows.length) {
    return res.status(400).json({ error: 'No valid file items provided' });
  }
  await insertRows(table, rows);
  res.json({ ok: true });
}));

router.patch('/:table/:id', asyncHandler(async (req, res) => {
  await updateRow(req.params.table, req.params.id, pick(req.params.table, req.body));
  res.json({ ok: true });
}));

router.delete('/:table/:id', asyncHandler(async (req, res) => {
  await deleteRow(req.params.table, req.params.id);
  res.json({ ok: true });
}));

export default router;
