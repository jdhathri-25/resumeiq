const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { register, login, googleLogin, me, linkGoogle, unlinkGoogle } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const googleRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: 'Too many Google sign-in attempts. Please try again in a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleRateLimit, googleLogin);
router.get('/me', authenticate, me);
router.post('/link-google', authenticate, linkGoogle);
router.post('/unlink-google', authenticate, unlinkGoogle);

module.exports = router;
