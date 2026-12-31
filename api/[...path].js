import app from '../server/index.js';
import { connectDatabase } from '../server/db.js';

export default async function handler(req, res) {
  try {
    // Draft generation only calls OpenAI and must stay usable while MongoDB is being fixed.
    if (req.url?.startsWith('/api/application/')) return app(req, res);
    if (!process.env.MONGODB_URI) return res.status(503).json({ error: 'The API needs a MongoDB Atlas connection. Set MONGODB_URI in the deployment environment.' });
    await connectDatabase(process.env.MONGODB_URI);
    return app(req, res);
  } catch (error) {
    console.error('API database connection failed:', error.message);
    return res.status(503).json({ error: 'The API database is unavailable. Check the MONGODB_URI deployment setting.' });
  }
}
