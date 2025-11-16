import React, { useState, useEffect } from 'react';
import { Currency, AssetType, PortfolioAsset } from '../types';
import { AssetTransactionData } from '../App';

interface AddAssetTransactionFormProps {
    isOpen: boolean;
    onClose: () => void;
    onBuy: (data: AssetTransactionData) => void;
    onSell: (data: Omit<AssetTransactionData, 'type'>) => void;
    portfolio: PortfolioAsset[];
}

const assetTypes: AssetType[] = ['AÇÃO', 'FIIS', 'ETFS', 'REITS', 'STOCK', 'CRYPTO', 'RENDA FIXA'];

const AddAssetTransactionForm: React.FC<AddAssetTransactionFormProps> = ({ isOpen, onClose, onBuy, onSell, portfolio }) => {
    const [transactionType, setTransactionType] = useState<'BUY' | 'SELL'>('BUY');
    const [ticker, setTicker] = useState('');
    const [type, setType] = useState<AssetType>('AÇÃO');
    const [quantity, setQuantity] = useState('');
    const [totalAmount, setTotalAmount] = useState('');
    const [totalAmountInBRL, setTotalAmountInBRL] = useState('');
    const [currency, setCurrency] = useState<Currency>('BRL');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const selectedAssetForSell = portfolio.find(a => a.ticker === ticker);

    useEffect(() => {
        if (transactionType === 'SELL' && selectedAssetForSell) {
            setType(selectedAssetForSell.type);
        }
    }, [ticker, transactionType, selectedAssetForSell]);

    useEffect(() => {
        if (currency === 'BRL') {
            setTotalAmountInBRL(totalAmount);
        }
    }, [totalAmount, currency]);
    
    const resetForm = () => {
        setTicker('');
        setType('AÇÃO');
        setQuantity('');
        setTotalAmount('');
        setTotalAmountInBRL('');
        setCurrency('BRL');
        setDate(new Date().toISOString().split('T')[0]);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const commonData = {
            ticker,
            quantity: parseFloat(quantity),
            totalAmount: parseFloat(totalAmount),
            currency,
            date,
            totalAmountInBRL: parseFloat(totalAmountInBRL),
        };

        if (transactionType === 'BUY') {
            onBuy({
                ...commonData,
                type,
            });
        } else {
            if (!selectedAssetForSell) {
                alert("Ativo selecionado para venda é inválido.");
                return;
            };
            onSell(commonData);
        }
        resetForm();
        onClose();
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-lg m-4 transform transition-all">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Registrar Transação de Ativo</h2>
                
                <div className="mb-6 flex justify-center bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
                    <button onClick={() => { setTransactionType('BUY'); resetForm(); }} className={`w-1/2 py-2 rounded-md transition font-semibold ${transactionType === 'BUY' ? 'bg-green-500 text-white' : 'text-gray-600 dark:text-gray-300'}`}>Comprar</button>
                    <button onClick={() => { setTransactionType('SELL'); resetForm(); }} className={`w-1/2 py-2 rounded-md transition font-semibold ${transactionType === 'SELL' ? 'bg-red-500 text-white' : 'text-gray-600 dark:text-gray-300'}`}>Vender</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="ticker" className="block text-sm font-medium">Ativo (Ticker)</label>
                            {transactionType === 'BUY' ? (
                                <input type="text" id="ticker" value={ticker} onChange={e => setTicker(e.target.value.toUpperCase())} className="mt-1 block w-full input" required />
                            ) : (
                                <select id="ticker" value={ticker} onChange={e => setTicker(e.target.value)} className="mt-1 block w-full input" required>
                                    <option value="">-- Selecione --</option>
                                    {portfolio.map(a => <option key={a.id} value={a.ticker}>{a.ticker}</option>)}
                                </select>
                            )}
                        </div>
                        <div>
                            <label htmlFor="type" className="block text-sm font-medium">Tipo</label>
                            <select id="type" value={type} onChange={e => setType(e.target.value as AssetType)} className="mt-1 block w-full input" disabled={transactionType === 'SELL'}>
                                {assetTypes.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    <div>
                        <label htmlFor="quantity" className="block text-sm font-medium">Quantidade</label>
                        <input type="number" id="quantity" value={quantity} onChange={e => setQuantity(e.target.value)}
                            step="any" min="0" 
                            max={transactionType === 'SELL' && selectedAssetForSell ? selectedAssetForSell.quantity : undefined}
                            className="mt-1 block w-full input" required />
                        {transactionType === 'SELL' && selectedAssetForSell && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Disponível para venda: {selectedAssetForSell.quantity}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                            <label htmlFor="totalAmount" className="block text-sm font-medium">Valor Total da Operação</label>
                            <input type="number" id="totalAmount" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} step="0.01" min="0" className="mt-1 block w-full input" required />
                        </div>
                        <div>
                            <label htmlFor="currency" className="block text-sm font-medium">Moeda</label>
                            <select id="currency" value={currency} onChange={e => setCurrency(e.target.value as Currency)} className="mt-1 block w-full input" required>
                                <option value="BRL">BRL</option>
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                            </select>
                        </div>
                    </div>
                    
                    <div>
                        <label htmlFor="totalAmountInBRL" className="block text-sm font-medium">Valor Total em BRL (Manual)</label>
                        <input 
                            type="number" 
                            id="totalAmountInBRL" 
                            value={totalAmountInBRL} 
                            onChange={e => setTotalAmountInBRL(e.target.value)} 
                            step="0.01" 
                            min="0" 
                            className="mt-1 block w-full input disabled:bg-gray-200 dark:disabled:bg-gray-600" 
                            disabled={currency === 'BRL'}
                            required 
                        />
                         {currency !== 'BRL' && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Insira o valor correspondente em Reais (BRL).</p>}
                    </div>

                    <div>
                        <label htmlFor="date" className="block text-sm font-medium">Data da Operação</label>
                        <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full input" required />
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition">Cancelar</button>
                        <button type="submit" className="py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                            Salvar Transação
                        </button>
                    </div>
                </form>
                <style>{`
                  .input {
                    background-color: #F9FAFB; border: 1px solid #D1D5DB; border-radius: 0.375rem;
                    padding: 0.5rem 0.75rem; width: 100%; transition: border-color 0.2s, box-shadow 0.2s;
                    color: #111827;
                  }
                  .dark .input { background-color: #374151; border-color: #4B5563; color: #F9FAFB; }
                  .input:focus { outline: none; border-color: #3B82F6; box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.4); }
                  .input:disabled { background-color: #E5E7EB; cursor: not-allowed; }
                  .dark .input:disabled { background-color: #4B5563; }
                `}</style>
            </div>
        </div>
    );
};

export default AddAssetTransactionForm;