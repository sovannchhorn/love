import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

try {
  process.loadEnvFile?.();
} catch {
  // Ignore missing .env in environments that inject env vars directly (e.g. Vercel).
}

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const UPLOADS = path.join(ROOT, 'uploads');
const DATA_FILE = path.join(ROOT, 'data.json');
const BUCKET = 'uploads';

/** Editable columns per table (id and file are managed separately). */
export const TABLES = {
  photos: ['caption', 'album', 'fav', 'date'],
  songs: ['title'],
  letters: ['title', 'body'],
  story: ['date', 'title', 'body'],
};
export const FILE_TABLES = ['photos', 'songs'];

const SEED_ROWS = {
  story: [
    { date: '2025-10-22', title: 'The Day We Began', body: 'Sievmey and Sovann started their story.' },
    { date: '2025-10-23', title: 'Our First Conversation', body: 'Words that did not want to end.' },
  ],
  letters: [
    {
      title: 'For you, always',
      body: 'My love,\n\nThank you for being you. I fall for you a little more every day.\n\nForever yours ❤️',
    },
  ],
};

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);

const supabase = hasSupabase
  ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } })
  : null;

let bucketReadyPromise = null;
const seededTables = new Set();

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function assertConfigured() {
  if (!hasSupabase && process.env.VERCEL) {
    throw createHttpError(
      500,
      'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables on Vercel.',
    );
  }
}

function makeStoredFilename(originalName) {
  const ext = path.extname(originalName || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
}

function extractStoragePath(fileValue) {
  if (!fileValue) return null;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const idx = fileValue.indexOf(marker);
  if (idx !== -1) return decodeURIComponent(fileValue.slice(idx + marker.length));
  if (!fileValue.startsWith('http')) return fileValue;
  return null;
}

async function ensureBucket() {
  if (!bucketReadyPromise) {
    bucketReadyPromise = (async () => {
      const { data, error } = await supabase.storage.getBucket(BUCKET);
      if (data) return;
      if (error && !String(error.message || '').toLowerCase().includes('not found')) {
        throw createHttpError(500, error.message);
      }
      const { error: createErr } = await supabase.storage.createBucket(BUCKET, { public: true });
      if (createErr && !String(createErr.message || '').toLowerCase().includes('already exists')) {
        throw createHttpError(500, createErr.message);
      }
    })().catch((err) => {
      bucketReadyPromise = null;
      throw err;
    });
  }
  return bucketReadyPromise;
}

function formatSupabaseError(error) {
  const msg = error?.message || 'Database error';
  if (error?.code === '42P01' || msg.includes('Could not find the table')) {
    return createHttpError(500, 'Database tables not found. Run supabase/schema.sql in Supabase SQL Editor.');
  }
  return createHttpError(500, msg);
}

async function ensureSeededSupabase(table) {
  if (!SEED_ROWS[table] || seededTables.has(table)) return;
  const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
  if (error) throw formatSupabaseError(error);
  if (count === 0) {
    const { error: insertErr } = await supabase.from(table).insert(SEED_ROWS[table]);
    if (insertErr) throw formatSupabaseError(insertErr);
  }
  seededTables.add(table);
}

function readLocalDb() {
  if (!fs.existsSync(DATA_FILE)) {
    const initial = {
      nextId: { photos: 1, songs: 1, letters: 2, story: 3 },
      photos: [],
      songs: [],
      letters: SEED_ROWS.letters.map((row, idx) => ({ id: idx + 1, ...row })),
      story: SEED_ROWS.story.map((row, idx) => ({ id: idx + 1, ...row })),
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeLocalDb(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function listRows(table) {
  assertConfigured();
  if (!hasSupabase) {
    const db = readLocalDb();
    return [...db[table]].sort((a, b) => b.id - a.id);
  }
  await ensureSeededSupabase(table);
  const { data, error } = await supabase.from(table).select('*').order('id', { ascending: false });
  if (error) throw formatSupabaseError(error);
  return data;
}

export async function insertRows(table, rows) {
  assertConfigured();
  if (!rows.length) return;
  if (!hasSupabase) {
    const db = readLocalDb();
    for (const row of rows) {
      const id = db.nextId[table]++;
      db[table].push({ id, ...row });
    }
    writeLocalDb(db);
    return;
  }
  const { error } = await supabase.from(table).insert(rows);
  if (error) throw formatSupabaseError(error);
}

export async function updateRow(table, id, changes) {
  assertConfigured();
  if (!Object.keys(changes).length) return;
  if (!hasSupabase) {
    const db = readLocalDb();
    const numericId = Number(id);
    const idx = db[table].findIndex((r) => r.id === numericId);
    if (idx !== -1) {
      db[table][idx] = { ...db[table][idx], ...changes };
      writeLocalDb(db);
    }
    return;
  }
  const { error } = await supabase.from(table).update(changes).eq('id', id);
  if (error) throw formatSupabaseError(error);
}

export async function deleteRow(table, id) {
  assertConfigured();
  if (!hasSupabase) {
    const db = readLocalDb();
    const numericId = Number(id);
    const row = db[table].find((r) => r.id === numericId);
    if (FILE_TABLES.includes(table) && row?.file && !row.file.startsWith('http')) {
      fs.rm(path.join(UPLOADS, path.basename(row.file)), () => {});
    }
    db[table] = db[table].filter((r) => r.id !== numericId);
    writeLocalDb(db);
    return;
  }
  if (FILE_TABLES.includes(table)) {
    const { data, error: fetchErr } = await supabase.from(table).select('file').eq('id', id).maybeSingle();
    if (fetchErr) throw formatSupabaseError(fetchErr);
    const storagePath = extractStoragePath(data?.file);
    if (storagePath) {
      await supabase.storage.from(BUCKET).remove([storagePath]);
    }
  }
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw formatSupabaseError(error);
}

export async function createUploadTarget(originalName) {
  assertConfigured();
  const storedName = makeStoredFilename(originalName);
  if (!hasSupabase) {
    fs.mkdirSync(UPLOADS, { recursive: true });
    return {
      mode: 'local',
      file: storedName,
      uploadUrl: `/api/local-upload/${encodeURIComponent(storedName)}`,
    };
  }
  await ensureBucket();
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(storedName);
  if (error) throw createHttpError(500, error.message);
  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(storedName);
  return {
    mode: 'supabase',
    file: pub.publicUrl,
    uploadUrl: data.signedUrl,
  };
}

export function saveLocalUpload(filename, buffer) {
  if (hasSupabase || process.env.VERCEL) {
    throw createHttpError(404, 'Local uploads disabled');
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    throw createHttpError(400, 'Invalid filename');
  }
  fs.mkdirSync(UPLOADS, { recursive: true });
  fs.writeFileSync(path.join(UPLOADS, path.basename(filename)), buffer);
}
