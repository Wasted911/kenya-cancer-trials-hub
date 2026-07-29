import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { STATUS_COLOR_MAP } from '../../utils/constants';
import { formatStatus } from '../../utils/formatters';

/**
 * StatusChart — horizontal bar chart showing trial count per status, colour-coded.
 */
export default function StatusChart({ data }) {
  if (!data?.data?.length) return null;

  const chartData = data.data.map((d) => ({
    ...d,
    label: formatStatus(d.status),
    fill: STATUS_COLOR_MAP[d.status] || '#888780',
  }));

  return (
    <div className="bg-[#1A1A1A] rounded-xl border border-white/5 shadow-lg p-5 animate-fade-in relative overflow-hidden">
      <h3 className="text-sm font-medium text-white mb-4">Status Distribution</h3>
      <ResponsiveContainer width="100%" height={Math.max(200, chartData.length * 40)}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
          <XAxis type="number" tick={{ fontSize: 12, fill: '#666' }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={160}
            tick={{ fontSize: 12, fill: '#888' }}
            axisLine={false}
            tickLine={false}
          />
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
            formatter={(value) => [value, 'Trials']}
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
            {chartData.map((entry, index) => (
              <Cell key={index} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
