import PropTypes from 'prop-types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SUBJECTS } from '../../utils/constants';

const colors = ['#6366f1', '#22d3ee', '#22c55e', '#f59e0b', '#f43f5e', '#a78bfa', '#34d399', '#fb923c'];

const SubjectBarChart = ({ data }) => {
  const chartData = data.map((item) => ({
    name: SUBJECTS.find((s) => s.id === item.subject)?.label || item.subject,
    score: item.avgScore,
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 30 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a47" />
        <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
        <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
        <Tooltip
          contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #334155', borderRadius: '12px' }}
          labelStyle={{ color: '#e2e8f0' }}
          formatter={(value) => [`${value}%`, 'Avg Score']}
        />
        <Bar dataKey="score" radius={[6, 6, 0, 0]}>
          {chartData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

SubjectBarChart.propTypes = { data: PropTypes.array.isRequired };

export default SubjectBarChart;
