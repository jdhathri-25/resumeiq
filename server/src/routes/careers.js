const express = require('express');
const router = express.Router();

const CAREER_ROLES = [
  'Data Scientist',
  'Frontend Developer',
  'Backend Developer',
  'Full-Stack Developer',
  'Product Manager',
  'DevOps Engineer',
  'ML Engineer',
  'Software Engineer',
  'Mobile Developer',
  'Cloud Architect',
  'Security Engineer',
  'QA Engineer',
  'Technical Lead',
  'Solutions Architect',
  'Data Engineer',
  'UI/UX Designer',
  'Blockchain Developer',
  'Embedded Systems Engineer',
  'Site Reliability Engineer',
  'AI Research Scientist',
];

router.get('/roles', (req, res) => {
  res.json({ roles: CAREER_ROLES });
});

module.exports = router;
