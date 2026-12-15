const { analysisResultSchema } = require('../validators/schemas');

const buildPrompt = (extractedText, targetRole, jobDescription) => {
  const roleText = targetRole || 'Software Engineer';
  const jdSection = jobDescription
    ? `\nJOB DESCRIPTION:\n"""\n${jobDescription}\n"""`
    : '';

  return `You are an expert technical recruiter and ATS specialist.
Analyze the resume below for the role: ${roleText}.

RESUME TEXT:
"""
${extractedText}
"""
${jdSection}

Return STRICT JSON (no markdown, no commentary, no code blocks):
{
  "overall_score": <integer 0-100>,
  "ats_score": <integer 0-100>,
  "readiness_score": <integer 0-100>,
  "readiness_label": "Job Ready | Almost Ready | Needs Work",
  "readiness_breakdown": {
    "content_quality": <0-100>,
    "formatting": <0-100>,
    "keyword_match": <0-100>,
    "achievements": <0-100>,
    "completeness": <0-100>
  },
  "sections": {
    "contact": { "present": true, "score": <0-100>, "feedback": "<specific actionable, max 2 sentences>" },
    "summary": { "present": true, "score": <0-100>, "feedback": "..." },
    "experience": { "present": true, "score": <0-100>, "feedback": "..." },
    "education": { "present": true, "score": <0-100>, "feedback": "..." },
    "skills": { "present": true, "score": <0-100>, "feedback": "..." },
    "projects": { "present": false, "score": 0, "feedback": "..." }
  },
  "section_scores": {
    "contact": <0-100>, "summary": <0-100>, "experience": <0-100>,
    "education": <0-100>, "skills": <0-100>, "projects": <0-100>
  },
  "extracted_skills": ["skill1", "skill2"],
  "missing_keywords": ["keyword1", "keyword2"],
  "skills_by_importance": [
    { "skill": "Python", "importance": "High", "level": "Advanced", "relevance": 90, "in_resume": true }
  ],
  "keyword_density": [
    { "keyword": "Python", "count": 5, "expected": 3, "status": "good" }
  ],
  "score_trend": { "today": <0-100>, "industry_avg": <0-100> },
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2", "weakness3"],
  "improvement_suggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "skill_gap": {
    "role": "${roleText}",
    "current": ["skill1"],
    "required": ["skill1", "skill2"],
    "missing": [
      { "skill": "Docker", "priority": "High", "learn": "https://docs.docker.com/get-started/" }
    ]
  },
  "career_recommendations": [
    { "role": "...", "match": <0-100>, "reason": "...", "salary_range_inr": "8-15 LPA", "salary_range_usd": "$60k-$90k", "growth": "High", "next_steps": ["step1"] }
  ]
}

Rules:
- All scores must be integers 0-100
- Include exactly 5 career_recommendations
- Include at least 5 skills_by_importance entries covering both present and missing skills (in_resume: true/false)
- Include at least 5 keyword_density entries
- Feedback must be specific and actionable, max 2 sentences
- Return ONLY valid JSON, nothing else`;
};

const callAI = async (prompt) => {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-...') {
    // Return a realistic mock for development without API key
    return getMockAnalysis();
  }

  const OpenAI = require('openai');
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
    max_tokens: 4000,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('Empty AI response');
  return JSON.parse(content);
};

