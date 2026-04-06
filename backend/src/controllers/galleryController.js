const fs = require('fs');
const Job = require('../models/Job');
const logger = require('../utils/logger');

exports.getGallery = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Job.find({ status: 'completed', resultUrl: { $exists: true } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Job.countDocuments({ status: 'completed', resultUrl: { $exists: true } }),
    ]);

    res.json({
      items: items.map(j => ({
        _id: j._id,
        imageId: j.imageId,
        originalUrl: j.originalUrl,
        resultUrl: j.resultUrl,
        style: j.style,
        createdAt: j.createdAt,
        metadata: j.metadata,
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteGalleryItem = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Item not found' });

    // Delete result file
    if (job.resultPath && fs.existsSync(job.resultPath)) {
      fs.unlinkSync(job.resultPath);
    }

    await job.deleteOne();
    logger.info(`Gallery item ${req.params.id} deleted`);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
