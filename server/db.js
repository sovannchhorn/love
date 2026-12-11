import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const UPLOADS = path.join(ROOT, 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });

/** Writable columns per table (the id and file columns are managed by the server). */
export const TABLES = {
  photos: ['caption', 'album', 'fav', 'date'],
  songs: ['title'],
  letters: ['title', 'body'],
  story: ['date', 'title', 'body'],
};
export const FILE_TABLES = ['photos', 'songs'];

export const db = new Database(path.join(ROOT, 'love.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS photos(id INTEGER PRIMARY KEY, file TEXT, caption TEXT, album TEXT, fav INTEGER DEFAULT 0, date TEXT);
  CREATE TABLE IF NOT EXISTS songs(id INTEGER PRIMARY KEY, file TEXT, title TEXT);
  CREATE TABLE IF NOT EXISTS letters(id INTEGER PRIMARY KEY, title TEXT, body TEXT);
  CREATE TABLE IF NOT EXISTS story(id INTEGER PRIMARY KEY, date TEXT, title TEXT, body TEXT);
`);

const isEmpty = (table) => db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c === 0;

if (isEmpty('story')) {
  const add = db.prepare('INSERT INTO story(date, title, body) VALUES(?, ?, ?)');
  add.run('2025-10-22', 'The Day We Began', 'Sievmey and Sovann started their story.');
  add.run('2025-10-23', 'Our First Conversation', 'Words that did not want to end.');
}
if (isEmpty('letters')) {
  db.prepare('INSERT INTO letters(title, body) VALUES(?, ?)')
    .run('For you, always', 'My love,\n\nThank you for being you. I fall for you a little more every day.\n\nForever yours ❤️');
}
