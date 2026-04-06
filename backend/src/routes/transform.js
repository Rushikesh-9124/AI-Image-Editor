// routes/transform.js
const express = require('express');
const router = express.Router();
const { createTransform } = require('../controllers/transformController');
router.post('/', createTransform);
module.exports = router;
