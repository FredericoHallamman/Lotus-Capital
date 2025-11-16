import React, { useState, useMemo } from 'react';
import { DividendDistribution, Currency } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface DistributionHistoryProps {
    distributions: DividendDistribution[];
    onDeleteDistribution: (id: string) => void;
}

const DistributionHistoryItem: React.FC<{ distribution: DividendDistribution; onDelete: (id: string) => void }> = ({ distribution, onDelete }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const formattedDate = new Date(distribution.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
    const netAmountByCurrency = useMemo(() => 
        distribution.distributionPerInvestor.reduce((sum, item) => {
            sum.BRL += item.amountByCurrency.BRL;
            sum.USD += item.amountByCurrency.USD;
            sum.EUR += item.amountByCurrency.EUR;
            return sum;
        }, { BRL: 0, USD: 0, EUR: 0}),
        [distribution.distributionPerInvestor]
    );

    return (
        <li className="bg-white dark:bg-gray-800 rounded-lg mb-3 shadow-sm">
            <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                onClick={() => setIsOpen(!isOpen)}
                role="button"
                aria-expanded={isOpen}
            >
                <div>
                    <div className="flex items-center gap-3">
                        <p className="font-semibold text-gray-800 dark:text-gray-200">Distribuição de {formattedDate}</p>
                        {distribution.reinvested && (
                            <span className="text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-0.5 rounded-full">
                                REINVESTIDO
                            </span>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                        {/* FIX: Cast the result of Object.entries to correctly type `amount` as a number. */}
                        {(Object.entries(netAmountByCurrency) as [Currency, number][]).map(([currency, amount]) => amount > 0 && (
                            <p key={currency} className="text-lg font-bold text-blue-500">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(amount)}
                            </p>
                        ))}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={(e) => {
                            e.stopPropagation(); 
                            onDelete(distribution.id);
                        }} 
                        className="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 p-2 rounded-full transition-colors" 
                        aria-label="Deletar distribuição"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                    <span className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </span>
                </div>
            </div>
            {isOpen && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
                    <div className="text-sm p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg space-y-2">
                        <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">Valor Bruto (BRL):</span><span className="font-medium">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(distribution.totalAmountByCurrency.BRL)}</span></div>
                        <div className="flex justify-between text-red-500"><span>Taxa de Performance ({distribution.performanceFeeRate}%):</span><span className="font-medium">- {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(distribution.performanceFeeAmount)}</span></div>
                        <div className="flex justify-between font-bold border-t border-gray-300 dark:border-gray-600 pt-2"><span>Valor Líquido (BRL):</span><span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(netAmountByCurrency.BRL)}</span></div>
                        
                        {distribution.totalAmountByCurrency.USD > 0 && <div className="flex justify-between font-bold border-t border-gray-300 dark:border-gray-600 pt-2 mt-2"><span>Valor Distribuído (USD):</span><span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(netAmountByCurrency.USD)}</span></div>}
                        {distribution.totalAmountByCurrency.EUR > 0 && <div className="flex justify-between font-bold border-t border-gray-300 dark:border-gray-600 pt-2 mt-2"><span>Valor Distribuído (EUR):</span><span>{new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(netAmountByCurrency.EUR)}</span></div>}
                    </div>
                    <div>
                        <h4 className="font-semibold mb-2 text-gray-700 dark:text-gray-300">Detalhes por Cotista:</h4>
                        <ul className="divide-y divide-gray-200 dark:divide-gray-600 max-h-48 overflow-y-auto">
                            {distribution.distributionPerInvestor.map(item => (
                                <li key={item.investorId} className="flex justify-between py-2 text-sm">
                                    <span className="text-gray-600 dark:text-gray-400">{item.investorName}</span>
                                    <div className="font-medium text-gray-800 dark:text-gray-200 text-right">
                                        {/* FIX: Cast the result of Object.entries to correctly type `amount` as a number. */}
                                        {(Object.entries(item.amountByCurrency) as [Currency, number][]).map(([currency, amount]) => amount > 0.001 && (
                                            <div key={currency}>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(amount)}</div>
                                        ))}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </li>
    );
};


const DistributionHistory: React.FC<DistributionHistoryProps> = ({ distributions, onDeleteDistribution }) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Histórico de Distribuições</h2>
            {distributions.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">Nenhuma distribuição de dividendos foi registrada.</p>
            ) : (
                <ul>
                    {distributions.map(dist => (
                        <DistributionHistoryItem key={dist.id} distribution={dist} onDelete={onDeleteDistribution} />
                    ))}
                </ul>
            )}
        </div>
    );
};

export default DistributionHistory;
