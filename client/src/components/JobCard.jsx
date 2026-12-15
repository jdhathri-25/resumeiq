import { motion } from 'framer-motion';

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
};

export default function JobCard({ job, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="card hover:border-indigo-600/50 transition-all duration-200 group"
    >
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-100 text-base group-hover:text-indigo-400 transition-colors truncate">
            {job.title}
          </h3>
          <p className="text-indigo-400 text-sm font-medium mt-0.5 truncate">{job.company}</p>
        </div>
        <span className="shrink-0 text-xs text-slate-500 mt-1">{timeAgo(job.created)}</span>
      </div>

      <div className="flex flex-wrap gap-2 mt-3 text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <span>📍</span> {job.location}
        </span>
        {job.salary && job.salary !== 'Not specified' && (
          <span className="flex items-center gap-1">
            <span>💰</span> {job.salary}
          </span>
        )}
      </div>

      {job.description && (
        <p className="text-slate-400 text-xs mt-3 leading-relaxed line-clamp-2">{job.description}</p>
      )}

      <div className="mt-4">
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 btn-primary py-2 px-4 text-sm"
          aria-label={`Apply to ${job.title} at ${job.company}`}
        >
          Apply Now
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </motion.div>
  );
}
