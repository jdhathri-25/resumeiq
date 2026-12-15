import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { jobsApi } from '../lib/api';
import { useToast } from '../components/Toast';
import JobCard from '../components/JobCard';
import { JobCardSkeleton } from '../components/Skeleton';

export default function Jobs() {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const [keywords, setKeywords] = useState(searchParams.get('keywords') || '');
  const [location, setLocation] = useState('India');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [forMeLoading, setForMeLoading] = useState(false);

  // Auto-search if keywords come from URL query param
  useEffect(() => {
    const kw = searchParams.get('keywords');
    if (kw) {
      setKeywords(kw);
      doSearch(kw, location);
    }
  }, []);

  const doSearch = async (kw, loc) => {
    setLoading(true);
    setSearched(true);
    try {
      const data = await jobsApi.search({ keywords: kw, location: loc });
      setJobs(data.jobs || []);
    } catch (err) {
      toast(err.message || 'Job search failed', 'error');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!keywords.trim()) {
      toast('Enter keywords to search', 'warning');
      return;
    }
    doSearch(keywords, location);
  };

  const handleForMe = async () => {
    setForMeLoading(true);
    setSearched(true);
    try {
      const data = await jobsApi.forMe();
      setJobs(data.jobs || []);
      if (data.keywords) setKeywords(data.keywords);
      if (!data.jobs?.length) {
        toast('No jobs found for your skills. Try searching manually.', 'info');
      }
    } catch (err) {
      toast(err.message || 'Could not fetch personalised jobs', 'error');
    } finally {
      setForMeLoading(false);
    }
  };

  const isLoading = loading || forMeLoading;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white mb-1">Live Job Search</h1>
        <p className="text-slate-400 text-sm mb-6">Real listings powered by Adzuna API</p>
      </motion.div>

      {/* Search bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mb-6"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            className="input flex-1"
            placeholder="Job title or keywords (e.g. React Developer)"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            aria-label="Job keywords"
          />
          <input
            type="text"
            className="input sm:w-40"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Job location"
          />
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="btn-primary py-2.5 px-6 whitespace-nowrap"
          >
            {loading ? '⏳ Searching…' : '🔍 Find Jobs'}
          </button>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-700">
          <button
            onClick={handleForMe}
            disabled={isLoading}
            className="btn-secondary py-2 px-5 text-sm"
          >
            {forMeLoading ? '⏳ Loading…' : '✨ Jobs For Me — based on my skills'}
          </button>
        </div>
      </motion.div>

      {/* Results */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[0, 1, 2, 3, 4, 5].map((i) => <JobCardSkeleton key={i} />)}
        </div>
      ) : searched && jobs.length === 0 ? (
        <EmptyJobs onRetry={() => setSearched(false)} />
      ) : jobs.length > 0 ? (
        <>
          <p className="text-sm text-slate-500 mb-4">{jobs.length} listings found</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {jobs.map((job, i) => (
              <JobCard key={job.id || i} job={job} index={i} />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">💼</div>
          <p className="text-slate-400">
            Search by keyword or tap <span className="text-indigo-400 font-medium">Jobs For Me</span> for personalised results.
          </p>
        </div>
      )}
    </div>
  );
}

function EmptyJobs({ onRetry }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
      <div className="text-6xl mb-4">🔍</div>
      <h3 className="text-lg font-semibold text-slate-200 mb-2">No jobs found</h3>
      <p className="text-slate-400 mb-6 max-w-md mx-auto">
        Try different keywords or check that your Adzuna API keys are configured.
        The free tier covers India and several other countries.
      </p>
      <button onClick={onRetry} className="btn-secondary">Try Again</button>
    </motion.div>
  );
}
