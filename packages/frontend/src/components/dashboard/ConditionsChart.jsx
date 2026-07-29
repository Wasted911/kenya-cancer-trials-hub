import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { truncate } from '../../utils/formatters';

/**
 * ConditionsChart — horizontal bar chart showing top 15 cancer conditions by trial count.
 */
export default function ConditionsChart({ data }) {
  if (!data?.data?.length) return null;

  const chartData = data.data.slice(0, 15).map((d) => ({
    ...d,
    label: truncate(d.condition, 35),
  }));

  return (
    <div className="glass-card p-5 animate-fade-in">
      <h3 className="text-sm font-medium text-[var(--text-primary)] mb-4">Top Cancer Conditions</h3>
      <ResponsiveContainer width="100%" height={Math.max(300, chartData.length * 32)}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
          <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={200}
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              fontSize: '12px',
            }}
            formatter={(value, name, props) => [value, props.payload.condition]}
          />
          <Bar dataKey="count" fill="#378ADD" radius={[0, 4, 4, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
