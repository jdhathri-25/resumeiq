import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { analysisApi } from '../lib/api';
import { useToast } from '../components/Toast';
import CareerCard from '../components/CareerCard';
import { CardSkeleton } from '../components/Skeleton';

export default function Careers() {
  const toast = useToast();
  const navigate = useNavigate();
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analysisDate, setAnalysisDate] = useState(null);

  useEffect(() => {
    analysisApi.list()
      .then((data) => {
        const latest = data.analyses?.[0];
        if (!latest) {
          setLoading(false);
          return;
        }
        setAnalysisDate(latest.createdAt);
        return analysisApi.get(latest.id);
      })
      .then((data) => {
        if (!data) return;
        const recs = data.result?.career_recommendations || [];
        setCareers(recs);
      })
      .catch(() => toast('Could not load career recommendations', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
        {[0, 1, 2].map((i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white mb-2">Career Recommendations</h1>
        {analysisDate && (
          <p className="text-slate-400 text-sm mb-6">
            Based on your latest analysis · {new Date(analysisDate).toLocaleDateString('en-US', { dateStyle: 'long' })}
          </p>
        )}
      </motion.div>

      {careers.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <div className="text-6xl mb-6">🎯</div>
          <h2 className="text-xl font-bold text-slate-200 mb-3">No recommendations yet</h2>
          <p className="text-slate-400 mb-8">
            Analyze your resume first to get personalized career path recommendations.
          </p>
          <button onClick={() => navigate('/upload')} className="btn-primary py-3 px-8">
            Analyze Resume →
          </button>
        </motion.div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
          {careers.map((rec, i) => (
            <CareerCard key={rec.role} rec={rec} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
