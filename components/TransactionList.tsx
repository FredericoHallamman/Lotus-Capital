import React, { useState } from 'react';
import { Investor, Contribution, MonthlyStatus, Cash } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { PencilIcon } from './icons/PencilIcon';
import { PlusIcon } from './icons/PlusIcon';

interface InvestorDistribution {
  date: string;
  reinvested?: boolean;
  amountByCurrency: Cash;
}

interface InvestorData extends Investor {
  totalContribution: number;
  ownershipPercentage: number;
  monthlyStatus: MonthlyStatus;
  distributions: InvestorDistribution[];
}

interface InvestorListProps {
  investorData: InvestorData[];
  contributions: Contribution[];
  onAddContribution: (investorId: string) => void;
  onEditInvestor: (investor: Investor) => void;
  onDeleteInvestor: (investorId: string) => void;
}

interface InvestorItemProps {
    data: InvestorData;
    onAddContribution: (investorId: string) => void;
    onEditInvestor: (investor: Investor) => void;
    onDeleteInvestor: (investorId: string) => void;
    isExpanded: boolean;
    onToggleExpand: () => void;
}

const InvestorItem: React.FC<InvestorItemProps> = ({ data, onAddContribution, onEditInvestor, onDeleteInvestor, isExpanded, onToggleExpand }) => {
  const formattedAmount = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.totalContribution);
  
  return (
    <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow"
        role="button"
        aria-expanded={isExpanded}
        onClick={onToggleExpand}
    >
      <div className="flex items-center justify-between p-4 cursor-pointer">
        <div className="flex-1">
            <div className="flex items-center gap-3">
                <p className="font-semibold text-lg text-gray-800 dark:text-gray-200">{data.name}</p>
                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                    data.monthlyStatus === 'Em dia' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                }`}>
                    {data.monthlyStatus}
                </span>
            </div>
            <div className="flex items-center gap-4 mt-1">
                <span className="text-md text-green-500 font-bold">{formattedAmount}</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">({data.ownershipPercentage.toFixed(2)}%)</span>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <button onClick={(e) => { e.stopPropagation(); onAddContribution(data.id); }} className="flex items-center gap-1 text-sm bg-green-500 hover:bg-green-600 text-white py-1 px-3 rounded-md transition-colors" aria-label="Adicionar aporte">
            <PlusIcon className="w-4 h-4" /> Aportar
            </button>
            <button onClick={(e) => { e.stopPropagation(); onEditInvestor({id: data.id, name: data.name}); }} className="text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400 p-2 rounded-full transition-colors" aria-label="Editar cotista">
            <PencilIcon className="w-5 h-5" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDeleteInvestor(data.id); }} className="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 p-2 rounded-full transition-colors" aria-label="Deletar cotista">
            <TrashIcon className="w-5 h-5" />
            </button>
            <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </span>
        </div>
      </div>
    </div>
  );
};


const InvestorList: React.FC<InvestorListProps> = ({ investorData, contributions, onAddContribution, onEditInvestor, onDeleteInvestor }) => {
  const [expandedInvestorId, setExpandedInvestorId] = useState<string | null>(null);

  const handleToggleExpand = (investorId: string) => {
    setExpandedInvestorId(currentId => (currentId === investorId ? null : investorId));
  };
  
  const sortedInvestors = [...investorData].sort((a, b) => b.totalContribution - a.totalContribution);

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Cotistas do Fundo</h2>
      {investorData.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-400 py-8">Nenhum cotista cadastrado ainda.</p>
      ) : (
        <ul>
          {sortedInvestors.map((investor) => {
            const investorContributions = contributions
                .filter(c => c.investorId === investor.id)
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            
            const isExpanded = expandedInvestorId === investor.id;

            return (
                <li key={investor.id} className="mb-3">
                    <InvestorItem 
                        data={investor} 
                        isExpanded={isExpanded}
                        onToggleExpand={() => handleToggleExpand(investor.id)}
                        onAddContribution={onAddContribution}
                        onEditInvestor={onEditInvestor}
                        onDeleteInvestor={onDeleteInvestor}
                    />
                    {isExpanded && (
                        <div className="p-4 border-x border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-lg">
                            <h4 className="font-semibold mb-2 text-md text-gray-700 dark:text-gray-300">Histórico de Aportes</h4>
                            {investorContributions.length > 0 ? (
                            <div className="max-h-60 overflow-y-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                    <tr className="text-left text-gray-500 dark:text-gray-400">
                                        <th className="p-2 font-medium">Data</th>
                                        <th className="p-2 font-medium">Tipo</th>
                                        <th className="p-2 font-medium text-right">Valor Original</th>
                                        <th className="p-2 font-medium text-center">Moeda</th>
                                        <th className="p-2 font-medium text-right">Valor Aportado (BRL)</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {investorContributions.map(c => (
                                        <tr key={c.id} className="border-t border-gray-200 dark:border-gray-700">
                                        <td className="p-2">{new Date(c.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                                        <td className="p-2">
                                            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                                                c.type === 'REINVESTIMENTO'
                                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                                : 'bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-300'
                                            }`}>
                                                {c.type === 'REINVESTIMENTO' ? 'Reinvest.' : 'Aporte'}
                                            </span>
                                        </td>
                                        <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(c.originalAmount)}</td>
                                        <td className="p-2 text-center">{c.currency}</td>
                                        <td className="p-2 text-right font-semibold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(c.amountInBRL)}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                            ) : (
                            <p className="text-center text-gray-500 dark:text-gray-400 py-4">Nenhum aporte registrado para este cotista.</p>
                            )}

                            <h4 className="font-semibold mb-2 mt-6 text-md text-gray-700 dark:text-gray-300">Histórico de Dividendos Recebidos</h4>
                            {investor.distributions.length > 0 ? (
                                <div className="max-h-60 overflow-y-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left text-gray-500 dark:text-gray-400">
                                                <th className="p-2 font-medium">Data</th>
                                                <th className="p-2 font-medium">Tipo</th>
                                                <th className="p-2 font-medium text-right">Valor (BRL)</th>
                                                <th className="p-2 font-medium text-right">Valor (USD)</th>
                                                <th className="p-2 font-medium text-right">Valor (EUR)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {investor.distributions.map((d, index) => (
                                                <tr key={`${d.date}-${index}`} className="border-t border-gray-200 dark:border-gray-700">
                                                    <td className="p-2">{new Date(d.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                                                    <td className="p-2">
                                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                                                            d.reinvested
                                                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                            : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                                                        }`}>
                                                            {d.reinvested ? 'Reinvest.' : 'Saque'}
                                                        </span>
                                                    </td>
                                                    <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(d.amountByCurrency.BRL)}</td>
                                                    <td className="p-2 text-right">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(d.amountByCurrency.USD)}</td>
                                                    <td className="p-2 text-right">{new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(d.amountByCurrency.EUR)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-center text-gray-500 dark:text-gray-400 py-4">Nenhum dividendo recebido por este cotista.</p>
                            )}
                        </div>
                    )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  );
};

export default InvestorList;