import mongoose from 'mongoose';
import Document from './models/Document.js';
import Job from './models/Job.js';

const demoNotes = [
  { title: 'Product vision & principles', project: 'Northstar', type: 'Strategy', content: 'Build a calm, considered workspace for independent teams. The product should feel useful in the first five minutes and stay out of the way after that.' },
  { title: 'Authentication flow', project: 'Northstar', type: 'Engineering', content: 'Sessions use short-lived access tokens and rotating refresh tokens in secure, httpOnly cookies. Sign-in errors should never reveal whether an email exists.' },
  { title: 'Interview synthesis — March', project: 'Northstar', type: 'Research', content: 'People want a reliable place to collect decisions. They lose context when notes live across chat, docs, and ticket comments.' },
  { title: 'Search & retrieval notes', project: 'Atlas AI', type: 'AI / ML', content: 'Chunk source notes by heading, keep metadata with every chunk, then retrieve the top relevant passages. Always cite the source title in answers.' },
  { title: 'Release checklist v1', project: 'Northstar', type: 'Operations', content: 'Confirm environment variables, exercise sign-in and empty states, verify responsive layouts, and check logs after deployment.' },
];

const demoJobs = [
  { title: 'Senior MERN Stack Developer', company: 'Nile Digital', location: 'Remote · Africa', type: 'Remote', salary: '$2,400 – $3,600 / mo', posted: '2 days ago', tags: ['React', 'Node.js', 'MongoDB'], stage: 'new', demo: true, sourceUrl: 'https://example.com/jobs/mern-developer', summary: 'Own product features end to end for a growing digital studio.' },
  { title: 'AI Integration Engineer', company: 'Selam Labs', location: 'Addis Ababa · Hybrid', type: 'Hybrid', salary: 'ETB 90k – 130k / mo', posted: '1 day ago', tags: ['LLMs', 'RAG', 'TypeScript'], stage: 'saved', demo: true, sourceUrl: 'https://example.com/jobs/ai-engineer', summary: 'Build reliable AI features for business workflows, from retrieval and evaluation to production monitoring.' },
  { title: 'Frontend Engineer, React', company: 'Kora Health', location: 'Remote · EMEA', type: 'Remote', salary: '$1,800 – $2,800 / mo', posted: '3 days ago', tags: ['React', 'Accessibility', 'Testing'], stage: 'applied', demo: true, sourceUrl: 'https://example.com/jobs/frontend-react', summary: 'Create clear, accessible healthcare experiences and help grow a thoughtful component system.' },
  { title: 'Full Stack Product Engineer', company: 'Orbit Works', location: 'Remote · Worldwide', type: 'Remote', salary: '$3,000 – $4,500 / mo', posted: '4 days ago', tags: ['Node.js', 'PostgreSQL', 'AWS'], stage: 'new', demo: true, sourceUrl: 'https://example.com/jobs/fullstack-product', summary: 'Join a small product team shipping workflow software for independent businesses.' },
  { title: 'Software Engineer, Platform', company: 'Blue Nile Tech', location: 'Addis Ababa · On-site', type: 'On-site', salary: 'ETB 75k – 110k / mo', posted: '5 days ago', tags: ['Express', 'Docker', 'MongoDB'], stage: 'interview', demo: true, sourceUrl: 'https://example.com/jobs/platform-engineer', summary: 'Improve API reliability and developer experience as our platform expands to new markets.' },
  { title: 'Junior Full Stack Developer', company: 'Tena Systems', location: 'Remote · Ethiopia', type: 'Remote', salary: 'ETB 45k – 70k / mo', posted: '1 week ago', tags: ['JavaScript', 'React', 'Express'], stage: 'new', demo: true, sourceUrl: 'https://example.com/jobs/junior-fullstack', summary: 'Learn alongside an experienced engineering team while delivering customer-facing product work.' },
];

export async function connectDatabase(uri) {
  if (!uri) throw new Error('MONGODB_URI is required for the online API.');
  if (mongoose.connection.readyState !== 1) await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  if (await Document.estimatedDocumentCount() === 0) await Document.insertMany(demoNotes);
  if (await Job.estimatedDocumentCount() === 0) await Job.insertMany(demoJobs);
  return mongoose.connection;
}
