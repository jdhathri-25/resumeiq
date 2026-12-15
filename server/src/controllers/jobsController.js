const { searchJobs } = require('../services/jobsService');
const prisma = require('../db');

const searchJobsHandler = async (req, res, next) => {
  try {
    const { keywords = '', location = 'India', country = 'in' } = req.query;
    const jobs = await searchJobs({ keywords, location, country });
    res.json({ jobs, count: jobs.length });
  } catch (err) {
    next(err);
  }
};

const jobsForMe = async (req, res, next) => {
  try {
    // Get the latest analysis for the user
    const latestAnalysis = await prisma.analysis.findFirst({
      where: { resume: { userId: req.user.id } },
      orderBy: { createdAt: 'desc' },
    });

    if (!latestAnalysis) {
      return res.json({ jobs: [], count: 0, message: 'No analysis found. Upload and analyze a resume first.' });
    }

    let resultJson;
    try {
      resultJson = JSON.parse(latestAnalysis.resultJson);
    } catch {
      resultJson = {};
    }

    // Build keywords from top skills and target role
    const topSkills = (resultJson.extracted_skills || []).slice(0, 5);
    const targetRole = latestAnalysis.targetRole || '';
    const keywordParts = [targetRole, ...topSkills].filter(Boolean);
    const keywords = keywordParts.slice(0, 3).join(' ');

    const jobs = await searchJobs({ keywords, location: 'India', country: 'in' });
    res.json({ jobs, count: jobs.length, keywords });
  } catch (err) {
    next(err);
  }
};

module.exports = { searchJobsHandler, jobsForMe };
