import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { analysisApi } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';
import ReadinessGauge from '../components/ReadinessGauge';
import { CardSkeleton } from '../components/Skeleton';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';

const scoreColor = (s) => s >= 75 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analysisApi.list()
      .then((data) => setAnalyses(data.analyses || []))
      .catch(() => toast('Could not load analyses', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const latest = analyses[0];
  const latestResult = latest ? (() => { try { return JSON.parse(latest.resultJson || '{}'); } catch { return {}; } })() : null;

  // Score history (last 10 analyses, oldest first)
  const scoreHistory = [...analyses].reverse().slice(-10).map((a) => ({
    date: new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    overall: a.overallScore,
    ats: a.atsScore,
  }));

  // Skill frequency across all analyses
  const skillFreq = {};
  analyses.forEach((a) => {
    let res = {};
    try { res = JSON.parse(a.resultJson || '{}'); } catch {}
    (res.extracted_skills || []).forEach((s) => {
      skillFreq[s] = (skillFreq[s] || 0) + 1;
    });
  });
  const skillData = Object.entries(skillFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([skill, count]) => ({ skill, count }));

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-4">
        <CardSkeleton />
        <div className="grid md:grid-cols-2 gap-4">
          <CardSkeleton /><CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {analyses.length === 0
              ? 'Start by analyzing your first resume'
              : `${analyses.length} analysis${analyses.length > 1 ? 'es' : ''} · Last: ${new Date(analyses[0]?.createdAt).toLocaleDateString()}`}
          </p>
        </div>
        <Link to="/upload" className="btn-primary py-2.5 px-5">
          + New Analysis
        </Link>
      </div>

      {analyses.length === 0 ? (
        <EmptyDashboard />
      ) : (
        <div className="space-y-6">
          {/* Top row: Gauge + Stats */}
          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card flex flex-col items-center md:col-span-1"
            >
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Latest Readiness</h3>
              <ReadinessGauge
                score={latest?.readinessScore || 0}
                label={latestResult?.readiness_label || 'Needs Work'}
                industryAvg={latestResult?.score_trend?.industry_avg || 65}
              />
            </motion.div>

            <div className="md:col-span-2 grid grid-cols-3 gap-4">
              {[
                { label: 'Overall Score', value: latest?.overallScore || 0, icon: '🎯' },
                { label: 'ATS Score', value: latest?.atsScore || 0, icon: '🤖' },
                { label: 'Analyses Run', value: analyses.length, icon: '📊', noColor: true },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="card text-center"
                >
                  <div className="text-2xl mb-1">{stat.icon}</div>
                  <div
                    className="text-3xl font-extrabold"
                    style={{ color: stat.noColor ? '#94a3b8' : scoreColor(stat.value) }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Score history */}
          {scoreHistory.length > 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
              <h3 className="font-semibold text-slate-200 mb-4">Score History</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={scoreHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                  <Line type="monotone" dataKey="overall" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} name="Overall" />
                  <Line type="monotone" dataKey="ats" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="ATS" />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Skill frequency */}
          {skillData.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
              <h3 className="font-semibold text-slate-200 mb-4">Your Top Skills (across all analyses)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={skillData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={50}>
                    {skillData.map((_, i) => (
                      <Cell key={i} fill={['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#06b6d4', '#f97316'][i % 8]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Recent analyses */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="card">
            <h3 className="font-semibold text-slate-200 mb-4">Recent Analyses</h3>
            <div className="space-y-3">
              {analyses.slice(0, 5).map((a) => (
                <div
                  key={a.id}
                  onClick={() => navigate(`/analysis/${a.id}`)}
                  className="flex items-center justify-between gap-4 p-3 bg-slate-700/40 rounded-xl hover:bg-slate-700/60 cursor-pointer transition-colors"
                >
                  <div>
                    <p className="font-medium text-slate-200 text-sm">{a.resumeFileName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {a.targetRole && `${a.targetRole} · `}
                      {new Date(a.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm" style={{ color: scoreColor(a.overallScore) }}>
                      {a.overallScore}
                    </span>
                    <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function EmptyDashboard() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
      <div className="text-6xl mb-6">📋</div>
      <h2 className="text-xl font-bold text-slate-200 mb-3">No analyses yet</h2>
      <p className="text-slate-400 mb-8 max-w-md mx-auto">
        Upload your resume and get a detailed AI analysis with scores, skill gaps, and career recommendations.
      </p>
      <Link to="/upload" className="btn-primary py-3 px-8 text-base">
        Analyze My Resume →
      </Link>
    </motion.div>
  );
}
