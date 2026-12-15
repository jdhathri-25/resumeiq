require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resumes');
const analyzeRoutes = require('./routes/analyze');
const analysesRoutes = require('./routes/analyses');
const jobsRoutes = require('./routes/jobs');
const careersRoutes = require('./routes/careers');
const { getPublicReport } = require('./controllers/reportController');
const errorHandler = require('./middleware/error');

const app = express();

// Security headers
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Admin panel route
const { authenticate, requireAdmin } = require('./middleware/auth');
const prisma = require('./db');

app.get('/api/admin/stats', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const [userCount, resumeCount, analysisCount] = await Promise.all([
      prisma.user.count(),
      prisma.resume.count(),
      prisma.analysis.count(),
    ]);

    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        emailVerified: true,
        authProviders: true,
        isAdmin: true,
        _count: { select: { resumes: true } },
      },
    });

    res.json({
      stats: { users: userCount, resumes: resumeCount, analyses: analysisCount },
      recentUsers,
    });
  } catch (err) {
    next(err);
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/analyses', analysesRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/careers', careersRoutes);

// Public report
app.get('/api/report/:uuid', getPublicReport);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 ResumeIQ server running on port ${PORT}`);
  });
}

module.exports = app;
