import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PortfolioAsset, AssetType } from '../types';

interface AssetAllocationChartProps {
  portfolio: PortfolioAsset[];
}

const COLORS: Record<AssetType, string> = {
    'AÇÃO': '#0088FE',
    'FIIS': '#00C49F',
    'ETFS': '#FFBB28',
    'REITS': '#FF8042',
    'STOCK': '#AF19FF',
    'CRYPTO': '#FF4560',
    'RENDA FIXA': '#775DD0'
};

const AssetAllocationChart: React.FC<AssetAllocationChartProps> = ({ portfolio }) => {
  const chartData = useMemo(() => {
    const allocation: { [key in AssetType]?: number } = {};

    portfolio.forEach(asset => {
        if (!allocation[asset.type]) {
            allocation[asset.type] = 0;
        }
        allocation[asset.type]! += asset.totalCostInBRL;
    });

    return Object.entries(allocation).map(([name, value]) => ({
      name: name as AssetType,
      value: value
    }));

  }, [portfolio]);

  const totalPortfolioValue = useMemo(() => chartData.reduce((sum, item) => sum + item.value, 0), [chartData]);

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg h-96 flex flex-col">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Alocação por Tipo de Ativo</h2>
      {chartData.length === 0 ? (
        <div className="flex items-center justify-center h-full">
            <p className="text-center text-gray-500 dark:text-gray-400">Nenhum ativo na carteira para exibir.</p>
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
              label={({ cx, cy, midAngle, innerRadius, outerRadius, value }) => {
                 const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                 const x  = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                 const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                 const percent = (value / totalPortfolioValue) * 100;
                 if (percent < 5) return null; // Hide small labels
                 return (
                   <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="12px">
                     {`${percent.toFixed(0)}%`}
                   </text>
                 );
               }}
            >
              {chartData.map((entry) => (
                <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name] || '#546E7A'} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => {
                  const percentage = (value / totalPortfolioValue * 100).toFixed(2);
                  const formattedValue = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
                  return `${formattedValue} (${percentage}%)`;
              }}
            />
            <Legend wrapperStyle={{ bottom: 0 }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default AssetAllocationChart;