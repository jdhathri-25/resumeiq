const prisma = require('../db');

const getPublicReport = async (req, res, next) => {
  try {
    const { uuid } = req.params;

    const analysis = await prisma.analysis.findUnique({
      where: { publicUuid: uuid },
      include: { resume: { select: { fileName: true, source: true } } },
    });

    if (!analysis) {
      return res.status(404).json({ error: 'Report not found' });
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

module.exports = { getPublicReport };
