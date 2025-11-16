import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { NavHistoryPoint } from '../types';

interface NavEvolutionChartProps {
  data: NavHistoryPoint[];
}

type Period = '1M' | '3M' | '6M' | '1A' | 'TUDO';

const PeriodButton: React.FC<{ period: Period, currentPeriod: Period, setPeriod: (p: Period) => void, children: React.ReactNode }> = ({ period, currentPeriod, setPeriod, children }) => {
    const isActive = period === currentPeriod;
    return (
        <button
            onClick={() => setPeriod(period)}
            className={`px-3 py-1 text-sm font-medium rounded-md transition ${isActive ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
        >
            {children}
        </button>
    )
};


const NavEvolutionChart: React.FC<NavEvolutionChartProps> = ({ data }) => {
    const [period, setPeriod] = useState<Period>('TUDO');

    const filteredData = useMemo(() => {
        if (!data || data.length === 0) return [];
        
        const sortedData = [...data].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        if (period === 'TUDO') return sortedData;

        const endDate = new Date();
        const startDate = new Date();
        startDate.setHours(0, 0, 0, 0);

        switch(period) {
            case '1M':
                startDate.setMonth(endDate.getMonth() - 1);
                break;
            case '3M':
                startDate.setMonth(endDate.getMonth() - 3);
                break;
            case '6M':
                startDate.setMonth(endDate.getMonth() - 6);
                break;
            case '1A':
                startDate.setFullYear(endDate.getFullYear() - 1);
                break;
        }

        return sortedData.filter(p => new Date(p.date) >= startDate);
    }, [data, period]);

    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-xl shadow-lg h-[450px] flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2 sm:mb-0">Evolução do Patrimônio (NAV)</h2>
                <div className="flex gap-2">
                    <PeriodButton period="1M" currentPeriod={period} setPeriod={setPeriod}>1M</PeriodButton>
                    <PeriodButton period="3M" currentPeriod={period} setPeriod={setPeriod}>3M</PeriodButton>
                    <PeriodButton period="6M" currentPeriod={period} setPeriod={setPeriod}>6M</PeriodButton>
                    <PeriodButton period="1A" currentPeriod={period} setPeriod={setPeriod}>1A</PeriodButton>
                    <PeriodButton period="TUDO" currentPeriod={period} setPeriod={setPeriod}>Tudo</PeriodButton>
                </div>
            </div>

            {filteredData.length < 2 ? (
                <div className="flex-grow flex items-center justify-center">
                    <p className="text-center text-gray-500 dark:text-gray-400">
                        {data.length < 2 ? "Dados insuficientes para exibir o gráfico. O histórico é registrado diariamente." : "Nenhum dado para o período selecionado."}
                    </p>
                </div>
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} stroke="#9ca3af" />
                        <XAxis 
                            dataKey="date" 
                            tickFormatter={formatDate}
                            angle={-20}
                            textAnchor="end"
                            height={50}
                            tick={{ fontSize: 12, fill: 'currentColor' }}
                            stroke="#6b7280"
                            minTickGap={30}
                        />
                        <YAxis 
                            tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`}
                            tick={{ fontSize: 12, fill: 'currentColor' }}
                            stroke="#6b7280"
                            width={60}
                        />
                        <Tooltip
                            labelFormatter={formatDate}
                            formatter={(value: number) => [formatCurrency(value), "NAV"]}
                            contentStyle={{ 
                                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                                border: '1px solid #4b5563',
                                color: '#f3f4f6',
                                borderRadius: '0.5rem'
                            }}
                            cursor={{ stroke: '#3B82F6', strokeWidth: 1, strokeDasharray: '3 3' }}
                        />
                        <Legend verticalAlign="top" height={36}/>
                        <Line type="monotone" dataKey="value" name="Patrimônio" stroke="#3B82F6" strokeWidth={2} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    );
};

export default NavEvolutionChart;
