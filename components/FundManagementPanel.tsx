import React, { useState, useMemo, useEffect } from 'react';
import { Investor, DividendDistribution, DividendReceipt, Cash, Currency, FundFee, FeeType } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface InvestorData extends Investor {
    totalContribution: number;
    ownershipPercentage: number;
}
  
interface FundManagementPanelProps {
    fundNAV: number;
    cash: Cash;
    navAtStartOfYear: number;
    onNavAtStartOfYearChange: (value: number) => void;
    performanceFeeRate: number;
    onPerformanceFeeChange: (value: number) => void;
    investorData: InvestorData[];
    onSaveDistribution: (distribution: Omit<DividendDistribution, 'id'>, reinvest: boolean) => void;
    dividendReceipts: DividendReceipt[];
    fundFees: FundFee[];
    onAddFundFee: (fee: Omit<FundFee, 'id'>) => void;
    onDeleteFundFee: (id: string) => void;
}

// FIX: Refactored TabButton to use a `label` prop instead of `children` to resolve the TypeScript error.
const TabButton = ({ isActive, onClick, label }: { isActive: boolean; onClick: () => void; label: string }) => (
    <button
        onClick={onClick}
        className={`py-3 px-1 border-b-2 font-semibold text-sm transition-colors duration-200 focus:outline-none ${
            isActive
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
        }`}
    >
        {label}
    </button>
);


