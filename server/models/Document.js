import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  content: { type: String, required: true, trim: true, maxlength: 12000 },
  project: { type: String, trim: true, default: 'General', maxlength: 80 },
  type: { type: String, trim: true, default: 'Note', maxlength: 40 },
  embedding: { type: [Number], select: false },
}, { timestamps: true });

export default mongoose.model('Document', documentSchema);
