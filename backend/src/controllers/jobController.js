const fs = require('fs');
const path = require('path');
const Job = require('../models/Job');
const logger = require('../utils/logger');

exports.getJob = async (req, res, next) => {
  try {
    const job = await Job.findOne({ jobId: req.params.jobId }).lean();
    if (!job) return res.status(404).json({ error: 'Job not found' });

    res.json({
      jobId: job.jobId,
      status: job.status,
      progress: job.progress,
      style: job.style,
      originalUrl: job.originalUrl,
      resultUrl: job.resultUrl,
      error: job.error,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
      metadata: job.metadata,
    });
  } catch (err) {
    next(err);
  }
};

exports.downloadResult = async (req, res, next) => {
  try {
    const job = await Job.findOne({ jobId: req.params.jobId });
    if (!job || job.status !== 'completed') {
      return res.status(404).json({ error: 'Result not available' });
    }

    if (!fs.existsSync(job.resultPath)) {
      return res.status(404).json({ error: 'Result file not found' });
    }

    res.download(job.resultPath, `prisma-${job.style}-${job.jobId.slice(0,8)}.png`);
  } catch (err) {
    next(err);
  }
};
