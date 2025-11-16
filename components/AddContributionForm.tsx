import React, { useState, useEffect } from 'react';
import { Currency } from '../types';

interface AddContributionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddContribution: (contribution: { originalAmount: number; currency: Currency; date: string; amountInBRL: number; }) => void;
  investorName: string;
}

const AddContributionForm: React.FC<AddContributionFormProps> = ({ isOpen, onClose, onAddContribution, investorName }) => {
  const [amount, setAmount] = useState('');
  const [amountInBRL, setAmountInBRL] = useState('');
  const [currency, setCurrency] = useState<Currency>('BRL');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (currency === 'BRL') {
        setAmountInBRL(amount);
    }
  }, [amount, currency]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !amountInBRL) return;
    
    onAddContribution({
      originalAmount: parseFloat(amount),
      currency,
      date,
      amountInBRL: parseFloat(amountInBRL),
    });
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md m-4 transform transition-all">
        <h2 className="text-2xl font-bold mb-1 text-gray-800 dark:text-white">Adicionar Aporte</h2>
        <p className="text-md mb-6 text-gray-500 dark:text-gray-400">para {investorName}</p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4 grid grid-cols-3 gap-2">
             <div className="col-span-2">
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Valor</label>
                <input type="number" id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} step="0.01" min="0" className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 dark:text-gray-200" required />
             </div>
             <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Moeda</label>
                <select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 dark:text-gray-200" required>
                    <option value="BRL">BRL</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                </select>
             </div>
          </div>
          <div className="mb-4">
            <label htmlFor="amountInBRL" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Valor em BRL (Manual)</label>
            <input 
                type="number" 
                id="amountInBRL" 
                value={amountInBRL} 
                onChange={(e) => setAmountInBRL(e.target.value)} 
                step="0.01" 
                min="0" 
                className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 dark:text-gray-200 disabled:bg-gray-200 dark:disabled:bg-gray-600" 
                disabled={currency === 'BRL'} 
                required 
            />
            {currency !== 'BRL' && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Insira o valor correspondente em Reais (BRL).</p>}
          </div>
          <div className="mb-6">
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data do Aporte</label>
            <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 dark:text-gray-200" required />
          </div>
          
          <div className="flex justify-end gap-4">
            <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition">Cancelar</button>
            <button type="submit" className="py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              Adicionar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddContributionForm;