const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const Image = require('../models/Image');
const Job = require('../models/Job');
const logger = require('../utils/logger');

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const API_URL = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;

exports.createTransform = async (req, res, next) => {
  try {
    const { imageId, styleId, config = {} } = req.body;

    if (!imageId || !styleId) {
      return res.status(400).json({ error: 'imageId and styleId are required' });
    }

    const image = await Image.findOne({ imageId });
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const jobId = uuidv4();
    const job = await Job.create({
      jobId,
      imageId,
      style: styleId,
      status: 'queued',
      progress: 0,
      config: {
        strength: config.strength ?? 0.75,
        guidance: config.guidance ?? 7.5,
        steps: config.steps ?? 30,
        seed: config.seed ?? Math.floor(Math.random() * 2147483647),
      },
      originalUrl: image.url,
    });

    // Dispatch to ML service asynchronously
    processJobAsync(job, image).catch(err => {
      logger.error(`Job ${jobId} async processing error:`, err.message);
    });

    res.status(202).json({ jobId, status: 'queued' });
  } catch (err) {
    next(err);
  }
};

async function processJobAsync(job, image) {
  const startTime = Date.now();

  try {
    // Update status to processing
    await Job.findOneAndUpdate(
      { jobId: job.jobId },
      { status: 'processing', progress: 5 }
    );

    // Read image file
    const imageBuffer = fs.readFileSync(image.path);
    const formData = new FormData();
    formData.append('image', imageBuffer, {
      filename: image.filename,
      contentType: image.mimetype,
    });
    formData.append('style_id', job.style);
    formData.append('strength', job.config.strength.toString());
    formData.append('guidance_scale', job.config.guidance.toString());
    formData.append('num_inference_steps', job.config.steps.toString());
    formData.append('seed', job.config.seed.toString());

    // Stream progress updates
    await Job.findOneAndUpdate({ jobId: job.jobId }, { progress: 15 });

    // Call ML service
    const response = await axios.post(`${ML_URL}/transform`, formData, {
      headers: { ...formData.getHeaders() },
      timeout: 300000, // 5 min
      responseType: 'arraybuffer',
    });

    await Job.findOneAndUpdate({ jobId: job.jobId }, { progress: 85 });

    // Save result image
    const outputDir = path.join(__dirname, '../../uploads/results');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    const resultFilename = `result_${job.jobId}.png`;
    const resultPath = path.join(outputDir, resultFilename);
    fs.writeFileSync(resultPath, response.data);

    // Get dimensions
    const sharp = require('sharp');
    const meta = await sharp(resultPath).metadata();

    const resultUrl = `${API_URL}/uploads/results/${resultFilename}`;
    const processingTime = Date.now() - startTime;

    // Parse model info from response headers
    const modelUsed = response.headers['x-model-used'] || 'sdxl-ip-adapter';

    await Job.findOneAndUpdate(
      { jobId: job.jobId },
      {
        status: 'completed',
        progress: 100,
        resultUrl,
        resultPath,
        completedAt: new Date(),
        metadata: {
          width: meta.width,
          height: meta.height,
          processingTime,
          model: modelUsed,
        },
      }
    );

    logger.info(`Job ${job.jobId} completed in ${processingTime}ms`);
  } catch (err) {
    logger.error(`Job ${job.jobId} failed:`, err.message);

    await Job.findOneAndUpdate(
      { jobId: job.jobId },
      {
        status: 'failed',
        error: err.message || 'ML processing failed',
        completedAt: new Date(),
      }
    );
  }
}
