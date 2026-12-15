import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAnalysis } from '../hooks/useAnalysis';
import { useToast } from '../components/Toast';
import { exportAnalysisPDF } from '../lib/pdfExport';
import ReadinessGauge from '../components/ReadinessGauge';
import ScoreRing from '../components/ScoreRing';
import BreakdownBars from '../components/BreakdownBars';
import SectionBars from '../components/SectionBars';
import SkillRadar from '../components/SkillRadar';
import KeywordTable from '../components/KeywordTable';
import { CardSkeleton } from '../components/Skeleton';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Cell, ResponsiveContainer, Legend
} from 'recharts';

const TABS = ['Overview', 'Skills', 'Readiness', 'Keywords', 'Suggestions'];

const importanceColor = { High: '#10b981', Medium: '#f59e0b', Low: '#64748b' };

export default function Analysis() {
  const { id } = useParams();
  const toast = useToast();
  const { analysis, loading, fetchAnalysis } = useAnalysis();
  const [tab, setTab] = useState(0);

  useEffect(() => {
    if (id) {
      fetchAnalysis(id).catch(() => toast('Could not load analysis', 'error'));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-xl font-bold text-slate-200 mb-2">Analysis not found</h2>
        <p className="text-slate-400 mb-6">This analysis may have been deleted or you don't have access.</p>
        <Link to="/upload" className="btn-primary">Start New Analysis</Link>
      </div>
    );
  }

  const r = analysis.result || {};
  const shareUrl = `${window.location.origin}/report/${analysis.publicUuid}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast('Share link copied!', 'success');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">{analysis.resumeFileName || 'Resume Analysis'}</h1>
          <p className="text-slate-400 text-sm mt-1">
            {analysis.targetRole && <span className="text-indigo-400 font-medium mr-2">🎯 {analysis.targetRole}</span>}
            {new Date(analysis.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleCopyLink} className="btn-secondary py-2 px-4 text-sm">
            🔗 Share
          </button>
          <button onClick={() => exportAnalysisPDF(analysis)} className="btn-primary py-2 px-4 text-sm">
            📄 Export PDF
          </button>
        </div>
      </motion.div>

      {/* Score rings */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="card mb-6"
      >
        <div className="flex flex-wrap justify-center gap-10">
          <ScoreRing score={analysis.overallScore} label="Overall Score" size={130} strokeWidth={12} />
          <ScoreRing score={analysis.atsScore} label="ATS Score" size={110} strokeWidth={10} />
          <ScoreRing score={analysis.readinessScore} label="Readiness" size={110} strokeWidth={10} />
          {analysis.jobMatchScore && (
            <ScoreRing score={analysis.jobMatchScore} label="JD Match" size={110} strokeWidth={10} />
          )}
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-800 rounded-xl mb-6 overflow-x-auto">
        {TABS.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            className={`tab-btn flex-1 whitespace-nowrap ${tab === i ? 'tab-btn-active' : 'tab-btn-inactive'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* TAB: Overview */}
      {tab === 0 && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card flex flex-col items-center"
            >
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Career Readiness</h3>
              <ReadinessGauge
                score={r.readiness_score || analysis.readinessScore}
                label={r.readiness_label || 'Needs Work'}
                industryAvg={r.score_trend?.industry_avg || 65}
              />
            </motion.div>

            <div className="space-y-4">
              {r.strengths?.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
                  <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wide mb-3">Top Strengths</h3>
                  <ul className="space-y-2">
                    {r.strengths.slice(0, 3).map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                        <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
              {r.weaknesses?.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
                  <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wide mb-3">Key Weaknesses</h3>
                  <ul className="space-y-2">
                    {r.weaknesses.slice(0, 3).map((w, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                        <span className="text-red-400 mt-0.5 shrink-0">✗</span>
                        {w}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </div>
          </div>

          {/* Section feedback */}
          {r.sections && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Section Feedback</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {Object.entries(r.sections).map(([key, sec]) => (
                  <div key={key} className="p-3 bg-slate-700/40 rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-200 capitalize">{key}</span>
                      <div className="flex items-center gap-2">
                        <span>{sec.present ? '✅' : '❌'}</span>
                        <span className={`text-xs font-bold ${sec.score >= 75 ? 'text-emerald-400' : sec.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                          {sec.score}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{sec.feedback}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* TAB: Skills */}
      {tab === 1 && (
        <div className="space-y-6">
          {r.skills_by_importance?.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <h3 className="font-semibold text-slate-200 mb-4">Skills by Importance</h3>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={r.skills_by_importance.sort((a, b) => b.relevance - a.relevance).slice(0, 10)}
                  layout="vertical"
                  margin={{ left: 10, right: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis
                    dataKey="skill"
                    type="category"
                    width={90}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                    formatter={(val, name, props) => [
                      `${val} relevance — ${props.payload.in_resume ? '✅ In Resume' : '❌ Missing'}`,
                      props.payload.importance + ' Priority',
                    ]}
                  />
                  <Bar dataKey="relevance" radius={[0, 4, 4, 0]} maxBarSize={22}>
                    {r.skills_by_importance.sort((a, b) => b.relevance - a.relevance).slice(0, 10).map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.in_resume ? importanceColor[entry.importance] || '#6366f1' : '#475569'}
                        opacity={entry.in_resume ? 1 : 0.6}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex gap-4 mt-3 text-xs">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> In Resume</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-500 inline-block" /> Missing</span>
              </div>
            </motion.div>
          )}

          {/* Skill Gap Radar */}
          {r.skill_gap && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
              <h3 className="font-semibold text-slate-200 mb-4">Skill Gap: Current vs Required</h3>
              <SkillRadar current={r.skill_gap.current || []} required={r.skill_gap.required || []} />
            </motion.div>
          )}

          {/* Skill gap missing table */}
          {r.skill_gap?.missing?.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
              <h3 className="font-semibold text-slate-200 mb-4">Missing Skills to Learn</h3>
              <div className="space-y-3">
                {r.skill_gap.missing.map((item) => (
                  <div key={item.skill} className="flex items-center justify-between gap-4 p-3 bg-slate-700/40 rounded-xl">
                    <div>
                      <span className="font-medium text-slate-200">{item.skill}</span>
                      <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${
                        item.priority === 'High' ? 'bg-red-900/40 text-red-400' :
                        item.priority === 'Medium' ? 'bg-amber-900/40 text-amber-400' :
                        'bg-slate-700 text-slate-400'
                      }`}>{item.priority}</span>
                    </div>
                    <a
                      href={item.learn}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-indigo-400 hover:text-indigo-300 underline shrink-0"
                    >
                      Learn →
                    </a>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* TAB: Readiness */}
      {tab === 2 && (
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
            <h3 className="font-semibold text-slate-200 mb-6">Readiness Breakdown</h3>
            <BreakdownBars breakdown={r.readiness_breakdown || {}} />
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
            <h3 className="font-semibold text-slate-200 mb-4">Section Scores</h3>
            <SectionBars sectionScores={r.section_scores || {}} />
          </motion.div>
        </div>
      )}

      {/* TAB: Keywords */}
      {tab === 3 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <h3 className="font-semibold text-slate-200 mb-4">Keyword Analysis</h3>
          <KeywordTable
            keywords={r.keyword_density || []}
            missingKeywords={r.missing_keywords || []}
          />
        </motion.div>
      )}

      {/* TAB: Suggestions */}
      {tab === 4 && (
        <div className="space-y-6">
          {r.improvement_suggestions?.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <h3 className="font-semibold text-slate-200 mb-4">Improvement Suggestions</h3>
              <ol className="space-y-3">
                {r.improvement_suggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-indigo-600/30 text-indigo-400 text-xs font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm text-slate-300 leading-relaxed">{s}</p>
                  </li>
                ))}
              </ol>
            </motion.div>
          )}

          {r.career_recommendations?.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-slate-200">Career Recommendations</h3>
                <Link to="/careers" className="text-sm text-indigo-400 hover:text-indigo-300">
                  View All →
                </Link>
              </div>
              <div className="space-y-3">
                {r.career_recommendations.slice(0, 3).map((rec, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 bg-slate-700/40 rounded-xl">
                    <div className="w-12 h-12 shrink-0 rounded-full border-2 border-indigo-500 flex items-center justify-center">
                      <span className="text-indigo-400 font-bold text-sm">{rec.match}%</span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-200">{rec.role}</p>
                      <p className="text-xs text-slate-400">{rec.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
