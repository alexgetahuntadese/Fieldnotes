import mongoose from 'mongoose';
import Document from './models/Document.js';

const demoNotes = [
  { title: 'Product vision & principles', project: 'Northstar', type: 'Strategy', content: 'Build a calm, considered workspace for independent teams. The product should feel useful in the first five minutes and stay out of the way after that.' },
  { title: 'Authentication flow', project: 'Northstar', type: 'Engineering', content: 'Sessions use short-lived access tokens and rotating refresh tokens in secure, httpOnly cookies. Sign-in errors should never reveal whether an email exists.' },
  { title: 'Interview synthesis — March', project: 'Northstar', type: 'Research', content: 'People want a reliable place to collect decisions. They lose context when notes live across chat, docs, and ticket comments.' },
  { title: 'Search & retrieval notes', project: 'Atlas AI', type: 'AI / ML', content: 'Chunk source notes by heading, keep metadata with every chunk, then retrieve the top relevant passages. Always cite the source title in answers.' },
  { title: 'Release checklist v1', project: 'Northstar', type: 'Operations', content: 'Confirm environment variables, exercise sign-in and empty states, verify responsive layouts, and check logs after deployment.' },
];

export async function connectDatabase(uri) {
  if (!uri) throw new Error('MONGODB_URI is required for the online API.');
  if (mongoose.connection.readyState !== 1) await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  if (await Document.estimatedDocumentCount() === 0) await Document.insertMany(demoNotes);
  return mongoose.connection;
}
