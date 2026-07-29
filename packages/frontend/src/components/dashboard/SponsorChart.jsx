import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { truncate } from '../../utils/formatters';

/**
 * SponsorChart — horizontal bar chart showing top 10 lead sponsors.
 */
export default function SponsorChart({ data }) {
  if (!data?.data?.length) return null;

  const chartData = data.data.slice(0, 10).map((d) => ({
    ...d,
    label: truncate(d.sponsor, 35),
  }));

  return (
    <div className="bg-[#1A1A1A] rounded-xl border border-white/5 shadow-lg p-5 animate-fade-in relative overflow-hidden">
      <h3 className="text-sm font-medium text-white mb-4">Top Sponsors</h3>
      <ResponsiveContainer width="100%" height={Math.max(250, chartData.length * 36)}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
          <XAxis type="number" tick={{ fontSize: 12, fill: '#666' }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={200}
            tick={{ fontSize: 11, fill: '#888' }}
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
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            formatter={(value, name, props) => [value, props.payload.sponsor]}
          />
          <Bar dataKey="count" fill="#1D9E75" radius={[0, 4, 4, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
