import express from 'express';
import studentRoutes from './routes/students.js';
import { checkConnection, pool } from './db.js';

const app = express();
const PORT = 3000;
app.use(express.json());
app.use(express.static('public'));
app.use('/api/students', studentRoutes);
app.use((req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.url}` });
});
app.use((err, req, res, next) => {
  // Log the error code only: database messages can contain user/account details.
  console.error('Request failed:', err.code ?? err.type ?? 'INTERNAL_ERROR');
  const status = err.status ?? 500;
  res.status(status).json({ error: status === 500
    ? 'Something went wrong on the server'
    : err.type === 'entity.parse.failed' ? 'Invalid JSON request body' : err.message });
});
try {
  await checkConnection();
} catch (err) {
  console.error('Could not connect to MySQL:', err.code ?? 'CONNECTION_FAILED');
  await pool.end();
  process.exit(1);
}
const server = app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
async function shutdown() {
  server.close(async () => { await pool.end(); process.exit(0); });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
