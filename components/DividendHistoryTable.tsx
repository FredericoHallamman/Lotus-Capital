import React, { useMemo } from 'react';
import { DividendReceipt } from '../types';

interface DividendHistoryTableProps {
  receipts: DividendReceipt[];
}

const MONTHS = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

const DividendHistoryTable: React.FC<DividendHistoryTableProps> = ({ receipts }) => {
  const yearlyData = useMemo(() => {
    if (!receipts) return {};

    const dataByYear: { [year: number]: { monthly: number[], total: number, average: number } } = {};

    receipts.forEach(receipt => {
      const date = new Date(receipt.date);
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth(); // 0-11

      if (!dataByYear[year]) {
        dataByYear[year] = {
          monthly: Array(12).fill(0),
          total: 0,
          average: 0
        };
      }
      dataByYear[year].monthly[month] += receipt.valueInBRL;
    });

    for (const year in dataByYear) {
      const total = dataByYear[year].monthly.reduce((sum, val) => sum + val, 0);
      dataByYear[year].total = total;
      dataByYear[year].average = total / 12;
    }

    return dataByYear;
  }, [receipts]);

  const sortedYears = Object.keys(yearlyData).sort((a, b) => parseInt(a) - parseInt(b));

  if (sortedYears.length === 0) {
    return null; 
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg overflow-x-auto">
      <h2 className="text-xl font-bold mb-4 text-center text-gray-800 dark:text-gray-200 uppercase tracking-wider">Histórico Mensal</h2>
      <table className="w-full text-sm text-center">
        <thead className="text-xs text-gray-500 uppercase dark:text-gray-400">
          <tr>
            <th className="p-2 font-semibold">ANO</th>
            {MONTHS.map(month => <th key={month} className="p-2 font-semibold">{month}</th>)}
            <th className="p-2 font-semibold">TOTAL</th>
            <th className="p-2 font-semibold">MÉDIA</th>
          </tr>
        </thead>
        <tbody className="text-gray-700 dark:text-gray-300">
          {sortedYears.map(year => (
            <tr key={year} className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <td className="p-2 font-bold">{year}</td>
              {yearlyData[parseInt(year)].monthly.map((amount, index) => (
                <td key={index} className="p-2 tabular-nums">{amount.toFixed(2)}</td>
              ))}
              <td className="p-2 font-semibold tabular-nums">{`R$ ${yearlyData[parseInt(year)].total.toFixed(2)}`}</td>
              <td className="p-2 font-semibold tabular-nums">{`R$ ${yearlyData[parseInt(year)].average.toFixed(2)}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
       <style>{`
        .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </div>
  );
};

export default DividendHistoryTable;
