const express = require('express');
const router = express.Router();
const { getJob, downloadResult } = require('../controllers/jobController');

router.get('/:jobId', getJob);
router.get('/:jobId/download', downloadResult);

module.exports = router;
