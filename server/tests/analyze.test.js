const request = require('supertest');
const app = require('../src/index');
const prisma = require('../src/db');

const stamp = Date.now();
const TEST_EMAIL = `analyzetest-${stamp}@example.com`;
const TEST_PASSWORD = 'TestPass123!';
let authToken = '';
let resumeId = '';
let analysisId = '';
let publicUuid = '';

beforeAll(async () => {
  // Register + login
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Analyze Tester', email: TEST_EMAIL, password: TEST_PASSWORD });

  authToken = reg.body.token;

  // Create a resume via import-text
  const resume = await request(app)
    .post('/api/resumes/import-text')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      text: `John Developer
john@example.com | +1-555-0100 | linkedin.com/in/johndeveloper

SUMMARY
Experienced full-stack developer with 5 years of building scalable web applications
using JavaScript, React, Node.js, and PostgreSQL. Strong background in REST API design,
performance optimization, and agile methodologies. Proven track record of delivering
high-quality software on time.

EXPERIENCE
Senior Software Engineer | TechCorp | 2021 - Present
- Built React dashboard reducing page load by 40%
- Designed Node.js microservices handling 50k requests per day
- Optimized PostgreSQL queries improving response time by 35%
- Led team of 4 engineers across 3 product releases

Software Engineer | StartupABC | 2019 - 2021
- Developed REST APIs with Express.js serving 10k+ daily users
- Implemented Docker containerization across all services
- Built Python ETL pipeline processing 1M records daily

EDUCATION
B.Tech Computer Science | State University | 2015-2019 | CGPA: 8.5

SKILLS
JavaScript, TypeScript, React, Node.js, Python, PostgreSQL, Docker, Git, AWS, Redis

PROJECTS
E-commerce Platform: React + Node.js + PostgreSQL, 1000+ active users
Data Dashboard: Python + FastAPI + React, real-time analytics`,
    });

  resumeId = resume.body.resumeId;
});

afterAll(async () => {
  try {
    await prisma.user.deleteMany({ where: { email: { contains: `analyzetest-${stamp}` } } });
  } catch {}
  await prisma.$disconnect();
});

describe('POST /api/resumes/import-text', () => {
  it('rejects text under 200 chars', async () => {
    const res = await request(app)
      .post('/api/resumes/import-text')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ text: 'too short' });
    expect(res.status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await request(app)
      .post('/api/resumes/import-text')
      .send({ text: 'x'.repeat(300) });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/resumes', () => {
  it('lists resumes for the authenticated user', async () => {
    const res = await request(app)
      .get('/api/resumes')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.resumes)).toBe(true);
    expect(res.body.resumes.length).toBeGreaterThanOrEqual(1);
  });
});

describe('POST /api/analyze', () => {
  it('requires authentication', async () => {
    const res = await request(app)
      .post('/api/analyze')
      .send({ resumeId });
    expect(res.status).toBe(401);
  });

  it('rejects invalid resumeId format', async () => {
    const res = await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ resumeId: 'not-a-uuid' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for non-existent resumeId', async () => {
    const res = await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ resumeId: '00000000-0000-4000-8000-000000000000' });
    expect(res.status).toBe(404);
  });

  it('runs analysis and returns scores', async () => {
    expect(resumeId).toBeTruthy();

    const res = await request(app)
      .post('/api/analyze')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ resumeId, targetRole: 'Software Engineer' });

    expect(res.status).toBe(201);
    expect(res.body.analysisId).toBeDefined();
    expect(typeof res.body.overallScore).toBe('number');
    expect(res.body.overallScore).toBeGreaterThanOrEqual(0);
    expect(res.body.overallScore).toBeLessThanOrEqual(100);
    expect(typeof res.body.atsScore).toBe('number');
    expect(typeof res.body.readinessScore).toBe('number');
    expect(res.body.publicUuid).toBeDefined();

    analysisId = res.body.analysisId;
    publicUuid = res.body.publicUuid;
  }, 30000);
});

describe('GET /api/analyses/:id', () => {
  it('returns full analysis with result object', async () => {
    if (!analysisId) return;

    const res = await request(app)
      .get(`/api/analyses/${analysisId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(analysisId);
    expect(res.body.result).toBeDefined();
    expect(res.body.result.overall_score).toBeDefined();
    expect(res.body.result.career_recommendations).toBeDefined();
    expect(Array.isArray(res.body.result.career_recommendations)).toBe(true);
  });
});

describe('GET /api/report/:uuid (public)', () => {
  it('returns report without authentication', async () => {
    if (!publicUuid) return;

    const res = await request(app).get(`/api/report/${publicUuid}`);

    expect(res.status).toBe(200);
    expect(res.body.publicUuid).toBe(publicUuid);
    expect(res.body.result).toBeDefined();
  });

  it('returns 404 for unknown uuid', async () => {
    const res = await request(app).get('/api/report/00000000-0000-0000-0000-000000000000');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/careers/roles', () => {
  it('returns list of career roles without auth', async () => {
    const res = await request(app).get('/api/careers/roles');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.roles)).toBe(true);
    expect(res.body.roles.length).toBeGreaterThan(5);
  });
});
