import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { formatPhase } from '../../utils/formatters';
import { PHASE_COLORS } from '../../utils/constants';

/**
 * PhaseChart — vertical bar chart showing Phase 1–4 + N/A distribution.
 */
export default function PhaseChart({ data }) {
  if (!data?.data?.length) return null;

  const chartData = data.data.map((d) => ({
    ...d,
    label: formatPhase(d.phase),
    fill: PHASE_COLORS[d.phase] || '#888780',
  }));

  return (
    <div className="bg-[#1A1A1A] rounded-xl border border-white/5 shadow-lg p-5 animate-fade-in relative overflow-hidden">
      <h3 className="text-sm font-medium text-white mb-4">Phase Distribution</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#666' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#666' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: '#121212',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
            }}
            itemStyle={{ color: '#fff' }}
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            formatter={(value) => [value, 'Trials']}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={40}>
            {chartData.map((entry, index) => (
              <Cell key={index} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