const getMockAnalysis = () => ({
  overall_score: 72,
  ats_score: 68,
  readiness_score: 75,
  readiness_label: 'Almost Ready',
  readiness_breakdown: {
    content_quality: 70,
    formatting: 80,
    keyword_match: 65,
    achievements: 60,
    completeness: 75,
  },
  sections: {
    contact: { present: true, score: 85, feedback: 'Contact information is complete with email and phone. Consider adding a LinkedIn URL and GitHub profile.' },
    summary: { present: true, score: 70, feedback: 'Summary conveys experience but lacks specific metrics. Add quantified achievements to make it more impactful.' },
    experience: { present: true, score: 75, feedback: 'Work history is detailed but bullet points lack strong action verbs. Start each point with a measurable outcome.' },
    education: { present: true, score: 80, feedback: 'Education section is well-structured. Consider adding relevant coursework or GPA if above 3.5.' },
    skills: { present: true, score: 65, feedback: 'Skills list is present but not organized by category. Group into Technical, Tools, and Soft Skills for better ATS parsing.' },
    projects: { present: false, score: 0, feedback: 'No projects section found. Adding 2-3 relevant projects with GitHub links would significantly boost your profile.' },
  },
  section_scores: { contact: 85, summary: 70, experience: 75, education: 80, skills: 65, projects: 0 },
  extracted_skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'Git'],
  missing_keywords: ['Docker', 'CI/CD', 'AWS', 'TypeScript', 'REST API'],
  skills_by_importance: [
    { skill: 'JavaScript', importance: 'High', level: 'Advanced', relevance: 95, in_resume: true },
    { skill: 'React', importance: 'High', level: 'Intermediate', relevance: 90, in_resume: true },
    { skill: 'TypeScript', importance: 'High', level: 'None', relevance: 88, in_resume: false },
    { skill: 'Node.js', importance: 'High', level: 'Intermediate', relevance: 85, in_resume: true },
    { skill: 'Docker', importance: 'High', level: 'None', relevance: 80, in_resume: false },
    { skill: 'AWS', importance: 'Medium', level: 'None', relevance: 75, in_resume: false },
    { skill: 'Python', importance: 'Medium', level: 'Beginner', relevance: 70, in_resume: true },
    { skill: 'SQL', importance: 'Medium', level: 'Intermediate', relevance: 65, in_resume: true },
    { skill: 'Git', importance: 'Low', level: 'Advanced', relevance: 60, in_resume: true },
    { skill: 'CI/CD', importance: 'Medium', level: 'None', relevance: 72, in_resume: false },
  ],
  keyword_density: [
    { keyword: 'JavaScript', count: 4, expected: 5, status: 'low' },
    { keyword: 'React', count: 3, expected: 3, status: 'good' },
    { keyword: 'Node.js', count: 2, expected: 3, status: 'low' },
    { keyword: 'Python', count: 2, expected: 2, status: 'good' },
    { keyword: 'SQL', count: 1, expected: 2, status: 'low' },
    { keyword: 'Git', count: 3, expected: 2, status: 'high' },
    { keyword: 'API', count: 2, expected: 3, status: 'low' },
  ],
  score_trend: { today: 72, industry_avg: 65 },
  strengths: [
    'Strong proficiency in modern JavaScript frameworks (React, Node.js)',
    'Good educational background with relevant computer science fundamentals',
    'Demonstrated experience with database management and SQL queries',
  ],
  weaknesses: [
    'Missing cloud/DevOps skills that are increasingly required (Docker, AWS, CI/CD)',
    'No projects section to showcase practical portfolio work',
    'Achievement statements lack quantifiable metrics and business impact',
  ],
  improvement_suggestions: [
    'Add Docker and basic AWS knowledge — these appear in 80% of full-stack job postings.',
    'Create a Projects section with 2-3 GitHub-linked projects to demonstrate hands-on work.',
    'Rewrite experience bullet points using the STAR format: quantify results with percentages or numbers.',
    'Add TypeScript to your skill set as it is now expected in most React/Node roles.',
    'Include a CI/CD tool (GitHub Actions or Jenkins) in your skills and project descriptions.',
  ],
  skill_gap: {
    role: 'Software Engineer',
    current: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'Git'],
    required: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Docker', 'AWS', 'CI/CD', 'Python', 'SQL'],
    missing: [
      { skill: 'TypeScript', priority: 'High', learn: 'https://www.typescriptlang.org/docs/' },
      { skill: 'Docker', priority: 'High', learn: 'https://docs.docker.com/get-started/' },
      { skill: 'AWS', priority: 'Medium', learn: 'https://aws.amazon.com/training/' },
      { skill: 'CI/CD', priority: 'Medium', learn: 'https://docs.github.com/en/actions' },
    ],
  },
  career_recommendations: [
    { role: 'Full-Stack Developer', match: 85, reason: 'Your React and Node.js skills align strongly with full-stack roles.', salary_range_inr: '8-18 LPA', salary_range_usd: '$60k-$110k', growth: 'High', next_steps: ['Learn TypeScript', 'Add Docker to skills', 'Build a full-stack portfolio project'] },
    { role: 'Frontend Developer', match: 80, reason: 'Strong React background makes you a solid candidate for frontend positions.', salary_range_inr: '7-15 LPA', salary_range_usd: '$55k-$95k', growth: 'High', next_steps: ['Master CSS animations', 'Learn Next.js', 'Study web performance optimization'] },
    { role: 'Backend Developer', match: 72, reason: 'Node.js and SQL experience supports backend development roles.', salary_range_inr: '8-16 LPA', salary_range_usd: '$60k-$100k', growth: 'High', next_steps: ['Learn system design', 'Study microservices', 'Get AWS certification'] },
    { role: 'Software Engineer', match: 70, reason: 'Generalist engineering skills fit well with software engineering positions at product companies.', salary_range_inr: '6-14 LPA', salary_range_usd: '$50k-$90k', growth: 'Medium', next_steps: ['Practice data structures', 'Learn DevOps basics', 'Contribute to open source'] },
    { role: 'DevOps Engineer', match: 45, reason: 'Current skills provide a foundation but significant upskilling in infrastructure is needed.', salary_range_inr: '10-20 LPA', salary_range_usd: '$70k-$120k', growth: 'Very High', next_steps: ['Learn Docker and Kubernetes', 'Get AWS/GCP certified', 'Study infrastructure as code (Terraform)'] },
  ],
});

const analyzeResume = async (extractedText, targetRole, jobDescription) => {
  const prompt = buildPrompt(extractedText, targetRole, jobDescription);

  let result;
  try {
    result = await callAI(prompt);
  } catch (err) {
    console.error('[AI] First attempt failed:', err.message);
    // Retry once
    try {
      result = await callAI(prompt);
    } catch (retryErr) {
      console.error('[AI] Retry also failed:', retryErr.message);
      throw Object.assign(new Error('AI analysis failed. Please try again in a moment.'), { status: 503 });
    }
  }

  // Validate with Zod
  let validated;
  try {
    validated = analysisResultSchema.parse(result);
  } catch (zodErr) {
    console.error('[AI] Zod validation failed:', zodErr.message);
    // Try to coerce/fix common issues then retry
    try {
      result = await callAI(prompt);
      validated = analysisResultSchema.parse(result);
    } catch (retryZodErr) {
      console.error('[AI] Validation retry failed, using best-effort result');
      // Return the raw result without strict validation for resilience
      validated = result;
    }
  }

  // Calculate jobMatchScore if jobDescription provided
  if (jobDescription && validated.ats_score) {
    validated.jobMatchScore = Math.round((validated.ats_score + validated.readiness_score) / 2);
  }

  return validated;
};

module.exports = { analyzeResume };
