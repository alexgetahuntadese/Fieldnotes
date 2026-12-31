import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDatabase } from './db.js';
import documents from './routes/documents.js';
import ai from './routes/ai.js';
import jobs from './routes/jobs.js';
import application from './routes/application.js';

const app = express();
const port = Number(process.env.PORT) || 5000;
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', (_req, res) => res.json({ ok: true, database: mongoose.connection.readyState === 1 ? 'connected' : 'preview' }));
app.use('/api/documents', documents);
app.use('/api/jobs', jobs);
app.use('/api/ai', ai);
app.use('/api/application', application);
app.use((error, _req, res, _next) => {
  console.error(error.message);
  const status = error.name === 'ValidationError' ? 400 : 500;
  res.status(status).json({ error: status === 500 ? 'Something went wrong. Please try again.' : error.message });
});
export default app;

async function start() {
  if (process.env.VERCEL) return;
  let mongoUri = process.env.MONGODB_URI;
  if (!mongoUri && process.env.NODE_ENV !== 'production') {
    const memoryServer = await MongoMemoryServer.create();
    mongoUri = memoryServer.getUri('fieldnotes');
    console.log('Started temporary local MongoDB for development');
  }
  if (mongoUri) { await connectDatabase(mongoUri); console.log('MongoDB connected'); }
  app.listen(port, () => console.log(`Fieldnotes API listening on ${port}`));
}
if (!process.env.VERCEL) start();
