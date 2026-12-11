import express from 'express';
import path from 'path';
import { ROOT, UPLOADS } from './db.js';
import routes from './routes.js';

const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());
app.use('/api', routes);
app.use('/uploads', express.static(UPLOADS));
app.use(express.static(path.join(ROOT, 'dist')));

app.listen(port, () => console.log(`Our Forever running on http://localhost:${port}`));
