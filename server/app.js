import express from 'express';
import routes from './routes.js';

const app = express();

app.use(express.json());
app.use('/api', routes);

app.use((err, req, res, _next) => {
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

export default app;
