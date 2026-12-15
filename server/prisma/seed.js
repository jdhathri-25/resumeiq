require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const prisma = new PrismaClient();

const mockAnalysisResult = {
  overall_score: 78,
  ats_score: 72,
  readiness_score: 80,
  readiness_label: 'Almost Ready',
  readiness_breakdown: {
    content_quality: 75,
    formatting: 82,
    keyword_match: 70,
    achievements: 68,
    completeness: 80,
  },
  sections: {
    contact: { present: true, score: 90, feedback: 'Complete contact info with LinkedIn. Add GitHub profile link.' },
    summary: { present: true, score: 75, feedback: 'Good summary but add specific metrics. Mention years of experience explicitly.' },
    experience: { present: true, score: 80, feedback: 'Well-structured experience section. Quantify more achievements with percentages.' },
    education: { present: true, score: 85, feedback: 'Education section is complete. Consider adding relevant coursework.' },
    skills: { present: true, score: 70, feedback: 'Good skills list. Organize by category for better ATS parsing.' },
    projects: { present: true, score: 65, feedback: 'Projects section present. Add GitHub links and tech stack details.' },
  },
  section_scores: { contact: 90, summary: 75, experience: 80, education: 85, skills: 70, projects: 65 },
  extracted_skills: ['JavaScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'Git', 'Docker'],
  missing_keywords: ['Kubernetes', 'CI/CD', 'AWS', 'TypeScript', 'GraphQL'],
  skills_by_importance: [
    { skill: 'JavaScript', importance: 'High', level: 'Advanced', relevance: 95, in_resume: true },
    { skill: 'TypeScript', importance: 'High', level: 'None', relevance: 90, in_resume: false },
    { skill: 'React', importance: 'High', level: 'Advanced', relevance: 88, in_resume: true },
    { skill: 'Node.js', importance: 'High', level: 'Intermediate', relevance: 85, in_resume: true },
    { skill: 'Docker', importance: 'High', level: 'Beginner', relevance: 80, in_resume: true },
    { skill: 'AWS', importance: 'Medium', level: 'None', relevance: 75, in_resume: false },
    { skill: 'Python', importance: 'Medium', level: 'Intermediate', relevance: 70, in_resume: true },
    { skill: 'PostgreSQL', importance: 'Medium', level: 'Intermediate', relevance: 68, in_resume: true },
    { skill: 'CI/CD', importance: 'Medium', level: 'None', relevance: 72, in_resume: false },
    { skill: 'Git', importance: 'Low', level: 'Advanced', relevance: 60, in_resume: true },
  ],
  keyword_density: [
    { keyword: 'JavaScript', count: 5, expected: 5, status: 'good' },
    { keyword: 'React', count: 4, expected: 4, status: 'good' },
    { keyword: 'Node.js', count: 3, expected: 4, status: 'low' },
    { keyword: 'Python', count: 2, expected: 2, status: 'good' },
    { keyword: 'Docker', count: 1, expected: 2, status: 'low' },
    { keyword: 'AWS', count: 0, expected: 3, status: 'low' },
    { keyword: 'TypeScript', count: 0, expected: 4, status: 'low' },
  ],
  score_trend: { today: 78, industry_avg: 65 },
  strengths: [
    'Strong full-stack JavaScript expertise with React and Node.js',
    'Good database knowledge with PostgreSQL and query optimization',
    'Solid project portfolio demonstrating practical application of skills',
  ],
  weaknesses: [
    'Missing cloud infrastructure skills (AWS/GCP) increasingly required in senior roles',
    'No TypeScript experience which is now standard in enterprise React development',
    'Limited CI/CD pipeline experience reduces DevOps readiness',
  ],
  improvement_suggestions: [
    'Add TypeScript to your tech stack — it appears in 85% of React job postings.',
    'Get AWS Cloud Practitioner certified to open senior engineering opportunities.',
    'Set up a GitHub Actions CI/CD pipeline in one of your projects.',
    'Add Kubernetes to your Docker knowledge for container orchestration roles.',
    'Include GraphQL experience to target modern API-heavy companies.',
  ],
  skill_gap: {
    role: 'Full-Stack Developer',
    current: ['JavaScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'Git', 'Docker'],
    required: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Docker', 'AWS', 'CI/CD', 'PostgreSQL'],
    missing: [
      { skill: 'TypeScript', priority: 'High', learn: 'https://www.typescriptlang.org/docs/' },
      { skill: 'AWS', priority: 'High', learn: 'https://aws.amazon.com/training/' },
      { skill: 'CI/CD', priority: 'Medium', learn: 'https://docs.github.com/en/actions' },
      { skill: 'Kubernetes', priority: 'Low', learn: 'https://kubernetes.io/docs/tutorials/' },
    ],
  },
  career_recommendations: [
    { role: 'Full-Stack Developer', match: 88, reason: 'Your React and Node.js experience aligns perfectly with full-stack roles.', salary_range_inr: '10-20 LPA', salary_range_usd: '$70k-$120k', growth: 'High', next_steps: ['Learn TypeScript', 'Add AWS basics', 'Build a SaaS project'] },
    { role: 'Frontend Developer', match: 82, reason: 'Strong React skills make you an excellent frontend candidate.', salary_range_inr: '8-16 LPA', salary_range_usd: '$60k-$100k', growth: 'High', next_steps: ['Master Next.js', 'Learn CSS animations', 'Study web performance'] },
    { role: 'Backend Developer', match: 75, reason: 'Node.js and PostgreSQL experience supports strong backend development.', salary_range_inr: '9-18 LPA', salary_range_usd: '$65k-$110k', growth: 'High', next_steps: ['Study system design', 'Learn microservices', 'Get AWS certified'] },
    { role: 'DevOps Engineer', match: 50, reason: 'Docker experience provides a foundation but significant upskilling needed.', salary_range_inr: '12-22 LPA', salary_range_usd: '$80k-$130k', growth: 'Very High', next_steps: ['Learn Kubernetes', 'Study Terraform', 'Get AWS DevOps certification'] },
    { role: 'Software Engineer', match: 72, reason: 'General engineering skills fit well with product company positions.', salary_range_inr: '8-15 LPA', salary_range_usd: '$60k-$95k', growth: 'Medium', next_steps: ['Practice algorithms', 'Study distributed systems', 'Contribute to OSS'] },
  ],
};

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo users
  const passwordHash = await bcrypt.hash('password123', 10);

  const user1 = await prisma.user.upsert({
    where: { email: 'demo@resumeiq.dev' },
    update: {},
    create: {
      email: 'demo@resumeiq.dev',
      name: 'Demo User',
      passwordHash,
      emailVerified: true,
      authProviders: JSON.stringify(['password']),
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash: await bcrypt.hash('admin123', 10),
      emailVerified: true,
      authProviders: JSON.stringify(['password']),
      isAdmin: true,
    },
  });

  // Create a sample resume for user1
  const resume = await prisma.resume.upsert({
    where: { id: 'seed-resume-001' },
    update: {},
    create: {
      id: 'seed-resume-001',
      userId: user1.id,
      fileName: 'sample-resume.pdf',
      source: 'upload',
      extractedText: `John Developer
john.developer@email.com | +91-9876543210 | linkedin.com/in/johndeveloper

SUMMARY
Full-stack developer with 4 years of experience building scalable web applications using JavaScript, React, and Node.js. Passionate about clean code and excellent user experiences.

EXPERIENCE
Senior Frontend Developer | TechCorp India | 2022 - Present
- Built React dashboard reducing load time by 40%
- Led team of 3 developers for key product features
- Implemented PostgreSQL query optimizations improving performance by 30%

Software Developer | StartupXYZ | 2020 - 2022
- Developed Node.js REST APIs serving 10k+ daily users
- Implemented Docker containerization for all services
- Built Python data processing scripts for analytics pipeline

EDUCATION
B.Tech Computer Science | IIT Delhi | 2016-2020 | CGPA: 8.2

SKILLS
JavaScript, React, Node.js, Python, PostgreSQL, Docker, Git, Redux, Express.js

PROJECTS
- E-commerce Platform: React + Node.js + PostgreSQL, 500+ users
- Task Manager App: React Native mobile app with offline sync`,
    },
  });

  // Create a sample analysis
  await prisma.analysis.upsert({
    where: { publicUuid: 'seed-public-report-uuid-001' },
    update: {},
    create: {
      id: 'seed-analysis-001',
      resumeId: resume.id,
      overallScore: mockAnalysisResult.overall_score,
      atsScore: mockAnalysisResult.ats_score,
      readinessScore: mockAnalysisResult.readiness_score,
      targetRole: 'Full-Stack Developer',
      resultJson: JSON.stringify(mockAnalysisResult),
      publicUuid: 'seed-public-report-uuid-001',
    },
  });

  console.log('✅ Seed complete!');
  console.log('  Demo user: demo@resumeiq.dev / password123');
  console.log('  Admin user: admin@example.com / admin123');
  console.log('  Sample analysis ID: seed-analysis-001');
  console.log('  Public report: /report/seed-public-report-uuid-001');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
