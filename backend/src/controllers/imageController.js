const path = require('path');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const Image = require('../models/Image');
const logger = require('../utils/logger');

const API_URL = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;

exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const { path: filePath, filename, mimetype, size, originalname } = req.file;

    // Get image dimensions
    const meta = await sharp(filePath).metadata();

    // Resize if too large (max 1536px)
    if (meta.width > 1536 || meta.height > 1536) {
      await sharp(filePath)
        .resize(1536, 1536, { fit: 'inside', withoutEnlargement: true })
        .toFile(filePath + '_resized');

      const fs = require('fs');
      fs.renameSync(filePath + '_resized', filePath);
    }

    const finalMeta = await sharp(filePath).metadata();
    const imageId = uuidv4();
    const url = `${API_URL}/uploads/${filename}`;

    const image = await Image.create({
      imageId,
      filename,
      originalName: originalname,
      mimetype,
      size,
      width: finalMeta.width,
      height: finalMeta.height,
      url,
      path: filePath,
    });

    logger.info(`Image uploaded: ${imageId} (${finalMeta.width}x${finalMeta.height})`);

    res.status(201).json({
      success: true,
      imageId: image.imageId,
      url: image.url,
      filename: image.filename,
      size: image.size,
      width: image.width,
      height: image.height,
    });
  } catch (err) {
    next(err);
  }
};
