import React, { useState } from 'react';
import { Cash, Currency } from '../types';

interface SummaryProps {
  fundNAV: number;
  cash: Cash;
  totalContributedByCurrency: Cash;
  investorCount: number;
  totalDividendsThisYearByCurrency: Cash;
  annualYield: number;
}

const SummaryCard: React.FC<{ title: string; amount: number; isCurrency?: boolean; currencySymbol?: Currency; colorClass: string }> = ({ title, amount, isCurrency = true, currencySymbol = 'BRL', colorClass }) => {
  const formattedAmount = isCurrency
    ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currencySymbol, minimumFractionDigits: 2 }).format(amount)
    : amount;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 flex flex-col justify-between transform transition-transform hover:scale-105 h-full">
      <h2 className="text-lg font-semibold text-gray-500 dark:text-gray-400">{title}</h2>
      <p className={`text-3xl font-bold ${colorClass}`}>{formattedAmount}</p>
    </div>
  );
};


const TabButton: React.FC<{ currency: Currency, activeTab: Currency, setActiveTab: (c: Currency) => void }> = ({ currency, activeTab, setActiveTab }) => {
    const isActive = currency === activeTab;
    return (
        <button
            onClick={() => setActiveTab(currency)}
            className={`px-4 py-2 text-lg font-semibold rounded-t-lg transition-colors focus:outline-none ${
                isActive 
                ? 'bg-white dark:bg-gray-800 border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
        >
            {currency}
        </button>
    )
}

const Summary: React.FC<SummaryProps> = ({ fundNAV, cash, totalContributedByCurrency, investorCount, totalDividendsThisYearByCurrency, annualYield }) => {
  const [activeTab, setActiveTab] = useState<Currency>('BRL');

  const cardsForTab: Record<Currency, React.ReactNode> = {
    BRL: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <SummaryCard title="Caixa" amount={cash.BRL} currencySymbol="BRL" colorClass="text-indigo-500" />
            <SummaryCard title="Total Aportado" amount={totalContributedByCurrency.BRL} currencySymbol="BRL" colorClass="text-green-500" />
            <SummaryCard title="Dividendos no Ano" amount={totalDividendsThisYearByCurrency.BRL} currencySymbol="BRL" colorClass="text-yellow-500" />
        </div>
    ),
    USD: (
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <SummaryCard title="Caixa" amount={cash.USD} currencySymbol="USD" colorClass="text-indigo-500" />
            <SummaryCard title="Total Aportado" amount={totalContributedByCurrency.USD} currencySymbol="USD" colorClass="text-green-500" />
            <SummaryCard title="Dividendos no Ano" amount={totalDividendsThisYearByCurrency.USD} currencySymbol="USD" colorClass="text-yellow-500" />
        </div>
    ),
    EUR: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <SummaryCard title="Caixa" amount={cash.EUR} currencySymbol="EUR" colorClass="text-indigo-500" />
            <SummaryCard title="Total Aportado" amount={totalContributedByCurrency.EUR} currencySymbol="EUR" colorClass="text-green-500" />
            <SummaryCard title="Dividendos no Ano" amount={totalDividendsThisYearByCurrency.EUR} currencySymbol="EUR" colorClass="text-yellow-500" />
        </div>
    ),
  }

  return (
    <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
            <SummaryCard title="Patrimônio (NAV)" amount={fundNAV} currencySymbol="BRL" colorClass="text-blue-500" />
            <SummaryCard title="Rendimento Anual (NAV + Div.)" amount={annualYield} currencySymbol="BRL" colorClass="text-teal-500" />
            <SummaryCard title="Nº de Cotistas" amount={investorCount} isCurrency={false} colorClass="text-purple-500" />
        </div>
        
        <div className="mt-8">
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                    <TabButton currency="BRL" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <TabButton currency="USD" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <TabButton currency="EUR" activeTab={activeTab} setActiveTab={setActiveTab} />
                </nav>
            </div>
            <div className="mt-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-b-lg rounded-r-lg">
                {cardsForTab[activeTab]}
            </div>
        </div>
    </div>
  );
};

export default Summary;