const FundManagementPanel: React.FC<FundManagementPanelProps> = ({ fundNAV, cash, navAtStartOfYear, onNavAtStartOfYearChange, performanceFeeRate, onPerformanceFeeChange, investorData, onSaveDistribution, dividendReceipts, fundFees, onAddFundFee, onDeleteFundFee }) => {
    const [dividendAmounts, setDividendAmounts] = useState<Record<Currency, string>>({ BRL: '', USD: '', EUR: ''});
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // 0-11

    const [feeName, setFeeName] = useState('');
    const [feeType, setFeeType] = useState<FeeType>('FIXED_BRL');
    const [feeValue, setFeeValue] = useState('');
    const [feeDate, setFeeDate] = useState(new Date().toISOString().split('T')[0]);
    
    const [activeTab, setActiveTab] = useState<'dividends' | 'fees'>('dividends');

    const availableYears = useMemo(() => {
        const years = new Set(dividendReceipts.map(r => new Date(r.date).getUTCFullYear()));
        years.add(new Date().getFullYear());
        return Array.from(years).sort((a: number, b: number) => b - a);
    }, [dividendReceipts]);

    const distributableAmountByCurrency = useMemo(() => {
        const totals: Cash = { BRL: 0, USD: 0, EUR: 0 };
        dividendReceipts
            .filter(r => {
                const receiptDate = new Date(r.date);
                return receiptDate.getUTCMonth() === selectedMonth && receiptDate.getUTCFullYear() === selectedYear;
            })
            .forEach(r => {
                totals[r.currency] += r.value;
            });
        return totals;
    }, [dividendReceipts, selectedMonth, selectedYear]);

    useEffect(() => {
        setDividendAmounts({ BRL: '', USD: '', EUR: '' });
    }, [selectedMonth, selectedYear]);

    const { grossAmountByCurrency, feeAmount, netAmountByCurrency, distributionPerInvestor } = useMemo(() => {
        const grossBRL = parseFloat(dividendAmounts.BRL) || 0;
        const grossUSD = parseFloat(dividendAmounts.USD) || 0;
        const grossEUR = parseFloat(dividendAmounts.EUR) || 0;

        const gross: Cash = { BRL: grossBRL, USD: grossUSD, EUR: grossEUR };
        if (grossBRL === 0 && grossUSD === 0 && grossEUR === 0) return { grossAmountByCurrency: gross, feeAmount: 0, netAmountByCurrency: { BRL: 0, USD: 0, EUR: 0 }, distributionPerInvestor: [] };

        const calculatedFeeAmount = gross.BRL * (performanceFeeRate / 100);
        const net: Cash = {
            BRL: gross.BRL - calculatedFeeAmount,
            USD: gross.USD,
            EUR: gross.EUR
        };

        const investorDistribution = investorData.map(investor => ({
            investorId: investor.id,
            investorName: investor.name,
            amountByCurrency: {
                BRL: (investor.ownershipPercentage / 100) * net.BRL,
                USD: (investor.ownershipPercentage / 100) * net.USD,
                EUR: (investor.ownershipPercentage / 100) * net.EUR,
            },
        }));

        return {
            grossAmountByCurrency: gross,
            feeAmount: calculatedFeeAmount,
            netAmountByCurrency: net,
            distributionPerInvestor: investorDistribution
        };
    }, [dividendAmounts, investorData, performanceFeeRate]);
    
    const isActionDisabled = useMemo(() => {
        const amountBRL = parseFloat(dividendAmounts.BRL) || 0;
        const amountUSD = parseFloat(dividendAmounts.USD) || 0;
        const amountEUR = parseFloat(dividendAmounts.EUR) || 0;

        // Base case: no amount entered, or trying to overdraw cash. Always disable.
        if ((amountBRL <= 0 && amountUSD <= 0 && amountEUR <= 0) || 
            amountBRL > cash.BRL ||
            amountUSD > cash.USD ||
            amountEUR > cash.EUR) {
            return true;
        }

        // New rule: if distributable dividends exist for a currency, its input must be filled.
        const hasUnfilledDividends = 
            (distributableAmountByCurrency.BRL > 0 && amountBRL <= 0) ||
            (distributableAmountByCurrency.USD > 0 && amountUSD <= 0) ||
            (distributableAmountByCurrency.EUR > 0 && amountEUR <= 0);

        return hasUnfilledDividends;
    }, [dividendAmounts, cash, distributableAmountByCurrency]);
    
    const handleAmountChange = (currency: Currency, value: string) => {
        setDividendAmounts(prev => ({...prev, [currency]: value }));
    };

    const handleNavStartYearInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        onNavAtStartOfYearChange(isNaN(value) ? 0 : value);
    }

    const handleFeeInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        onPerformanceFeeChange(isNaN(value) ? 0 : value);
    }

    const handlePrefillAllAmounts = () => {
        setDividendAmounts({
            BRL: distributableAmountByCurrency.BRL > 0 ? distributableAmountByCurrency.BRL.toFixed(2) : '',
            USD: distributableAmountByCurrency.USD > 0 ? distributableAmountByCurrency.USD.toFixed(2) : '',
            EUR: distributableAmountByCurrency.EUR > 0 ? distributableAmountByCurrency.EUR.toFixed(2) : '',
        });
    };
    
    const createDistribution = (reinvest: boolean) => {
        if (investorData.length === 0 || isActionDisabled) return;
        
        const distributionDate = new Date(Date.UTC(selectedYear, selectedMonth + 1, 0)).toISOString().split('T')[0];

        onSaveDistribution({
            date: distributionDate,
            totalAmountByCurrency: grossAmountByCurrency,
            performanceFeeRate: performanceFeeRate,
            performanceFeeAmount: feeAmount,
            distributionPerInvestor: distributionPerInvestor
        }, reinvest);
        
        setDividendAmounts({ BRL: '', USD: '', EUR: '' });
    };

    const calculatedFeeAmount = useMemo(() => {
        const value = parseFloat(feeValue) || 0;
        if (value <= 0) return 0;

        if (feeType === 'FIXED_BRL') {
            return value;
        }
        return fundNAV * (value / 100);
    }, [feeValue, feeType, fundNAV]);

    const isFeeSubmitDisabled = calculatedFeeAmount <= 0 || calculatedFeeAmount > cash.BRL;

    const handleAddFee = (e: React.FormEvent) => {
        e.preventDefault();
        if (isFeeSubmitDisabled) return;

        onAddFundFee({
            name: feeName,
            type: feeType,
            value: parseFloat(feeValue),
            amountInBRL: calculatedFeeAmount,
            date: feeDate,
        });

        setFeeName('');
        setFeeType('FIXED_BRL');
        setFeeValue('');
        setFeeDate(new Date().toISOString().split('T')[0]);
    };

    const hasAnyDistributableAmount = distributableAmountByCurrency.BRL > 0 || distributableAmountByCurrency.USD > 0 || distributableAmountByCurrency.EUR > 0;

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col gap-6">
            <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Gerenciar Fundo</h2>
                <div className="mt-4 space-y-4">
                    <div>
                        <label htmlFor="fund-nav" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Patrimônio Atual (NAV)</label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <span className="text-gray-500 sm:text-sm">R$</span>
                            </div>
                            <input
                                type="number" id="fund-nav"
                                className="block w-full rounded-md border-gray-300 bg-gray-200 dark:border-gray-600 dark:bg-gray-600 pl-7 pr-2 py-2 text-gray-800 dark:text-gray-200 cursor-not-allowed"
                                placeholder="0.00" 
                                value={fundNAV > 0 ? fundNAV.toFixed(2) : ''} 
                                readOnly 
                            />
                        </div>
                    </div>
                     <div>
                        <label htmlFor="fund-nav-start" className="block text-sm font-medium text-gray-700 dark:text-gray-300">NAV no Início do Ano</label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <span className="text-gray-500 sm:text-sm">R$</span>
                            </div>
                            <input
                                type="number" id="fund-nav-start"
                                className="block w-full rounded-md border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-700 pl-7 pr-2 py-2 focus:border-indigo-500 focus:ring-indigo-500 text-gray-800 dark:text-gray-200"
                                placeholder="0.00" value={navAtStartOfYear === 0 ? '' : navAtStartOfYear} onChange={handleNavStartYearInputChange} step="100" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="flex space-x-6" aria-label="Tabs">
                    {/* FIX: Use the new `label` prop for TabButton. */}
                    <TabButton isActive={activeTab === 'dividends'} onClick={() => setActiveTab('dividends')} label="Distribuir Dividendos" />
                    {/* FIX: Use the new `label` prop for TabButton. */}
                    <TabButton isActive={activeTab === 'fees'} onClick={() => setActiveTab('fees')} label="Taxas e Custos" />
                </nav>
            </div>

            {/* Tab Content */}
            <div className="pt-2">
                {activeTab === 'dividends' && (
                    <div className="space-y-4 animate-fade-in">
                        <div>
                            <label htmlFor="perf-fee" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Taxa de Performance (sobre BRL)</label>
                            <div className="relative mt-1 rounded-md shadow-sm">
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                    <span className="text-gray-500 sm:text-sm">%</span>
                                </div>
                                <input
                                    type="number" id="perf-fee"
                                    className="block w-full rounded-md border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-700 pr-7 pl-2 py-2 focus:border-indigo-500 focus:ring-indigo-500 text-gray-800 dark:text-gray-200"
                                    placeholder="0" value={performanceFeeRate === 0 ? '' : performanceFeeRate} onChange={handleFeeInputChange} step="1" min="0" max="100"/>
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="dist-year" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Ano</label>
                                <select id="dist-year" value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))} className="mt-1 block w-full input">
                                    {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="dist-month" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Mês</label>
                                <select id="dist-month" value={selectedMonth} onChange={e => setSelectedMonth(parseInt(e.target.value))} className="mt-1 block w-full input">
                                    {Array.from({ length: 12 }, (_, i) => (
                                        <option key={i} value={i}>
                                            {new Date(0, i).toLocaleString('pt-BR', { month: 'long', timeZone: 'UTC' })}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="mt-4 space-y-3">
                            {(['BRL', 'USD', 'EUR'] as Currency[]).map(currency => (
                                <div key={currency}>
                                    <label htmlFor={`dividend-amount-${currency}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">Valor a Distribuir ({currency})</label>
                                    <div className="relative mt-1 rounded-md shadow-sm">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                            <span className="text-gray-500 sm:text-sm">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(0).replace(/\d/g, '').trim()}</span>
                                        </div>
                                        <input
                                            type="number" id={`dividend-amount-${currency}`}
                                            className="block w-full rounded-md border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-700 pl-8 pr-2 py-2 focus:border-indigo-500 focus:ring-indigo-500 text-gray-800 dark:text-gray-200"
                                            placeholder="0.00" value={dividendAmounts[currency]} onChange={(e) => handleAmountChange(currency, e.target.value)} />
                                    </div>
                                    {(parseFloat(dividendAmounts[currency]) || 0) > cash[currency] && (
                                        <p className="mt-1 text-xs text-red-500">Valor a distribuir é maior que o caixa disponível ({new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(cash[currency])}).</p>
                                    )}
                                </div>
                            ))}
                            {hasAnyDistributableAmount && (
                                <button
                                    onClick={handlePrefillAllAmounts}
                                    className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 w-full text-left pt-1"
                                >
                                    Preencher com todos os dividendos do mês
                                </button>
                            )}
                            <div className="flex gap-2 !mt-4">
                                <button
                                    onClick={() => createDistribution(false)} disabled={isActionDisabled}
                                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed">
                                    Distribuir (Saque)
                                </button>
                                <button
                                    onClick={() => createDistribution(true)} disabled={isActionDisabled}
                                    className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed">
                                    Reinvestir (BRL)
                                </button>
                            </div>
                        </div>
                        {distributionPerInvestor.length > 0 && (
                            <div className="mt-4 space-y-3">
                                <div className="text-sm p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-2">
                                    <div className="flex justify-between font-bold text-gray-800 dark:text-gray-200"><span>BRL</span><span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(grossAmountByCurrency.BRL)}</span></div>
                                    <div className="flex justify-between text-red-500 pl-2"><span>Taxa de Performance ({performanceFeeRate}%):</span><span>- {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(feeAmount)}</span></div>
                                    <div className="flex justify-between font-bold border-t border-gray-200 dark:border-gray-600 pt-1 mt-1"><span className="text-gray-800 dark:text-gray-200">Líquido a Distribuir (BRL):</span><span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(netAmountByCurrency.BRL)}</span></div>
                                    
                                    {grossAmountByCurrency.USD > 0 && <div className="flex justify-between font-bold pt-2 border-t border-gray-200 dark:border-gray-600 mt-2 text-gray-800 dark:text-gray-200"><span>USD</span><span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(netAmountByCurrency.USD)}</span></div>}
                                    {grossAmountByCurrency.EUR > 0 && <div className="flex justify-between font-bold pt-2 border-t border-gray-200 dark:border-gray-600 mt-2 text-gray-800 dark:text-gray-200"><span>EUR</span><span>{new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(netAmountByCurrency.EUR)}</span></div>}
                                </div>

                                <h3 className="text-md font-semibold text-gray-700 dark:text-gray-300 pt-2">Distribuição por Cotista:</h3>
                                <div className="max-h-40 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700">
                                    <table className="w-full text-sm">
                                        <thead className="text-xs text-gray-500 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-400 sticky top-0">
                                            <tr>
                                                <th scope="col" className="px-3 py-2 text-left font-semibold">Cotista</th>
                                                <th scope="col" className="px-3 py-2 text-right font-semibold">Valor (BRL)</th>
                                                <th scope="col" className="px-3 py-2 text-right font-semibold">Valor (USD)</th>
                                                <th scope="col" className="px-3 py-2 text-right font-semibold">Valor (EUR)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                            {distributionPerInvestor.map(dist => (
                                                <tr key={dist.investorId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                    <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">{dist.investorName}</td>
                                                    <td className="px-3 py-2 text-right text-gray-600 dark:text-gray-300">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(dist.amountByCurrency.BRL)}</td>
                                                    <td className="px-3 py-2 text-right text-gray-600 dark:text-gray-300">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(dist.amountByCurrency.USD)}</td>
                                                    <td className="px-3 py-2 text-right text-gray-600 dark:text-gray-300">{new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(dist.amountByCurrency.EUR)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
                {activeTab === 'fees' && (
                    <div className="space-y-6 animate-fade-in">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Adicionar Nova Taxa</h3>
                            <form onSubmit={handleAddFee} className="mt-4 space-y-4">
                                <div>
                                    <label htmlFor="fee-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nome da Taxa</label>
                                    <input type="text" id="fee-name" value={feeName} onChange={e => setFeeName(e.target.value)} placeholder="Ex: Taxa de Administração" className="mt-1 block w-full input" required />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="fee-type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
                                        <select id="fee-type" value={feeType} onChange={e => setFeeType(e.target.value as FeeType)} className="mt-1 block w-full input">
                                            <option value="FIXED_BRL">Valor Fixo (BRL)</option>
                                            <option value="PERCENTAGE_NAV">Percentual do NAV</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="fee-value" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{feeType === 'FIXED_BRL' ? 'Valor (R$)' : 'Valor (%)'}</label>
                                        <input type="number" id="fee-value" value={feeValue} onChange={e => setFeeValue(e.target.value)} className="mt-1 block w-full input" step="0.01" min="0" required />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="fee-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data de Cobrança</label>
                                    <input type="date" id="fee-date" value={feeDate} onChange={e => setFeeDate(e.target.value)} className="mt-1 block w-full input" required />
                                </div>

                                {calculatedFeeAmount > 0 && (
                                    <div className="p-3 bg-gray-100 dark:bg-gray-700/50 rounded-lg text-sm">
                                        <div className="flex justify-between">
                                            <span>Valor a ser debitado do caixa:</span>
                                            <span className="font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedFeeAmount)}</span>
                                        </div>
                                        {calculatedFeeAmount > cash.BRL && (
                                            <p className="mt-1 text-xs text-red-500 text-right">Valor maior que o caixa disponível em BRL.</p>
                                        )}
                                    </div>
                                )}

                                <button type="submit" disabled={isFeeSubmitDisabled} className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed">
                                    Adicionar Taxa
                                </button>
                            </form>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Histórico de Taxas</h3>
                            {fundFees.length === 0 ? (
                                <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">Nenhuma taxa registrada.</p>
                            ) : (
                                <ul className="space-y-2 max-h-48 overflow-y-auto pr-2">
                                    {fundFees.map(fee => (
                                        <li key={fee.id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                                            <div>
                                                <p className="font-semibold text-gray-800 dark:text-gray-200">{fee.name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(fee.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="font-bold text-gray-900 dark:text-white">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(fee.amountInBRL)}</span>
                                                <button onClick={() => onDeleteFundFee(fee.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1" aria-label={`Deletar taxa ${fee.name}`}>
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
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
              @keyframes fade-in {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
              }
              .animate-fade-in {
                animation: fade-in 0.3s ease-out forwards;
              }
            `}</style>
        </div>
    );
}

export default FundManagementPanel;
