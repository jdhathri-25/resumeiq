const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { listAnalyses, getAnalysis } = require('../controllers/analyzeController');
const { getPublicReport } = require('../controllers/reportController');

router.get('/', authenticate, listAnalyses);
router.get('/:id', authenticate, getAnalysis);

module.exports = router;
