import PropTypes from 'prop-types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDate } from '../../utils/formatDate';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-3 border border-slate-600 rounded-xl px-3 py-2 text-sm shadow-card">
      <p className="text-slate-400">{label}</p>
      <p className="font-bold text-brand-300">{payload[0].value}%</p>
    </div>
  );
};

const ProgressLineChart = ({ data }) => {
  const chartData = data.map((item) => ({
    date: formatDate(item.date),
    score: item.percentage,
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a47" />
        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
        <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
        <Tooltip content={<CustomTooltip />} />
        <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
      </LineChart>
    </ResponsiveContainer>
  );
};

ProgressLineChart.propTypes = { data: PropTypes.array.isRequired };

export default ProgressLineChart;
