import React, { useState, useMemo } from 'react';
import { Investor, Contribution, DividendDistribution, Currency, AssetTransaction, NavHistoryPoint } from '../types';
import { exportToCsv } from '../services/csvExporter';
import { exportToPdf } from '../services/pdfExporter';

interface ReportsPanelProps {
  investors: Investor[];
  contributions: Contribution[];
  distributions: DividendDistribution[];
  fundNAV: number;
  totalContributed: number;
  assetTransactions: AssetTransaction[];
  navHistory: NavHistoryPoint[];
}

type ReportType = 'investorStatement' | 'dividendHistory' | 'navSummary' | 'quarterlyReport';

interface InvestorDistributionInfo {
    date: string;
    amountByCurrency: Record<Currency, number>;
}

const ReportButton = ({ type, current, setType, label }: { type: ReportType, current: ReportType | null, setType: (type: ReportType) => void, label: string }) => (
    <button 
        onClick={() => setType(type)} 
        className={`py-2 px-4 rounded-lg text-sm transition ${current === type ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
    >
        {label}
    </button>
);

const InvestorStatement = ({ investor, contributions, distributions, startDate, endDate }: { investor: Investor, contributions: Contribution[], distributions: InvestorDistributionInfo[], startDate: string, endDate: string }) => {
  const aportesOnly = contributions.filter(c => c.type !== 'REINVESTIMENTO');
  
  const totalContributions = aportesOnly.reduce((acc, c) => acc + c.amountInBRL, 0);
  const totalDividendsByCurrency = distributions.reduce((acc, d) => {
    acc.BRL += d.amountByCurrency.BRL || 0;
    acc.USD += d.amountByCurrency.USD || 0;
    acc.EUR += d.amountByCurrency.EUR || 0;
    return acc;
  }, { BRL: 0, USD: 0, EUR: 0 });

  const period = startDate || endDate ? `de ${startDate ? new Date(startDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'início'} a ${endDate ? new Date(endDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'hoje'}` : 'completo';
  
  return (
    <div className="space-y-6">
        <div>
            <h3 className="print-header text-lg font-bold">Extrato do Cotista: {investor.name}</h3>
            <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">Período: {period}</p>
        </div>
        
        <div>
            <h4 className="font-bold text-md mb-2">Resumo de Aportes</h4>
            {aportesOnly.length > 0 ? (
                <table className="print-table w-full text-sm">
                    <thead>
                    <tr>
                        <th className="text-left p-2">Data</th>
                        <th className="text-right p-2">Valor Original</th>
                        <th className="text-center p-2">Moeda</th>
                        <th className="text-right p-2 font-semibold">Valor Aportado (BRL)</th>
                    </tr>
                    </thead>
                    <tbody>
                        {aportesOnly.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(c => (
                            <tr key={c.id}>
                                <td className="p-2">{new Date(c.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                                <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: c.currency, minimumFractionDigits: 2 }).format(c.originalAmount)}</td>
                                <td className="p-2 text-center">{c.currency}</td>
                                <td className="p-2 text-right font-semibold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(c.amountInBRL)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="font-bold border-t-2 border-gray-300 dark:border-gray-600">
                        <td className="p-2" colSpan={3}>Total Aportado no Período</td>
                        <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalContributions)}</td>
                        </tr>
                    </tfoot>
                </table>
            ) : <p className="text-gray-500 dark:text-gray-400">Nenhum aporte encontrado para o período selecionado.</p>}
        </div>

        <div>
            <h4 className="font-bold text-md mb-2">Resumo de Dividendos Recebidos</h4>
            {distributions.length > 0 ? (
                <table className="print-table w-full text-sm">
                    <thead>
                        <tr>
                            <th className="text-left p-2">Data da Distribuição</th>
                            <th className="text-right p-2 font-semibold">Valor (BRL)</th>
                            <th className="text-right p-2 font-semibold">Valor (USD)</th>
                            <th className="text-right p-2 font-semibold">Valor (EUR)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {distributions.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((d, index) => (
                             <tr key={`${d.date}-${index}`}>
                                <td className="p-2">{new Date(d.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                                <td className="p-2 text-right font-semibold">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(d.amountByCurrency.BRL || 0)}
                                </td>
                                 <td className="p-2 text-right font-semibold">
                                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(d.amountByCurrency.USD || 0)}
                                </td>
                                 <td className="p-2 text-right font-semibold">
                                    {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(d.amountByCurrency.EUR || 0)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="font-bold border-t-2 border-gray-300 dark:border-gray-600">
                            <td className="p-2">Total Recebido no Período</td>
                            <td className="p-2 text-right">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalDividendsByCurrency.BRL)}
                            </td>
                            <td className="p-2 text-right">
                                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalDividendsByCurrency.USD)}
                            </td>
                            <td className="p-2 text-right">
                                {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(totalDividendsByCurrency.EUR)}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            ) : <p className="text-gray-500 dark:text-gray-400">Nenhum dividendo recebido no período selecionado.</p>}
        </div>
    </div>
  );
};

const DividendHistoryReport = ({ distributions, startDate, endDate }: { distributions: DividendDistribution[], startDate: string, endDate: string }) => {
  const period = startDate || endDate ? `de ${startDate ? new Date(startDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'início'} a ${endDate ? new Date(endDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'hoje'}` : 'completo';
  
  const monthlySummary = useMemo(() => {
    const summary: { [key: string]: { BRL: number; USD: number; EUR: number } } = {};

    distributions.forEach(d => {
        const date = new Date(d.date);
        const monthKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;

        if (!summary[monthKey]) {
            summary[monthKey] = { BRL: 0, USD: 0, EUR: 0 };
        }
        
        const netAmountByCurrency = d.distributionPerInvestor.reduce((sum, item) => {
            sum.BRL += item.amountByCurrency.BRL;
            sum.USD += item.amountByCurrency.USD;
            sum.EUR += item.amountByCurrency.EUR;
            return sum;
        }, { BRL: 0, USD: 0, EUR: 0 });
        
        summary[monthKey].BRL += netAmountByCurrency.BRL;
        summary[monthKey].USD += netAmountByCurrency.USD;
        summary[monthKey].EUR += netAmountByCurrency.EUR;
    });
    
    return Object.entries(summary)
        .map(([key, value]) => ({ month: key, totals: value }))
        .sort((a, b) => a.month.localeCompare(b.month));
  }, [distributions]);

  const grandTotal = useMemo(() => {
      return monthlySummary.reduce((acc, month) => {
          acc.BRL += month.totals.BRL;
          acc.USD += month.totals.USD;
          acc.EUR += month.totals.EUR;
          return acc;
      }, { BRL: 0, USD: 0, EUR: 0 });
  }, [monthlySummary]);

  const formatMonth = (monthKey: string) => {
    const [year, month] = monthKey.split('-');
    return new Date(parseInt(year), parseInt(month) - 1).toLocaleString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  };

  return (
     <div>
        <h3 className="print-header text-lg font-bold">Histórico de Distribuição de Dividendos</h3>
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">Período: {period}</p>
        {monthlySummary.length > 0 ? (
            <table className="print-table w-full">
                <thead>
                  <tr>
                    <th className="text-left p-2">Mês/Ano</th>
                    <th className="text-right p-2">Total Líquido (BRL)</th>
                    <th className="text-right p-2">Total Líquido (USD)</th>
                    <th className="text-right p-2">Total Líquido (EUR)</th>
                  </tr>
                </thead>
                <tbody>
                    {monthlySummary.map(summaryItem => (
                        <tr key={summaryItem.month}>
                            <td className="p-2 capitalize">{formatMonth(summaryItem.month)}</td>
                            <td className="p-2 text-right font-semibold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summaryItem.totals.BRL)}</td>
                            <td className="p-2 text-right font-semibold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(summaryItem.totals.USD)}</td>
                            <td className="p-2 text-right font-semibold">{new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(summaryItem.totals.EUR)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="font-bold border-t-2 border-gray-300 dark:border-gray-600">
                        <td className="p-2">Total do Período</td>
                        <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(grandTotal.BRL)}</td>
                        <td className="p-2 text-right">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(grandTotal.USD)}</td>
                        <td className="p-2 text-right">{new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(grandTotal.EUR)}</td>
                    </tr>
                </tfoot>
            </table>
        ) : <p className="text-gray-500 dark:text-gray-400">Nenhuma distribuição encontrada para o período selecionado.</p>}
    </div>
  )
};

const NavSummaryReport = ({ fundNAV, totalContributed, investorCount }: { fundNAV: number, totalContributed: number, investorCount: number }) => (
    <div>
        <h3 className="print-header text-lg font-bold">Resumo do Patrimônio</h3>
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">Gerado em: {new Date().toLocaleDateString('pt-BR')}</p>
        <table className="print-table w-full">
            <tbody>
                <tr><td className="p-2 font-semibold">Patrimônio Líquido (NAV)</td><td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(fundNAV)}</td></tr>
                <tr><td className="p-2 font-semibold">Total Aportado</td><td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalContributed)}</td></tr>
                <tr><td className="p-2 font-semibold">Número de Cotistas</td><td className="p-2 text-right">{investorCount}</td></tr>
            </tbody>
        </table>
    </div>
);

const QuarterlyReport = ({ year, quarter, startNAV, endNAV, contributions, distributions, assetTransactions, investors }: { 
    year: number, quarter: number, startNAV: number, endNAV: number, 
    contributions: Contribution[], distributions: DividendDistribution[], assetTransactions: AssetTransaction[], investors: Investor[]
}) => {
    
    const totalContributions = contributions.reduce((acc, c) => acc + c.amountInBRL, 0);
    const totalDistributions = distributions.reduce((acc, d) => {
        const netAmount = d.distributionPerInvestor.reduce((sum, item) => sum + item.amountByCurrency.BRL, 0);
        return acc + netAmount;
    }, 0);

    const handleInvestorPdfExport = (investor: Investor) => {
        const filename = `relatorio_trimestral_${investor.name.replace(/ /g, '_')}_Q${quarter}-${year}.pdf`;
        exportToPdf(`investor-report-${investor.id}`, filename);
    };

    return (
        <div className="space-y-8">
            <h3 className="print-header text-xl font-bold text-center">Relatório Trimestral do Fundo - Q{quarter} {year}</h3>
            
            {/* Fund Summary */}
            <div className="space-y-4">
                <h4 className="text-lg font-bold">Resumo do Fundo</h4>
                <table className="print-table w-full">
                    <tbody>
                        <tr><td className="p-2 font-semibold">NAV no Início do Trimestre</td><td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(startNAV)}</td></tr>
                        <tr><td className="p-2 font-semibold">NAV no Fim do Trimestre</td><td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(endNAV)}</td></tr>
                        <tr><td className="p-2 font-semibold">Total de Aportes no Trimestre</td><td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalContributions)}</td></tr>
                        <tr><td className="p-2 font-semibold">Total de Dividendos Distribuídos</td><td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalDistributions)}</td></tr>
                    </tbody>
                </table>
            </div>

            {/* Asset Transactions */}
            <div className="space-y-4">
                <h4 className="text-lg font-bold">Movimentação de Ativos no Trimestre</h4>
                {assetTransactions.length > 0 ? (
                    <table className="print-table w-full text-sm">
                        <thead>
                            <tr>
                                <th className="p-2 text-left">Data</th>
                                <th className="p-2 text-left">Tipo</th>
                                <th className="p-2 text-left">Ativo</th>
                                <th className="p-2 text-right">Quantidade</th>
                                <th className="p-2 text-right">Valor Total (BRL)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assetTransactions.map(t => (
                                <tr key={t.id}>
                                    <td className="p-2">{new Date(t.date).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                    <td className={`p-2 font-semibold ${t.transactionType === 'BUY' ? 'text-green-500' : 'text-red-500'}`}>{t.transactionType === 'BUY' ? 'Compra' : 'Venda'}</td>
                                    <td className="p-2">{t.ticker}</td>
                                    <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 8 }).format(t.quantity)}</td>
                                    <td className="p-2 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.totalAmountInBRL)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : <p className="text-gray-500 dark:text-gray-400">Nenhuma movimentação de ativos no período.</p>}
            </div>

            {/* Individual Investor Statements */}
            <div className="space-y-8 mt-8">
                 <h4 className="text-lg font-bold border-t pt-4 border-gray-300 dark:border-gray-600">Extratos Individuais dos Cotistas</h4>
                {investors.map(investor => {
                    const investorContributions = contributions.filter(c => c.investorId === investor.id);
                    const investorDistributions = distributions.map(d => {
                        const investorShare = d.distributionPerInvestor.find(p => p.investorId === investor.id);
                        return investorShare ? { date: d.date, amountByCurrency: investorShare.amountByCurrency } : null;
                    }).filter((d): d is InvestorDistributionInfo => d !== null);

                    if (investorContributions.length === 0 && investorDistributions.length === 0) return null;

                    return (
                        <div key={investor.id} id={`investor-report-${investor.id}`} className="printable-area p-4 border rounded-lg border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                            <div className="flex justify-between items-center mb-4">
                                <h5 className="font-bold text-md">{investor.name}</h5>
                                <button onClick={() => handleInvestorPdfExport(investor)} className="no-print py-1 px-3 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition">Exportar PDF</button>
                            </div>
                            <InvestorStatement 
                                investor={investor}
                                contributions={investorContributions}
                                distributions={investorDistributions}
                                startDate={new Date(Date.UTC(year, (quarter - 1) * 3, 1)).toISOString().split("T")[0]}
                                endDate={new Date(Date.UTC(year, quarter * 3, 0)).toISOString().split("T")[0]}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    )
}

const ReportsPanel: React.FC<ReportsPanelProps> = ({ investors, contributions, distributions, fundNAV, totalContributed, assetTransactions, navHistory }) => {
  const [reportType, setReportType] = useState<ReportType | null>(null);
  const [selectedInvestorId, setSelectedInvestorId] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedQuarter, setSelectedQuarter] = useState(1);
  
  const [generatedReport, setGeneratedReport] = useState<React.ReactNode | null>(null);
  const [reportData, setReportData] = useState<any[] | null>(null);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    [...contributions, ...distributions, ...assetTransactions].forEach(item => {
        years.add(new Date(item.date).getFullYear());
    });
    if (years.size === 0) years.add(new Date().getFullYear());
    return Array.from(years).sort((a,b) => b - a);
  }, [contributions, distributions, assetTransactions]);

  const getQuarterDates = (year: number, quarter: number) => {
    const startDate = new Date(Date.UTC(year, (quarter - 1) * 3, 1));
    const endDate = new Date(Date.UTC(year, quarter * 3, 0));
    return {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0]
    };
  };

  const handleGenerateReport = () => {
    let dataForCsv: any[] = [];
    switch (reportType) {
      case 'investorStatement': {
        if (!selectedInvestorId) {
          alert('Por favor, selecione um cotista.');
          return;
        }
        const filteredContributions = contributions.filter(c => 
              c.investorId === selectedInvestorId &&
              (!startDate || new Date(c.date) >= new Date(startDate)) &&
              (!endDate || new Date(c.date) <= new Date(endDate))
        );

        const investorDistributions = distributions
            .filter(d => 
                (!startDate || new Date(d.date) >= new Date(startDate)) &&
                (!endDate || new Date(d.date) <= new Date(endDate))
            )
            .map(d => {
                const investorShare = d.distributionPerInvestor.find(p => p.investorId === selectedInvestorId);
                return investorShare ? { date: d.date, amountByCurrency: investorShare.amountByCurrency } : null;
            })
            .filter((d): d is InvestorDistributionInfo => d !== null);

        const contributionsForCsv = filteredContributions
            .filter(c => c.type !== 'REINVESTIMENTO')
            .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(c => ({
            'Data': new Date(c.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
            'Tipo': 'Aporte',
            'Valor_Original': c.originalAmount,
            'Moeda': c.currency,
            'Valor_BRL': c.amountInBRL,
            'Valor_USD': null,
            'Valor_EUR': null
        }));
        const distributionsForCsv = investorDistributions.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(d => ({
            'Data': new Date(d.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
            'Tipo': 'Dividendo',
            'Valor_Original': null,
            'Moeda': null,
            'Valor_BRL': d.amountByCurrency.BRL,
            'Valor_USD': d.amountByCurrency.USD,
            'Valor_EUR': d.amountByCurrency.EUR
        }));
        dataForCsv = [...contributionsForCsv, ...distributionsForCsv].sort((a,b) => new Date(a.Data).getTime() - new Date(b.Data).getTime());

        setGeneratedReport(
          <InvestorStatement 
            investor={investors.find(i => i.id === selectedInvestorId)!} 
            contributions={filteredContributions}
            distributions={investorDistributions}
            startDate={startDate}
            endDate={endDate}
          />
        );
        break;
      }
      case 'dividendHistory': {
        const filteredDistributions = distributions.filter(d => 
            (!startDate || new Date(d.date) >= new Date(startDate)) &&
            (!endDate || new Date(d.date) <= new Date(endDate))
        );
        
        const monthlySummary: { [key: string]: { BRL: number; USD: number; EUR: number } } = {};
        filteredDistributions.forEach(d => {
            const date = new Date(d.date);
            const monthKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
            if (!monthlySummary[monthKey]) {
                monthlySummary[monthKey] = { BRL: 0, USD: 0, EUR: 0 };
            }
            const netAmount = d.distributionPerInvestor.reduce((sum, item) => {
                sum.BRL += item.amountByCurrency.BRL;
                sum.USD += item.amountByCurrency.USD;
                sum.EUR += item.amountByCurrency.EUR;
                return sum;
            }, { BRL: 0, USD: 0, EUR: 0 });
            monthlySummary[monthKey].BRL += netAmount.BRL;
            monthlySummary[monthKey].USD += netAmount.USD;
            monthlySummary[monthKey].EUR += netAmount.EUR;
        });

        dataForCsv = Object.entries(monthlySummary)
            .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
            .map(([month, totals]) => ({
                'Mes_Ano': month,
                'Liquido_BRL': totals.BRL,
                'Liquido_USD': totals.USD,
                'Liquido_EUR': totals.EUR,
            }));

        setGeneratedReport(
          <DividendHistoryReport
            distributions={filteredDistributions}
            startDate={startDate}
            endDate={endDate}
          />
        );
        break;
      }
      case 'navSummary': {
        dataForCsv = [
            { 'Item': 'Patrimonio_Liquido_NAV', 'Valor': fundNAV },
            { 'Item': 'Total_Aportado', 'Valor': totalContributed },
            { 'Item': 'Numero_de_Cotistas', 'Valor': investors.length }
        ];
        setGeneratedReport(
          <NavSummaryReport
            fundNAV={fundNAV}
            totalContributed={totalContributed}
            investorCount={investors.length}
          />
        );
        break;
      }
      case 'quarterlyReport': {
        const { startDate, endDate } = getQuarterDates(selectedYear, selectedQuarter);

        const filterByDate = (item: { date: string }) => 
            new Date(item.date) >= new Date(startDate) && new Date(item.date) <= new Date(endDate);

        const filteredContributions = contributions.filter(filterByDate);
        const filteredDistributions = distributions.filter(filterByDate);
        const filteredAssetTransactions = assetTransactions.filter(filterByDate);
        
        const sortedNavHistory = [...navHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        const startNavPoint = sortedNavHistory.filter(p => p.date < startDate).pop()?.value ?? 0;
        const endNavPoint = sortedNavHistory.filter(p => p.date <= endDate).pop()?.value ?? 0;

        setGeneratedReport(
            <QuarterlyReport 
                year={selectedYear}
                quarter={selectedQuarter}
                startNAV={startNavPoint}
                endNAV={endNavPoint}
                contributions={filteredContributions}
                distributions={filteredDistributions}
                assetTransactions={filteredAssetTransactions}
                investors={investors}
            />
        );
        dataForCsv = []; // CSV export is complex for this multi-part report, so we disable it for now.
        break;
      }
      default:
        setGeneratedReport(null);
        setReportData(null);
        return;
    }
    setReportData(dataForCsv);
  };
  
  const handleExportCsv = () => {
    if (!reportData || !reportType || reportData.length === 0) {
        alert("Não há dados para exportar ou este tipo de relatório não suporta CSV.");
        return;
    };
    const date = new Date().toISOString().split('T')[0];
    let filename = `relatorio_${reportType}_${date}.csv`;
    if (reportType === 'investorStatement' && selectedInvestorId) {
        const investorName = investors.find(i => i.id === selectedInvestorId)?.name.replace(' ', '_') || 'desconhecido';
        filename = `extrato_${investorName}_${date}.csv`;
    }
    exportToCsv(filename, reportData);
  }

  const handleExportPdf = () => {
    if (!reportType) return;
    if (reportType === 'quarterlyReport') {
        alert("Para o relatório trimestral, use o botão 'Exportar PDF' em cada extrato individual.");
        return;
    }
    const date = new Date().toISOString().split('T')[0];
    let filename = `relatorio_${reportType}_${date}.pdf`;
    if (reportType === 'investorStatement' && selectedInvestorId) {
        const investorName = investors.find(i => i.id === selectedInvestorId)?.name.replace(/ /g, '_') || 'desconhecido';
        filename = `extrato_${investorName}_${date}.pdf`;
    }
    exportToPdf('report-content-main', filename);
  };

  const selectReportType = (type: ReportType) => {
      setReportType(type);
      setGeneratedReport(null);
      setReportData(null);
      setSelectedInvestorId('');
      setStartDate('');
      setEndDate(new Date().toISOString().split('T')[0]);
      setSelectedYear(new Date().getFullYear());
      setSelectedQuarter(1);
  }

  const clearReport = () => {
    setReportType(null);
    setGeneratedReport(null);
    setReportData(null);
  };
  
  const renderFilters = () => {
    if (!reportType) return null;

    if (reportType === 'quarterlyReport') {
        return (
            <div className="mt-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="year" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Ano</label>
                        <select id="year" value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))} className="mt-1 block w-full input-style">
                            {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="quarter" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Trimestre</label>
                        <select id="quarter" value={selectedQuarter} onChange={e => setSelectedQuarter(parseInt(e.target.value))} className="mt-1 block w-full input-style">
                            <option value="1">1º Trimestre (Jan-Mar)</option>
                            <option value="2">2º Trimestre (Abr-Jun)</option>
                            <option value="3">3º Trimestre (Jul-Set)</option>
                            <option value="4">4º Trimestre (Out-Dez)</option>
                        </select>
                    </div>
                </div>
                <div className="mt-4 flex gap-2">
                    <button onClick={handleGenerateReport} className="py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Gerar Relatório</button>
                    <button onClick={clearReport} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition">Limpar</button>
                </div>
            </div>
        )
    }

    const dateFilters = (
      <>
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data de Início</label>
          <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1 block w-full input-style" />
        </div>
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data de Fim</label>
          <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1 block w-full input-style" />
        </div>
      </>
    );

    return (
      <div className="mt-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reportType === 'investorStatement' && (
            <div>
              <label htmlFor="investor" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Selecione o Cotista</label>
              <select id="investor" value={selectedInvestorId} onChange={e => setSelectedInvestorId(e.target.value)} className="mt-1 block w-full input-style" required>
                <option value="">-- Selecione --</option>
                {investors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </div>
          )}
          { (reportType === 'investorStatement' || reportType === 'dividendHistory') && dateFilters }
        </div>
        <div className="mt-4 flex gap-2">
            <button onClick={handleGenerateReport} className="py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Gerar Relatório</button>
            <button onClick={clearReport} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition">Limpar</button>
        </div>
      </div>
    );
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Gerar Relatórios</h2>
        
        <div className="flex flex-wrap gap-2 mb-4">
            <ReportButton type="investorStatement" current={reportType} setType={selectReportType} label="Extrato do Cotista" />
            <ReportButton type="dividendHistory" current={reportType} setType={selectReportType} label="Histórico de Dividendos" />
            <ReportButton type="navSummary" current={reportType} setType={selectReportType} label="Resumo do Patrimônio" />
            <ReportButton type="quarterlyReport" current={reportType} setType={selectReportType} label="Relatório Trimestral" />
        </div>

        {renderFilters()}

        {generatedReport && (
            <div className="mt-6">
                 <div id="report-content-main" className="p-4 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800">
                    {generatedReport}
                </div>
                 {reportType !== 'quarterlyReport' && (
                    <div className="no-print mt-4 flex flex-wrap gap-2">
                        <button onClick={() => window.print()} className="py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">Imprimir Relatório</button>
                        <button onClick={handleExportCsv} className="py-2 px-4 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition">Exportar para CSV</button>
                        <button onClick={handleExportPdf} className="py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">Exportar para PDF</button>
                    </div>
                 )}
            </div>
        )}
        <style>{`
            .input-style {
                background-color: #F9FAFB;
                border: 1px solid #D1D5DB;
                border-radius: 0.375rem;
                padding: 0.5rem 0.75rem;
                width: 100%;
                color: #111827;
                box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
            }
            .dark .input-style {
                background-color: #374151;
                border-color: #4B5563;
                color: #F9FAFB;
            }
            .input-style:focus {
                outline: 2px solid transparent;
                outline-offset: 2px;
                --tw-ring-color: #3B82F6;
                border-color: #3B82F6;
            }
        `}</style>
    </div>
  );
};

export default ReportsPanel;