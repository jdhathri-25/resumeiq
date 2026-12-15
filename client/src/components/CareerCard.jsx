import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ScoreRing from './ScoreRing';

export default function CareerCard({ rec, index = 0 }) {
  const [showInr, setShowInr] = useState(true);
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="card hover:border-indigo-600/40 transition-all duration-200"
    >
      <div className="flex gap-4">
        <ScoreRing score={rec.match} size={80} strokeWidth={8} />
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-slate-100">{rec.role}</h3>
          <p className="text-slate-400 text-sm mt-1 leading-relaxed">{rec.reason}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-sm">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowInr((p) => !p)}
            className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-0.5 rounded-full transition-colors"
            aria-label="Toggle currency"
          >
            {showInr ? '🇮🇳 INR' : '🇺🇸 USD'}
          </button>
          <span className="text-emerald-400 font-semibold">
            {showInr ? rec.salary_range_inr : rec.salary_range_usd}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-slate-500">Growth:</span>
          <span className={`font-semibold ${rec.growth === 'Very High' || rec.growth === 'High' ? 'text-emerald-400' : 'text-amber-400'}`}>
            {rec.growth}
          </span>
        </div>
      </div>

      {rec.next_steps?.length > 0 && (
        <div className="mt-4">
          <p className="text-xs text-slate-500 uppercase font-semibold mb-2">Next Steps</p>
          <ul className="space-y-1">
            {rec.next_steps.slice(0, 3).map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="text-indigo-400 mt-0.5">→</span>
                {step}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4">
        <button
          onClick={() => navigate(`/jobs?keywords=${encodeURIComponent(rec.role)}`)}
          className="btn-secondary py-2 px-4 text-sm w-full text-center"
        >
          🔍 View Live Jobs
        </button>
      </div>
    </motion.div>
  );
}
