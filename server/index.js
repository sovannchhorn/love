import express from 'express';
import fs from 'fs';
import path from 'path';
import app from './app.js';
import { ROOT, UPLOADS } from './store.js';

const port = process.env.PORT || 3001;

fs.mkdirSync(UPLOADS, { recursive: true });
app.use('/uploads', express.static(UPLOADS));
app.use(express.static(path.join(ROOT, 'dist')));

app.listen(port, () => console.log(`Our Forever running on http://localhost:${port}`));
