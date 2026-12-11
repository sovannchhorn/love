import { Router } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { db, TABLES, FILE_TABLES, UPLOADS } from './db.js';

const storage = multer.diskStorage({
  destination: UPLOADS,
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${path.extname(file.originalname).toLowerCase()}`),
});
const upload = multer({ storage, limits: { fileSize: 80 * 1024 * 1024 } });

/** Keeps only the columns a table allows. */
const pick = (table, body) =>
  Object.fromEntries(TABLES[table].filter((c) => body[c] !== undefined).map((c) => [c, body[c]]));

function insert(table, row) {
  const keys = Object.keys(row);
  db.prepare(`INSERT INTO ${table}(${keys}) VALUES(${keys.map(() => '?')})`).run(...Object.values(row));
}

const router = Router();
router.param('table', (req, res, next, table) => (TABLES[table] ? next() : res.status(404).json({ error: 'Unknown table' })));

router.get('/:table', (req, res) => {
  res.json(db.prepare(`SELECT * FROM ${req.params.table} ORDER BY id DESC`).all());
});

router.post('/:table', upload.array('files', 30), (req, res) => {
  const { table } = req.params;
  if (!FILE_TABLES.includes(table)) {
    insert(table, pick(table, req.body));
    return res.json({ ok: true });
  }
  for (const file of req.files || []) {
    insert(table, {
      file: file.filename,
      ...(table === 'photos' && { date: new Date().toISOString().slice(0, 10) }),
      ...pick(table, req.body),
      ...(table === 'songs' && { title: file.originalname.replace(/\.[^.]+$/, '') }),
    });
  }
  res.json({ ok: true });
});

router.patch('/:table/:id', (req, res) => {
  const { table, id } = req.params;
  const changes = pick(table, req.body);
  const keys = Object.keys(changes);
  if (keys.length) db.prepare(`UPDATE ${table} SET ${keys.map((k) => `${k}=?`).join()} WHERE id=?`).run(...Object.values(changes), id);
  res.json({ ok: true });
});

router.delete('/:table/:id', (req, res) => {
  const { table, id } = req.params;
  if (FILE_TABLES.includes(table)) {
    const row = db.prepare(`SELECT file FROM ${table} WHERE id=?`).get(id);
    if (row) fs.rm(path.join(UPLOADS, row.file), () => {});
  }
  db.prepare(`DELETE FROM ${table} WHERE id=?`).run(id);
  res.json({ ok: true });
});

export default router;
