import { Router } from 'express';
import Document from '../models/Document.js';

const router = Router();
const toClient = doc => ({ _id: doc._id, title: doc.title, excerpt: doc.content.slice(0, 220), project: doc.project, type: doc.type, updatedAt: doc.updatedAt?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) || 'Just now' });

router.get('/', async (_req, res, next) => {
  try { const docs = await Document.find().sort({ updatedAt: -1 }).limit(100); res.json(docs.map(toClient)); } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, content, project, type } = req.body;
    if (typeof title !== 'string' || !title.trim() || typeof content !== 'string' || !content.trim()) return res.status(400).json({ error: 'Title and content are required.' });
    if (title.length > 160 || content.length > 12000) return res.status(400).json({ error: 'Note is too long.' });
    const doc = await Document.create({ title: title.trim(), content: content.trim(), project: typeof project === 'string' ? project : 'General', type: typeof type === 'string' ? type : 'Note' });
    res.status(201).json(toClient(doc));
  } catch (error) { next(error); }
});

export default router;
