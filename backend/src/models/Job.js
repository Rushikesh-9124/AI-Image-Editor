const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  jobId: { type: String, required: true, unique: true, index: true },
  imageId: { type: String, required: true, ref: 'Image' },
  style: { type: String, required: true },
  status: {
    type: String,
    enum: ['queued', 'processing', 'completed', 'failed'],
    default: 'queued',
    index: true,
  },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  config: {
    strength: { type: Number, default: 0.75 },
    guidance: { type: Number, default: 7.5 },
    steps: { type: Number, default: 30 },
    seed: { type: Number },
  },
  originalUrl: { type: String },
  resultUrl: { type: String },
  resultPath: { type: String },
  error: { type: String },
  metadata: {
    width: Number,
    height: Number,
    processingTime: Number,
    model: String,
  },
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
});

JobSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
JobSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Job', JobSchema);
