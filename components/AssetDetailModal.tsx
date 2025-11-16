import React from 'react';
import { PortfolioAsset, AssetTransaction } from '../types';

interface AssetDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    asset: PortfolioAsset;
    transactions: AssetTransaction[];
}

const AssetDetailModal: React.FC<AssetDetailModalProps> = ({ isOpen, onClose, asset, transactions }) => {
    if (!isOpen) return null;

    const averageCost = asset.quantity > 0 ? asset.totalCostInBRL / asset.quantity : 0;
    const profitAndLoss = asset.currentValueInBRL !== undefined ? asset.currentValueInBRL - asset.totalCostInBRL : undefined;
    const profitAndLossPercent = profitAndLoss !== undefined && asset.totalCostInBRL > 0 ? (profitAndLoss / asset.totalCostInBRL) * 100 : undefined;
    
    const sortedTransactions = [...transactions].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 md:p-8 w-full max-w-2xl m-4 transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">{asset.ticker}</h2>
                        <p className="text-md text-gray-500 dark:text-gray-400">{asset.type}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-center">
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Quantidade</p>
                        <p className="text-lg font-semibold">{new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 8 }).format(asset.quantity)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Custo Total</p>
                        <p className="text-lg font-semibold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(asset.totalCostInBRL)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Preço Médio</p>
                        <p className="text-lg font-semibold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(averageCost)}</p>
                    </div>
                     <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Valor Atual</p>
                        <p className="text-lg font-semibold">{asset.currentValueInBRL !== undefined ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(asset.currentValueInBRL) : 'N/A'}</p>
                    </div>
                </div>

                {profitAndLoss !== undefined && profitAndLossPercent !== undefined && (
                     <div className="mb-6 p-4 rounded-lg bg-gray-100 dark:bg-gray-700/50">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Lucro/Prejuízo</p>
                        <p className={`text-xl font-bold ${profitAndLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(profitAndLoss)} ({profitAndLossPercent.toFixed(2)}%)
                        </p>
                     </div>
                )}
                
                <div>
                    <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Histórico de Transações</h3>
                    <div className="max-h-64 overflow-y-auto">
                        {sortedTransactions.length > 0 ? (
                            <table className="w-full text-sm">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 sticky top-0">
                                    <tr>
                                        <th className="p-2 text-left">Data</th>
                                        <th className="p-2 text-left">Tipo</th>
                                        <th className="p-2 text-right">Quantidade</th>
                                        <th className="p-2 text-right">Valor Total (BRL)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedTransactions.map(t => (
                                        <tr key={t.id} className="border-b dark:border-gray-700">
                                            <td className="p-2">{new Date(t.date).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                            <td className={`p-2 font-semibold ${t.transactionType === 'BUY' ? 'text-green-500' : 'text-red-500'}`}>{t.transactionType === 'BUY' ? 'Compra' : 'Venda'}</td>
                                            <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 8 }).format(t.quantity)}</td>
                                            <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.totalAmountInBRL)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p className="text-center text-gray-500 dark:text-gray-400 py-4">Nenhuma transação registrada para este ativo.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssetDetailModal;
