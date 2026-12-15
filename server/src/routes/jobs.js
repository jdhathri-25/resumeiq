const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { searchJobsHandler, jobsForMe } = require('../controllers/jobsController');

const jobsRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: 'Too many job search requests. Please wait a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.get('/search', authenticate, jobsRateLimit, searchJobsHandler);
router.get('/for-me', authenticate, jobsRateLimit, jobsForMe);

module.exports = router;
