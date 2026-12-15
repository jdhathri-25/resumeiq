const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const googleAuthSchema = z.object({
  idToken: z.string().min(1),
});

const importTextSchema = z.object({
  text: z.string().min(200).max(50000),
});

const importUrlSchema = z.object({
  url: z.string().url().refine((url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL must use http or https protocol'),
});

const analyzeSchema = z.object({
  resumeId: z.string().uuid(),
  targetRole: z.string().max(200).optional(),
  jobDescription: z.string().max(10000).optional(),
});

const analysisResultSchema = z.object({
  overall_score: z.number().int().min(0).max(100),
  ats_score: z.number().int().min(0).max(100),
  readiness_score: z.number().int().min(0).max(100),
  readiness_label: z.enum(['Job Ready', 'Almost Ready', 'Needs Work']),
  readiness_breakdown: z.object({
    content_quality: z.number().int().min(0).max(100),
    formatting: z.number().int().min(0).max(100),
    keyword_match: z.number().int().min(0).max(100),
    achievements: z.number().int().min(0).max(100),
    completeness: z.number().int().min(0).max(100),
  }),
  sections: z.record(z.object({
    present: z.boolean(),
    score: z.number().int().min(0).max(100),
    feedback: z.string(),
  })),
  section_scores: z.record(z.number().int().min(0).max(100)),
  extracted_skills: z.array(z.string()),
  missing_keywords: z.array(z.string()),
  skills_by_importance: z.array(z.object({
    skill: z.string(),
    importance: z.enum(['High', 'Medium', 'Low']),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert', 'None']),
    relevance: z.number().int().min(0).max(100),
    in_resume: z.boolean(),
  })),
  keyword_density: z.array(z.object({
    keyword: z.string(),
    count: z.number().int(),
    expected: z.number().int(),
    status: z.enum(['good', 'low', 'high']),
  })),
  score_trend: z.object({
    today: z.number().int().min(0).max(100),
    industry_avg: z.number().int().min(0).max(100),
  }),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  improvement_suggestions: z.array(z.string()),
  skill_gap: z.object({
    role: z.string(),
    current: z.array(z.string()),
    required: z.array(z.string()),
    missing: z.array(z.object({
      skill: z.string(),
      priority: z.enum(['High', 'Medium', 'Low']),
      learn: z.string(),
    })),
  }),
  career_recommendations: z.array(z.object({
    role: z.string(),
    match: z.number().int().min(0).max(100),
    reason: z.string(),
    salary_range_inr: z.string(),
    salary_range_usd: z.string(),
    growth: z.string(),
    next_steps: z.array(z.string()),
  })),
});

module.exports = {
  registerSchema,
  loginSchema,
  googleAuthSchema,
  importTextSchema,
  importUrlSchema,
  analyzeSchema,
  analysisResultSchema,
};
