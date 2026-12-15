import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { adminApi } from '../lib/api';
import { useToast } from '../components/Toast';
import { CardSkeleton } from '../components/Skeleton';

export default function Admin() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.stats()
      .then(setData)
      .catch((err) => toast(err.message || 'Failed to load admin stats', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-bold text-slate-200 mb-2">Access denied</h2>
        <p className="text-slate-400">Admin privileges required.</p>
      </div>
    );
  }

  const { stats, recentUsers } = data;

  const parseProviders = (p) => {
    if (Array.isArray(p)) return p;
    try { return JSON.parse(p); } catch { return [p]; }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white mb-6">Admin Panel</h1>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Users', value: stats.users, icon: '👥', color: 'text-indigo-400' },
          { label: 'Total Resumes', value: stats.resumes, icon: '📄', color: 'text-emerald-400' },
          { label: 'Total Analyses', value: stats.analyses, icon: '🔬', color: 'text-amber-400' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="card text-center"
          >
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className={`text-3xl font-extrabold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Users table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
        <h3 className="font-semibold text-slate-200 mb-4">Recent Users</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-left">
                <th className="pb-3 pr-4 text-slate-400 font-medium">Name</th>
                <th className="pb-3 pr-4 text-slate-400 font-medium">Email</th>
                <th className="pb-3 pr-4 text-slate-400 font-medium">Auth</th>
                <th className="pb-3 pr-4 text-slate-400 font-medium">Resumes</th>
                <th className="pb-3 text-slate-400 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((u, i) => (
                <motion.tr
                  key={u.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.03 }}
                  className="border-b border-slate-700/50 hover:bg-slate-700/20"
                >
                  <td className="py-3 pr-4">
                    <span className="text-slate-200 font-medium">{u.name}</span>
                    {u.isAdmin && (
                      <span className="ml-2 text-xs bg-purple-900/40 text-purple-400 px-1.5 py-0.5 rounded">Admin</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-slate-400">{u.email}</td>
                  <td className="py-3 pr-4">
                    <div className="flex gap-1 flex-wrap">
                      {parseProviders(u.authProviders).map((p) => (
                        <span key={p} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{p}</span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-slate-400">{u._count?.resumes ?? 0}</td>
                  <td className="py-3 text-slate-500 text-xs">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
