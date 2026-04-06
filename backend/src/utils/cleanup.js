const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const Job = require('../models/Job');
const Image = require('../models/Image');
const logger = require('./logger');

async function cleanupExpiredFiles() {
  try {
    const cutoff = new Date(Date.now() - parseInt(process.env.JOB_CLEANUP_HOURS || '24') * 3600 * 1000);

    // Find expired jobs with result files
    const expiredJobs = await Job.find({ createdAt: { $lt: cutoff }, resultPath: { $exists: true } });
    for (const job of expiredJobs) {
      if (job.resultPath && fs.existsSync(job.resultPath)) {
        fs.unlinkSync(job.resultPath);
      }
    }

    // Delete expired jobs
    const jobResult = await Job.deleteMany({ createdAt: { $lt: cutoff } });

    // Find and delete expired images
    const expiredImages = await Image.find({ createdAt: { $lt: cutoff } });
    for (const img of expiredImages) {
      if (img.path && fs.existsSync(img.path)) {
        fs.unlinkSync(img.path);
      }
    }
    const imgResult = await Image.deleteMany({ createdAt: { $lt: cutoff } });

    if (jobResult.deletedCount > 0 || imgResult.deletedCount > 0) {
      logger.info(`Cleanup: removed ${jobResult.deletedCount} jobs, ${imgResult.deletedCount} images`);
    }
  } catch (err) {
    logger.error('Cleanup error:', err);
  }
}

function startCleanupJob() {
  // Run every hour
  cron.schedule('0 * * * *', cleanupExpiredFiles);
  logger.info('Cleanup job scheduled (hourly)');
}

module.exports = { startCleanupJob, cleanupExpiredFiles };
