import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'Remote' },
  salary: { type: String, trim: true, maxlength: 80 },
  sourceUrl: { type: String, trim: true, maxlength: 1000 },
  summary: { type: String, trim: true, maxlength: 2000 },
  tags: { type: [String], default: [] },
  stage: { type: String, enum: ['new', 'saved', 'applied', 'interview', 'offer', 'rejected'], default: 'new' },
  posted: { type: String, default: 'Added just now' },
  demo: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Job', jobSchema);
