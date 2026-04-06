const express = require('express');
const router = express.Router();
const { getGallery, deleteGalleryItem } = require('../controllers/galleryController');

router.get('/', getGallery);
router.delete('/:id', deleteGalleryItem);

module.exports = router;
