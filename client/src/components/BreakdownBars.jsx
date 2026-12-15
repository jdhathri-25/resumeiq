import { motion } from 'framer-motion';

const barColor = (value) => {
  if (value >= 75) return 'bg-emerald-500';
  if (value >= 50) return 'bg-amber-500';
  return 'bg-red-500';
};

const barColorText = (value) => {
  if (value >= 75) return 'text-emerald-400';
  if (value >= 50) return 'text-amber-400';
  return 'text-red-400';
};

const labels = {
  content_quality: 'Content Quality',
  formatting: 'Formatting',
  keyword_match: 'Keyword Match',
  achievements: 'Achievements',
  completeness: 'Completeness',
};

export default function BreakdownBars({ breakdown = {} }) {
  const entries = Object.entries(breakdown).filter(([k]) => labels[k]);

  if (!entries.length) {
    return <div className="text-slate-400 text-sm text-center py-8">No breakdown data available</div>;
  }

  return (
    <div className="space-y-5">
      {entries.map(([key, value], i) => (
        <motion.div
          key={key}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
          className="space-y-1.5"
        >
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-300 font-medium">{labels[key] || key}</span>
            <span className={`font-bold tabular-nums ${barColorText(value)}`}>{value}</span>
          </div>
          <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${barColor(value)}`}
              initial={{ width: 0 }}
              animate={{ width: `${value}%` }}
              transition={{ duration: 0.8, delay: i * 0.08, ease: 'easeOut' }}
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
