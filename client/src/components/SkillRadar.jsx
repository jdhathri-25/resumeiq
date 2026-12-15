import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, Tooltip
} from 'recharts';

export default function SkillRadar({ current = [], required = [] }) {
  const allSkills = Array.from(new Set([...current, ...required])).slice(0, 8);

  const data = allSkills.map((skill) => ({
    skill: skill.length > 12 ? skill.slice(0, 12) + '…' : skill,
    current: current.includes(skill) ? 80 : 20,
    required: required.includes(skill) ? 80 : 20,
  }));

  if (data.length < 3) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
        Not enough skill data for radar chart
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data}>
        <PolarGrid stroke="#334155" />
        <PolarAngleAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 11 }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          name="Your Skills"
          dataKey="current"
          stroke="#6366f1"
          fill="#6366f1"
          fillOpacity={0.3}
        />
        <Radar
          name="Required Skills"
          dataKey="required"
          stroke="#10b981"
          fill="#10b981"
          fillOpacity={0.15}
        />
        <Legend
          formatter={(value) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{value}</span>}
        />
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
          labelStyle={{ color: '#f1f5f9' }}
          itemStyle={{ color: '#94a3b8' }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
