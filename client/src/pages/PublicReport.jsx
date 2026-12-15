import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { analysisApi } from '../lib/api';
import { exportAnalysisPDF } from '../lib/pdfExport';
import ReadinessGauge from '../components/ReadinessGauge';
import ScoreRing from '../components/ScoreRing';
import BreakdownBars from '../components/BreakdownBars';
import SectionBars from '../components/SectionBars';
import KeywordTable from '../components/KeywordTable';
import { CardSkeleton } from '../components/Skeleton';

export default function PublicReport() {
  const { uuid } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!uuid) return;
    analysisApi.getPublicReport(uuid)
      .then(setReport)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [uuid]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-bold text-slate-200 mb-2">Report not found</h2>
        <p className="text-slate-400 mb-6">This report link may be invalid or has been deleted.</p>
        <Link to="/" className="btn-primary">Go to ResumeIQ</Link>
      </div>
    );
  }

  const r = report.result || {};

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Public header */}
      <div className="bg-slate-800/60 border-b border-slate-700 py-4">
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">IQ</span>
            </div>
            <div>
              <span className="font-bold text-white">ResumeIQ</span>
              <span className="text-slate-400 text-sm ml-2">— Public Report</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => exportAnalysisPDF(report)}
              className="btn-secondary py-2 px-4 text-sm"
            >
              📄 Export PDF
            </button>
            <Link to="/signup" className="btn-primary py-2 px-4 text-sm">
              Analyze My Resume →
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Title */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-white">{report.resumeFileName || 'Resume Analysis'}</h1>
          <p className="text-slate-400 text-sm mt-1">
            {report.targetRole && <span className="text-indigo-400 font-medium mr-2">🎯 {report.targetRole}</span>}
            {new Date(report.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}
          </p>
        </motion.div>

        {/* Score rings */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
          <div className="flex flex-wrap justify-center gap-10">
            <ScoreRing score={report.overallScore} label="Overall Score" size={130} strokeWidth={12} />
            <ScoreRing score={report.atsScore} label="ATS Score" size={110} strokeWidth={10} />
            <ScoreRing score={report.readinessScore} label="Readiness" size={110} strokeWidth={10} />
            {report.jobMatchScore && (
              <ScoreRing score={report.jobMatchScore} label="JD Match" size={110} strokeWidth={10} />
            )}
          </div>
        </motion.div>

        {/* Readiness gauge */}
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="card flex flex-col items-center"
          >
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Career Readiness</h3>
            <ReadinessGauge
              score={r.readiness_score || report.readinessScore}
              label={r.readiness_label || 'Needs Work'}
              industryAvg={r.score_trend?.industry_avg || 65}
            />
          </motion.div>

          <div className="space-y-4">
            {r.strengths?.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
                <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wide mb-3">Strengths</h3>
                <ul className="space-y-2">
                  {r.strengths.slice(0, 3).map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>{s}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
            {r.weaknesses?.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="card">
                <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wide mb-3">Areas to Improve</h3>
                <ul className="space-y-2">
                  {r.weaknesses.slice(0, 3).map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="text-red-400 mt-0.5 shrink-0">✗</span>{w}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </div>
        </div>

        {/* Readiness breakdown */}
        {r.readiness_breakdown && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
            <h3 className="font-semibold text-slate-200 mb-5">Readiness Breakdown</h3>
            <BreakdownBars breakdown={r.readiness_breakdown} />
          </motion.div>
        )}

        {/* Section scores */}
        {r.section_scores && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="card">
            <h3 className="font-semibold text-slate-200 mb-4">Section Scores</h3>
            <SectionBars sectionScores={r.section_scores} />
          </motion.div>
        )}

        {/* Keywords */}
        {(r.keyword_density?.length > 0 || r.missing_keywords?.length > 0) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="card">
            <h3 className="font-semibold text-slate-200 mb-4">Keyword Analysis</h3>
            <KeywordTable
              keywords={r.keyword_density || []}
              missingKeywords={r.missing_keywords || []}
            />
          </motion.div>
        )}

        {/* Suggestions */}
        {r.improvement_suggestions?.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="card">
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

        {/* CTA */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="card text-center border-indigo-700/40 bg-indigo-900/10">
          <p className="text-slate-300 mb-4">Want to analyze your own resume?</p>
          <Link to="/signup" className="btn-primary py-3 px-8 inline-block">
            Get Started Free on ResumeIQ →
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
