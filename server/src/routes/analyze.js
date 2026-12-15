const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { analyze } = require('../controllers/analyzeController');

const analyzeRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Too many analysis requests. Please wait a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/', authenticate, analyzeRateLimit, analyze);

module.exports = router;
