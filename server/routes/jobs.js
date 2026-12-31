import { Router } from 'express';
import mongoose from 'mongoose';
import Job from '../models/Job.js';

const router = Router();
const stages = ['new', 'saved', 'applied', 'interview', 'offer', 'rejected'];
const toClient = job => ({ _id: job._id, title: job.title, company: job.company, location: job.location, type: job.type, salary: job.salary || '', sourceUrl: job.sourceUrl || '', summary: job.summary || '', tags: job.tags || [], stage: job.stage, posted: job.posted || 'Recently added', demo: Boolean(job.demo) });

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      const term = req.query.q.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = ['title', 'company', 'location', 'tags'].map(field => ({ [field]: { $regex: term, $options: 'i' } }));
    }
    if (['Remote', 'Hybrid', 'On-site'].includes(req.query.type)) filter.type = req.query.type;
    if (stages.includes(req.query.stage)) filter.stage = req.query.stage;
    const jobs = await Job.find(filter).sort({ updatedAt: -1 }).limit(100);
    res.json(jobs.map(toClient));
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, company, location } = req.body;
    if (![title, company, location].every(value => typeof value === 'string' && value.trim())) return res.status(400).json({ error: 'Job title, company, and location are required.' });
    const job = await Job.create({ title: title.trim(), company: company.trim(), location: location.trim(), type: ['Remote', 'Hybrid', 'On-site'].includes(req.body.type) ? req.body.type : 'Remote', salary: typeof req.body.salary === 'string' ? req.body.salary.slice(0, 80) : '', sourceUrl: typeof req.body.sourceUrl === 'string' ? req.body.sourceUrl.slice(0, 1000) : '', summary: typeof req.body.summary === 'string' ? req.body.summary.slice(0, 2000) : '', tags: Array.isArray(req.body.tags) ? req.body.tags.filter(tag => typeof tag === 'string').slice(0, 12).map(tag => tag.slice(0, 40)) : [], stage: stages.includes(req.body.stage) ? req.body.stage : 'new', posted: 'Added just now' });
    res.status(201).json(toClient(job));
  } catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Job not found.' });
    if (!stages.includes(req.body.stage)) return res.status(400).json({ error: 'Choose a valid application stage.' });
    const job = await Job.findByIdAndUpdate(req.params.id, { stage: req.body.stage }, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    res.json(toClient(job));
  } catch (error) { next(error); }
});

export default router;
