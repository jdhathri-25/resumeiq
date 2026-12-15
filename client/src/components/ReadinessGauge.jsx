import { motion } from 'framer-motion';

const getLabelColor = (label) => {
  if (label === 'Job Ready') return 'text-emerald-400';
  if (label === 'Almost Ready') return 'text-amber-400';
  return 'text-red-400';
};

const getScoreColor = (score) => {
  if (score >= 75) return '#10b981';
  if (score >= 50) return '#f59e0b';
  return '#ef4444';
};

export default function ReadinessGauge({ score = 0, label = 'Needs Work', industryAvg = 65 }) {
  const size = 220;
  const strokeWidth = 18;
  const radius = (size - strokeWidth * 2) / 2;
  // Semicircle: startAngle=-180deg, endAngle=0deg
  const circumference = Math.PI * radius; // half circle
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);

  // SVG arc for semi-circle
  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size / 2 + strokeWidth }}>
        <svg width={size} height={size / 2 + strokeWidth * 2}>
          {/* Background track (semi-circle) */}
          <path
            d={`M ${strokeWidth} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${size / 2}`}
            fill="none"
            stroke="#334155"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Animated fill */}
          <motion.path
            d={`M ${strokeWidth} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${size / 2}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          />
          {/* Needle marker */}
          <motion.g
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            initial={{ rotate: -90 }}
            animate={{ rotate: (score / 100) * 180 - 90 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          >
            <line
              x1={cx}
              y1={cy}
              x2={cx}
              y2={cy - radius + 10}
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r="5" fill="white" />
          </motion.g>
        </svg>

        {/* Score label */}
        <div className="absolute bottom-2 left-0 right-0 flex flex-col items-center">
          <motion.span
            className="text-4xl font-bold text-white"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {score}
          </motion.span>
          <span className={`text-sm font-semibold mt-0.5 ${getLabelColor(label)}`}>{label}</span>
        </div>
      </div>

      {/* Industry comparison */}
      <div className="mt-4 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-slate-500" />
          <span className="text-slate-400">Industry avg: {industryAvg}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-slate-200">
            You: {score >= industryAvg ? `+${score - industryAvg}` : `${score - industryAvg}`}
          </span>
        </div>
      </div>
    </div>
  );
}
