import { useState } from 'react';
import { motion } from 'framer-motion';

const statusBadge = (status) => {
  const styles = {
    good: 'bg-emerald-900/50 text-emerald-400 border border-emerald-700',
    low: 'bg-amber-900/50 text-amber-400 border border-amber-700',
    high: 'bg-blue-900/50 text-blue-400 border border-blue-700',
  };
  return styles[status] || styles.good;
};

const statusIcon = { good: '✅', low: '⬇️', high: '⬆️' };

export default function KeywordTable({ keywords = [], missingKeywords = [] }) {
  const [sortBy, setSortBy] = useState('keyword');
  const [sortDir, setSortDir] = useState('asc');

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const sorted = [...keywords].sort((a, b) => {
    const va = a[sortBy];
    const vb = b[sortBy];
    if (typeof va === 'string') {
      return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    }
    return sortDir === 'asc' ? va - vb : vb - va;
  });

  const SortIcon = ({ col }) => (
    <span className={`ml-1 text-xs ${sortBy === col ? 'text-indigo-400' : 'text-slate-600'}`}>
      {sortBy === col ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );

  return (
    <div className="space-y-6">
      {/* Keyword density table */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Keyword Density Analysis</h3>
        {keywords.length === 0 ? (
          <p className="text-slate-400 text-sm">No keyword data available</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-800/50">
                  <th
                    className="text-left px-4 py-3 text-slate-400 font-medium cursor-pointer hover:text-slate-200"
                    onClick={() => handleSort('keyword')}
                  >
                    Keyword <SortIcon col="keyword" />
                  </th>
                  <th
                    className="text-center px-4 py-3 text-slate-400 font-medium cursor-pointer hover:text-slate-200"
                    onClick={() => handleSort('count')}
                  >
                    Found <SortIcon col="count" />
                  </th>
                  <th
                    className="text-center px-4 py-3 text-slate-400 font-medium cursor-pointer hover:text-slate-200"
                    onClick={() => handleSort('expected')}
                  >
                    Expected <SortIcon col="expected" />
                  </th>
                  <th className="text-center px-4 py-3 text-slate-400 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((kw, i) => (
                  <motion.tr
                    key={kw.keyword}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                  >
                    <td className="px-4 py-3 text-slate-200 font-medium">{kw.keyword}</td>
                    <td className="px-4 py-3 text-center text-slate-300">{kw.count}</td>
                    <td className="px-4 py-3 text-center text-slate-400">{kw.expected}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(kw.status)}`}>
                        {statusIcon[kw.status]} {kw.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Missing keywords */}
      {missingKeywords.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Missing Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {missingKeywords.map((kw) => (
              <span
                key={kw}
                className="px-3 py-1 rounded-full text-xs font-medium bg-red-900/40 text-red-300 border border-red-800"
              >
                ❌ {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
