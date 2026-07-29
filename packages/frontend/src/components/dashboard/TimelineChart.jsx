import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * TimelineChart — area chart showing trials by start year with a dark theme gradient.
 */
export default function TimelineChart({ data }) {
  if (!data?.data?.length) return null;

  return (
    <div className="bg-[#1A1A1A] rounded-xl border border-white/5 shadow-lg p-5 animate-fade-in relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-white">Trials over Time</h3>
        <span className="text-xs text-white/40">Past 10 Years</span>
      </div>
      
      <div style={{ height: 280, width: '100%', position: 'relative', left: '-10px' }}>
        <ResponsiveContainer width="105%" height="100%">
          <AreaChart data={data.data} margin={{ top: 10, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="colorTrials" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FFFFFF" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#FFFFFF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="year" 
              tick={{ fill: '#666', fontSize: 10 }} 
              axisLine={{ stroke: '#333' }} 
              tickLine={false} 
              dy={10}
            />
            <Tooltip
              contentStyle={{
                background: '#121212',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
              }}
              itemStyle={{ color: '#fff' }}
              formatter={(value) => [value, 'Trials']}
              labelFormatter={(label) => `Year: ${label}`}
              cursor={{ stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            <Area 
              type="monotone" 
              dataKey="count" 
              stroke="#FFFFFF" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorTrials)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
