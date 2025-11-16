
import React, { useState, useMemo } from 'react';
import { PortfolioAsset, AssetTransaction } from '../types';
import AddAssetTransactionForm from './AddAssetTransactionForm';
import AssetDetailModal from './AssetDetailModal';
import { PlusIcon } from './icons/PlusIcon';
import { AssetTransactionData } from '../App';

interface PortfolioPanelProps {
  portfolio: PortfolioAsset[];
  assetTransactions: AssetTransaction[];
  onBuyAsset: (data: AssetTransactionData) => void;
  onSellAsset: (data: Omit<AssetTransactionData, 'type'>) => void;
  onUpdateAsset: (assetId: string, data: { currentValueInBRL?: number }) => void;
}

const PortfolioPanel: React.FC<PortfolioPanelProps> = ({ portfolio, assetTransactions, onBuyAsset, onSellAsset, onUpdateAsset }) => {
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<PortfolioAsset | null>(null);

    const totalPortfolioCost = useMemo(() => {
        return portfolio.reduce((acc, asset) => acc + asset.totalCostInBRL, 0);
    }, [portfolio]);
    
    const totalPortfolioCurrentValue = useMemo(() => {
        return portfolio.reduce((acc, asset) => {
            return acc + (asset.currentValueInBRL ?? asset.totalCostInBRL);
        }, 0);
    }, [portfolio]);

    const sortedPortfolio = useMemo(() => {
        return [...portfolio].sort((a, b) => b.totalCostInBRL - a.totalCostInBRL);
    }, [portfolio]);

    const handleRowClick = (asset: PortfolioAsset) => {
        setSelectedAsset(asset);
    };

    return (
        <>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Carteira de Ativos</h2>
                    <button
                        onClick={() => setIsTransactionModalOpen(true)}
                        className="flex items-center gap-1 text-sm bg-blue-500 hover:bg-blue-600 text-white py-1 px-3 rounded-md transition-colors"
                    >
                        <PlusIcon className="w-4 h-4" /> Transação
                    </button>
                </div>
                {portfolio.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">Nenhum ativo na carteira.</p>
                ) : (
                    <div className="max-h-[450px] overflow-y-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 sticky top-0 z-10">
                                <tr>
                                    <th scope="col" className="px-4 py-3">Ticker</th>
                                    <th scope="col" className="px-4 py-3">Tipo</th>
                                    <th scope="col" className="px-4 py-3 text-right">Quantidade</th>
                                    <th scope="col" className="px-4 py-3 text-right">% Carteira</th>
                                    <th scope="col" className="px-4 py-3 text-right">Custo Total (BRL)</th>
                                    <th scope="col" className="px-4 py-3 text-right">Valor Atual (BRL)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedPortfolio.map(asset => {
                                    const percentage = totalPortfolioCost > 0 ? (asset.totalCostInBRL / totalPortfolioCost) * 100 : 0;
                                    return (
                                        <tr key={asset.id} onClick={() => handleRowClick(asset)} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer">
                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                                                {asset.ticker}
                                            </td>
                                            <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{asset.type}</td>
                                            <td className="px-4 py-3 text-right">{new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 8 }).format(asset.quantity)}</td>
                                            <td className="px-4 py-3 text-right">{percentage.toFixed(2)}%</td>
                                            <td className="px-4 py-3 text-right font-semibold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(asset.totalCostInBRL)}</td>
                                            <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                                                <input
                                                    type="number"
                                                    value={asset.currentValueInBRL ?? ''}
                                                    onChange={(e) => {
                                                        const value = e.target.value ? parseFloat(e.target.value) : undefined;
                                                        onUpdateAsset(asset.id, { currentValueInBRL: value });
                                                    }}
                                                    placeholder="0.00"
                                                    step="0.01"
                                                    className="w-32 text-right bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm p-1 focus:ring-blue-500 focus:border-blue-500"
                                                    aria-label={`Valor atual para ${asset.ticker}`}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
                 <div className="pt-4 mt-2 border-t border-gray-200 dark:border-gray-600 space-y-2 text-md">
                    <div className="flex justify-between">
                        <span className="font-semibold text-gray-600 dark:text-gray-400">Custo Total da Carteira</span>
                        <span className="font-bold text-gray-800 dark:text-gray-200">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPortfolioCost)}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="font-semibold text-gray-600 dark:text-gray-400">Valor Atual Total da Carteira</span>
                        <span className="font-bold text-gray-800 dark:text-gray-200">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPortfolioCurrentValue)}</span>
                    </div>
                 </div>
            </div>
            {isTransactionModalOpen && (
                <AddAssetTransactionForm
                    isOpen={isTransactionModalOpen}
                    onClose={() => setIsTransactionModalOpen(false)}
                    onBuy={onBuyAsset}
                    onSell={onSellAsset}
                    portfolio={portfolio}
                />
            )}
            {selectedAsset && (
                <AssetDetailModal
                    isOpen={!!selectedAsset}
                    onClose={() => setSelectedAsset(null)}
                    asset={selectedAsset}
                    transactions={assetTransactions.filter(t => t.assetId === selectedAsset.id)}
                />
            )}
        </>
    );
};

export default PortfolioPanel;
