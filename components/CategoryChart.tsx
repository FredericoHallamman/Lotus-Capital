import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Investor } from '../types';

interface InvestorData extends Investor {
  totalContribution: number;
  ownershipPercentage: number;
}

interface InvestorChartProps {
  investorData: InvestorData[];
}

const COLORS = [
  '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF',
  '#FF4560', '#775DD0', '#546E7A', '#26a69a', '#D10CE8'
];

const InvestorChart: React.FC<InvestorChartProps> = ({ investorData }) => {
  const chartData = investorData.map(i => ({ name: i.name, value: i.ownershipPercentage }));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-96 flex flex-col">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Composição do Fundo</h2>
      {chartData.length === 0 || chartData.every(d => d.value === 0) ? (
        <div className="flex items-center justify-center h-full">
            <p className="text-center text-gray-500 dark:text-gray-400">Nenhum aporte para exibir no gráfico.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                 const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                 const x  = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                 const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                 if (percent === 0) return null;
                 return (
                   <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="12px">
                     {`${(percent * 100).toFixed(0)}%`}
                   </text>
                 );
               }}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => `${value.toFixed(2)}%`}
            />
            <Legend wrapperStyle={{ bottom: 0 }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default InvestorChart;