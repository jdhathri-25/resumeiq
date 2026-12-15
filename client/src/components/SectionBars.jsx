import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer
} from 'recharts';

const barColor = (value) => {
  if (value >= 75) return '#10b981';
  if (value >= 50) return '#f59e0b';
  return '#ef4444';
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    const val = payload[0].value;
    return (
      <div className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm">
        <p className="font-semibold text-slate-200">{label}</p>
        <p style={{ color: barColor(val) }} className="font-bold">{val}/100</p>
      </div>
    );
  }
  return null;
};

export default function SectionBars({ sectionScores = {} }) {
  const data = Object.entries(sectionScores).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    score: value,
  }));

  if (!data.length) return <div className="text-slate-400 text-sm text-center py-8">No section data</div>;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={60}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={barColor(entry.score)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
