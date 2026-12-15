const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadResume, importText, importUrl, listResumes, deleteResume } = require('../controllers/resumeController');

router.post('/upload', authenticate, upload.single('resume'), uploadResume);
router.post('/import-text', authenticate, importText);
router.post('/import-url', authenticate, importUrl);
router.get('/', authenticate, listResumes);
router.delete('/:id', authenticate, deleteResume);

module.exports = router;
