import React, { useState, useMemo, useEffect } from 'react';
import { DividendReceipt, Currency } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface DividendReceiptsPanelProps {
  receipts: DividendReceipt[];
  onAddReceipt: (receipt: Omit<DividendReceipt, 'id'>) => void;
  onDeleteReceipt: (id: string) => void;
}

const DividendReceiptsPanel: React.FC<DividendReceiptsPanelProps> = ({ receipts, onAddReceipt, onDeleteReceipt }) => {
  const [asset, setAsset] = useState('');
  const [value, setValue] = useState('');
  const [valueInBRL, setValueInBRL] = useState('');
  const [currency, setCurrency] = useState<Currency>('BRL');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);

  useEffect(() => {
    if (currency === 'BRL') {
        setValueInBRL(value);
    }
  }, [value, currency]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asset || !value || !date || !valueInBRL) return;
    onAddReceipt({
      asset,
      value: parseFloat(value),
      currency,
      date,
      valueInBRL: parseFloat(valueInBRL),
    });
    setAsset('');
    setValue('');
    setCurrency('BRL');
    setValueInBRL('');
  };

  const groupedReceipts = useMemo(() => {
    const groups: { [year: string]: { [month: string]: { receipts: DividendReceipt[], total: number } } } = {};
    
    const sortedReceipts = [...receipts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    for (const receipt of sortedReceipts) {
        // FIX: Manually parse the date string to avoid timezone and parsing issues with the Date constructor.
        // The date format is consistently 'YYYY-MM-DD' from the input.
        const [year, monthStr] = receipt.date.split('-');
        const month = (parseInt(monthStr, 10) - 1).toString(); // getUTCMonth is 0-indexed, so we replicate that.

        if (!groups[year]) {
            groups[year] = {};
        }
        if (!groups[year][month]) {
            groups[year][month] = { receipts: [], total: 0 };
        }

        groups[year][month].receipts.push(receipt);
        groups[year][month].total += receipt.valueInBRL;
    }

    return groups;
  }, [receipts]);

  const handleToggleExpand = (key: string) => {
    setExpandedMonth(current => (current === key ? null : key));
  };


  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Dividendos Recebidos (Caixa do Fundo)</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="asset" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Ativo</label>
            <input type="text" id="asset" value={asset} onChange={e => setAsset(e.target.value)} placeholder="Ex: PETR4, Apple" className="mt-1 block w-full input" required />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
                <label htmlFor="value" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Valor</label>
                <input type="number" id="value" value={value} onChange={e => setValue(e.target.value)} className="mt-1 block w-full input" step="0.01" min="0" required />
            </div>
            <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Moeda</label>
                <select id="currency" value={currency} onChange={e => setCurrency(e.target.value as Currency)} className="mt-1 block w-full input" required>
                    <option value="BRL">BRL</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                </select>
            </div>
          </div>
           <div className="space-y-4">
                <div>
                    <label htmlFor="valueInBRL" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Valor em BRL (Manual)</label>
                    <input 
                        type="number" 
                        id="valueInBRL" 
                        value={valueInBRL} 
                        onChange={e => setValueInBRL(e.target.value)} 
                        className="mt-1 block w-full input" 
                        step="0.01" min="0" 
                        required 
                        disabled={currency === 'BRL'} 
                    />
                    {currency !== 'BRL' && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Insira o valor correspondente em Reais (BRL).</p>}
                </div>
                <div>
                    <label htmlFor="receipt-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data de Recebimento</label>
                    <input type="date" id="receipt-date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full input" required />
                </div>
           </div>
          <button type="submit" className="w-full flex items-center justify-center gap-2 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-700 transition">
            Adicionar Recebimento
            <PlusIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
      
      <div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Histórico de Recebimentos</h3>
        {Object.keys(groupedReceipts).length === 0 ? (
           <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">Nenhum dividendo recebido ainda.</p>
        ) : (
            <div className="mt-4 space-y-4 max-h-96 overflow-y-auto pr-2">
                {Object.keys(groupedReceipts).sort((a,b) => parseInt(b) - parseInt(a)).map(year => (
                    <div key={year}>
                        <h4 className="text-md font-semibold text-gray-600 dark:text-gray-400 my-2 sticky top-0 bg-gray-100 dark:bg-gray-800 py-1 px-2 rounded -mx-2 z-10">{year}</h4>
                        <ul className="space-y-2">
                            {Object.keys(groupedReceipts[year]).sort((a,b) => parseInt(b) - parseInt(a)).map(month => {
                                const monthKey = `${year}-${month}`;
                                const monthData = groupedReceipts[year][month];
                                const isExpanded = expandedMonth === monthKey;
                                const monthName = new Date(parseInt(year), parseInt(month)).toLocaleString('pt-BR', { month: 'long', timeZone: 'UTC' });

                                return (
                                    <li key={monthKey} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg overflow-hidden">
                                        <div onClick={() => handleToggleExpand(monthKey)} className="flex justify-between items-center p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                                            <div>
                                                <p className="font-semibold capitalize text-gray-800 dark:text-gray-200">{monthName}</p>
                                                <p className="text-lg font-bold text-green-500">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(monthData.total)}</p>
                                            </div>
                                            <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                                                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                            </span>
                                        </div>
                                        {isExpanded && (
                                            <div className="p-3 border-t border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800">
                                                <ul className="space-y-2">
                                                    {monthData.receipts.map(r => (
                                                        <li key={r.id} className="flex justify-between items-center text-sm">
                                                            <div>
                                                                <p className="font-semibold">{r.asset}</p>
                                                                <p className="text-gray-500 dark:text-gray-400">{new Date(r.date).toLocaleDateString('pt-BR', { timeZone: 'UTC'})} - {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: r.currency, minimumFractionDigits: 2 }).format(r.value)}</p>
                                                            </div>
                                                            <div className="text-right flex items-center gap-2">
                                                                <p className="font-semibold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(r.valueInBRL)}</p>
                                                                <button onClick={() => onDeleteReceipt(r.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1" aria-label="Deletar recebimento">
                                                                    <TrashIcon className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
        )}
      </div>
       <style>{`
          .input {
            background-color: #F9FAFB;
            border: 1px solid #D1D5DB;
            border-radius: 0.375rem;
            padding: 0.5rem 0.75rem;
            width: 100%;
            transition: border-color 0.2s, box-shadow 0.2s;
            color: #111827;
          }
          .dark .input {
            background-color: #374151;
            border-color: #4B5563;
            color: #F9FAFB;
          }
          .input:focus {
            outline: none;
            border-color: #3B82F6;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.4);
          }
        `}</style>
    </div>
  );
};

export default DividendReceiptsPanel;