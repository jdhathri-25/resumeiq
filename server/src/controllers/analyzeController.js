const prisma = require('../db');
const { analyzeResume } = require('../services/aiService');
const { analyzeSchema } = require('../validators/schemas');
const { v4: uuidv4 } = require('crypto').randomUUID ? require('crypto') : { randomUUID: () => require('crypto').randomUUID() };

// Use crypto.randomUUID which is built into Node 14.17+
const generateUuid = () => {
  try {
    return require('crypto').randomUUID();
  } catch {
    // Fallback
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
};

const analyze = async (req, res, next) => {
  try {
    const { resumeId, targetRole, jobDescription } = analyzeSchema.parse(req.body);

    const resume = await prisma.resume.findFirst({
      where: { id: resumeId, userId: req.user.id },
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Perform AI analysis
    const result = await analyzeResume(resume.extractedText, targetRole, jobDescription);

    const jobMatchScore = jobDescription
      ? result.jobMatchScore || Math.round((result.ats_score + result.readiness_score) / 2)
      : null;

    const analysis = await prisma.analysis.create({
      data: {
        resumeId: resume.id,
        overallScore: result.overall_score,
        atsScore: result.ats_score,
        readinessScore: result.readiness_score,
        targetRole: targetRole || null,
        jobMatchScore,
        resultJson: JSON.stringify(result),
        publicUuid: generateUuid(),
      },
    });

    res.status(201).json({
      analysisId: analysis.id,
      overallScore: analysis.overallScore,
      atsScore: analysis.atsScore,
      readinessScore: analysis.readinessScore,
      publicUuid: analysis.publicUuid,
    });
  } catch (err) {
    next(err);
  }
};

const listAnalyses = async (req, res, next) => {
  try {
    const analyses = await prisma.analysis.findMany({
      where: { resume: { userId: req.user.id } },
      include: { resume: { select: { fileName: true } } },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      analyses: analyses.map((a) => ({
        id: a.id,
        resumeFileName: a.resume.fileName,
        overallScore: a.overallScore,
        atsScore: a.atsScore,
        readinessScore: a.readinessScore,
        targetRole: a.targetRole,
        publicUuid: a.publicUuid,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
};

const getAnalysis = async (req, res, next) => {
  try {
    const analysis = await prisma.analysis.findFirst({
      where: { id: req.params.id, resume: { userId: req.user.id } },
      include: { resume: { select: { fileName: true, source: true } } },
    });

    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    let resultJson;
    try {
      resultJson = JSON.parse(analysis.resultJson);
    } catch {
      resultJson = {};
    }

    res.json({
      id: analysis.id,
      resumeFileName: analysis.resume.fileName,
      overallScore: analysis.overallScore,
      atsScore: analysis.atsScore,
      readinessScore: analysis.readinessScore,
      targetRole: analysis.targetRole,
      jobMatchScore: analysis.jobMatchScore,
      publicUuid: analysis.publicUuid,
      createdAt: analysis.createdAt,
      result: resultJson,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { analyze, listAnalyses, getAnalysis };
