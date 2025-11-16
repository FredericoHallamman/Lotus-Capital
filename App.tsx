
import React, { useState, useEffect, useMemo } from 'react';
import { Investor, Contribution, DividendDistribution, DividendReceipt, Currency, MonthlyStatus, PortfolioAsset, AssetType, AssetTransaction, NavHistoryPoint, Cash, FundFee } from './types';
import Header from './components/Header';
import Summary from './components/Summary';
import InvestorList from './components/TransactionList';
import AddInvestorForm from './components/AddTransactionForm';
import AddContributionForm from './components/AddContributionForm';
import FundManagementPanel from './components/FundManagementPanel';
import DistributionHistory from './components/DistributionHistory';
import ReportsPanel from './components/ReportsPanel';
import DividendReceiptsPanel from './components/DividendReceiptsPanel';
import PortfolioPanel from './components/PortfolioPanel';
import { PlusIcon } from './components/icons/PlusIcon';
import { MINIMUM_MONTHLY_CONTRIBUTION } from './constants';
import AssetAllocationChart from './components/AssetAllocationChart';
import NavEvolutionChart from './components/NavEvolutionChart';
import ConfirmationModal from './components/ConfirmationModal';
import DividendHistoryTable from './components/DividendHistoryTable';

export interface AssetTransactionData {
    ticker: string;
    type: AssetType;
    quantity: number;
    totalAmount: number;
    currency: Currency;
    date: string;
    totalAmountInBRL: number;
}


const App: React.FC = () => {
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [distributions, setDistributions] = useState<DividendDistribution[]>([]);
  const [dividendReceipts, setDividendReceipts] = useState<DividendReceipt[]>([]);
  const [fundNAV, setFundNAV] = useState<number>(0);
  const [cash, setCash] = useState<Cash>({ BRL: 0, USD: 0, EUR: 0 });
  const [navAtStartOfYear, setNavAtStartOfYear] = useState<number>(0);
  const [performanceFeeRate, setPerformanceFeeRate] = useState<number>(0);
  const [portfolio, setPortfolio] = useState<PortfolioAsset[]>([]);
  const [assetTransactions, setAssetTransactions] = useState<AssetTransaction[]>([]);
  const [navHistory, setNavHistory] = useState<NavHistoryPoint[]>([]);
  const [fundFees, setFundFees] = useState<FundFee[]>([]);
  
  const [isInvestorModalOpen, setIsInvestorModalOpen] = useState(false);
  const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);
  
  const [editingInvestor, setEditingInvestor] = useState<Investor | null>(null);
  const [contributingInvestorId, setContributingInvestorId] = useState<string | null>(null);

  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
    

  useEffect(() => {
    const storedInvestors = localStorage.getItem('investors');
    if (storedInvestors) setInvestors(JSON.parse(storedInvestors));

    const storedContributions = localStorage.getItem('contributions');
    if (storedContributions) {
        const parsedContributions = JSON.parse(storedContributions);
        const migratedContributions = parsedContributions.map((c: any) => {
            let contribution = { ...c };
            if (typeof c.amount === 'number' && typeof c.amountInBRL === 'undefined') {
                contribution = {
                    ...contribution,
                    originalAmount: c.amount,
                    currency: 'BRL',
                    amountInBRL: c.amount,
                };
            }
            if (!c.type) {
                contribution.type = 'APORTE';
            }
            return contribution;
        });
        setContributions(migratedContributions);
    }
    
    const storedCash = localStorage.getItem('cash');
    if (storedCash) {
        const parsedCash = JSON.parse(storedCash);
        // Migration from old single cash value
        if (typeof parsedCash === 'number') {
            setCash({ BRL: parsedCash, USD: 0, EUR: 0 });
        } else {
            setCash({ BRL: 0, USD: 0, EUR: 0, ...parsedCash });
        }
    }

    const storedNavAtStartOfYear = localStorage.getItem('navAtStartOfYear');
    if (storedNavAtStartOfYear) setNavAtStartOfYear(JSON.parse(storedNavAtStartOfYear));

    const storedDistributions = localStorage.getItem('distributions');
    if (storedDistributions) {
        const parsedDistributions = JSON.parse(storedDistributions);
        // Migration from old distribution structure
        const migratedDistributions = parsedDistributions.map((d: any) => {
            if (typeof d.totalAmount === 'number' && !d.totalAmountByCurrency) {
                return {
                    ...d,
                    totalAmountByCurrency: { BRL: d.totalAmount, USD: 0, EUR: 0 },
                    distributionPerInvestor: d.distributionPerInvestor.map((p: any) => ({
                        ...p,
                        amountByCurrency: { BRL: p.amount, USD: 0, EUR: 0 }
                    }))
                };
            }
            return d;
        });
        setDistributions(migratedDistributions);
    }

    const storedDividendReceipts = localStorage.getItem('dividendReceipts');
    if (storedDividendReceipts) setDividendReceipts(JSON.parse(storedDividendReceipts));

    const storedPerformanceFee = localStorage.getItem('performanceFeeRate');
    if (storedPerformanceFee) setPerformanceFeeRate(JSON.parse(storedPerformanceFee));

    const storedPortfolio = localStorage.getItem('portfolio');
    if (storedPortfolio) setPortfolio(JSON.parse(storedPortfolio));

    const storedAssetTransactions = localStorage.getItem('assetTransactions');
    if (storedAssetTransactions) setAssetTransactions(JSON.parse(storedAssetTransactions));
    
    const storedNavHistory = localStorage.getItem('navHistory');
    if (storedNavHistory) setNavHistory(JSON.parse(storedNavHistory));

    const storedFundFees = localStorage.getItem('fundFees');
    if (storedFundFees) setFundFees(JSON.parse(storedFundFees));

  }, []);

  useEffect(() => {
    localStorage.setItem('investors', JSON.stringify(investors));
  }, [investors]);

  useEffect(() => {
    localStorage.setItem('contributions', JSON.stringify(contributions));
  }, [contributions]);
  
  useEffect(() => {
    localStorage.setItem('cash', JSON.stringify(cash));
  }, [cash]);

  useEffect(() => {
    localStorage.setItem('navAtStartOfYear', JSON.stringify(navAtStartOfYear));
  }, [navAtStartOfYear]);

  useEffect(() => {
    localStorage.setItem('performanceFeeRate', JSON.stringify(performanceFeeRate));
  }, [performanceFeeRate]);

  useEffect(() => {
    localStorage.setItem('distributions', JSON.stringify(distributions));
  }, [distributions]);

  useEffect(() => {
    localStorage.setItem('dividendReceipts', JSON.stringify(dividendReceipts));
  }, [dividendReceipts]);

  useEffect(() => {
    localStorage.setItem('portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem('assetTransactions', JSON.stringify(assetTransactions));
  }, [assetTransactions]);
  
  useEffect(() => {
    localStorage.setItem('navHistory', JSON.stringify(navHistory));
  }, [navHistory]);

  useEffect(() => {
    localStorage.setItem('fundFees', JSON.stringify(fundFees));
  }, [fundFees]);


  useEffect(() => {
    const portfolioValue = portfolio.reduce((acc, asset) => {
        const value = asset.currentValueInBRL ?? asset.totalCostInBRL;
        return acc + value;
    }, 0);
    const newNav = portfolioValue + cash.BRL; // NAV is calculated in BRL
    setFundNAV(newNav);

    if (newNav > 0) { // Only record meaningful NAV
        const today = new Date().toISOString().split('T')[0];
        
        setNavHistory(prevHistory => {
            const newHistory = [...prevHistory];
            const todayEntryIndex = newHistory.findIndex(p => p.date === today);

            if (todayEntryIndex > -1) {
                // Update today's entry if value is different enough to matter
                if (Math.abs(newHistory[todayEntryIndex].value - newNav) > 0.01) {
                   newHistory[todayEntryIndex] = { date: today, value: newNav };
                } else {
                    return prevHistory; // Return original state to avoid re-render loop
                }
            } else {
                // Add new entry for today
                newHistory.push({ date: today, value: newNav });
            }
            return newHistory;
        });
    }
  }, [portfolio, cash.BRL]);

  const { totalContributedInBRL, investorData, totalContributedByCurrency } = useMemo(() => {
    const totalInBRL = contributions.reduce((acc, c) => acc + c.amountInBRL, 0);

    const totalsByCurrency: Cash = { BRL: 0, USD: 0, EUR: 0 };
    for (const contribution of contributions) {
      if(contribution.type !== 'REINVESTIMENTO') {
        totalsByCurrency[contribution.currency] += contribution.originalAmount;
      }
    }
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const data = investors.map(investor => {
      const investorContributions = contributions.filter(c => c.investorId === investor.id);
      const totalContribution = investorContributions.reduce((acc, c) => acc + c.amountInBRL, 0);
      const ownershipPercentage = totalInBRL > 0 ? (totalContribution / totalInBRL) * 100 : 0;

      const currentMonthContribution = investorContributions
        .filter(c => {
            const contributionDate = new Date(c.date);
            return contributionDate.getMonth() === currentMonth && contributionDate.getFullYear() === currentYear && c.type === 'APORTE';
        })
        .reduce((acc, c) => acc + c.amountInBRL, 0);

      const monthlyStatus: MonthlyStatus = currentMonthContribution >= MINIMUM_MONTHLY_CONTRIBUTION ? 'Em dia' : 'Pendente';
      
      const investorDistributions = distributions
        .map(dist => {
            const receipt = dist.distributionPerInvestor.find(p => p.investorId === investor.id);
            if (!receipt) {
                return null;
            }
            // FIX: Cast the result of Object.values to number[] to ensure `amount` is correctly typed as a number.
            const hasValue = (Object.values(receipt.amountByCurrency) as number[]).some(amount => amount > 0);
            if (!hasValue) {
                return null;
            }
            return {
                date: dist.date,
                reinvested: dist.reinvested,
                amountByCurrency: receipt.amountByCurrency,
            };
        })
        .filter((d): d is { date: string; reinvested: boolean | undefined; amountByCurrency: Cash } => d !== null)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      return {
        ...investor,
        totalContribution,
        ownershipPercentage,
        monthlyStatus,
        distributions: investorDistributions,
      };
    });
    return {
      totalContributedInBRL: totalInBRL,
      investorData: data,
      totalContributedByCurrency: totalsByCurrency,
    };
  }, [investors, contributions, distributions]);

  const handleSaveInvestor = (investorData: { name: string }) => {
    if (editingInvestor) {
      setInvestors(investors.map(i => i.id === editingInvestor.id ? { ...i, ...investorData } : i));
    } else {
      setInvestors([...investors, { ...investorData, id: crypto.randomUUID() }]);
    }
    closeInvestorModal();
  };

  const handleDeleteInvestor = (id: string) => {
    const investor = investors.find(i => i.id === id);
    if (!investor) return;

    setConfirmationAction({
        title: 'Confirmar Exclusão de Cotista',
        message: `Tem certeza que deseja excluir o cotista "${investor.name}" e todos os seus aportes? Esta ação não pode ser desfeita.`,
        onConfirm: () => {
            setInvestors(investors.filter(i => i.id !== id));
            setContributions(contributions.filter(c => c.investorId !== id));
            closeConfirmationModal();
        },
    });
    setIsConfirmationModalOpen(true);
  };
  
  const handleAddContribution = (contributionData: { originalAmount: number; currency: Currency; date: string; amountInBRL: number; }) => {
      if(!contributingInvestorId) return;
      
      const { originalAmount, currency } = contributionData;
      
      const newContribution: Contribution = {
          id: crypto.randomUUID(),
          investorId: contributingInvestorId,
          ...contributionData,
          type: 'APORTE',
      };

      setContributions([...contributions, newContribution]);
      setCash(prevCash => ({
        ...prevCash,
        [currency]: prevCash[currency] + originalAmount,
      }));
      closeContributionModal();
  };

  const handleSaveDistribution = (distributionData: Omit<DividendDistribution, 'id'>, reinvest: boolean) => {
    const newDistribution = { ...distributionData, id: crypto.randomUUID(), reinvested: reinvest };
    setDistributions([...distributions, newDistribution].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    
    if (reinvest) {
        const distributionDate = new Date(newDistribution.date);
        const distributionMonth = distributionDate.getUTCMonth();
        const distributionYear = distributionDate.getUTCFullYear();

        const monthlyReceipts = dividendReceipts.filter(r => {
            const receiptDate = new Date(r.date);
            return receiptDate.getUTCMonth() === distributionMonth && receiptDate.getUTCFullYear() === distributionYear;
        });

        const rates: Partial<Record<Currency, number>> = { BRL: 1 };
        const currenciesToConvert = (['USD', 'EUR'] as Currency[]).filter(c => newDistribution.totalAmountByCurrency[c] > 0);

        for (const currency of currenciesToConvert) {
            const receiptsInCurrency = monthlyReceipts.filter(r => r.currency === currency);
            if (receiptsInCurrency.length > 0) {
                const totalOriginal = receiptsInCurrency.reduce((sum, r) => sum + r.value, 0);
                const totalBRL = receiptsInCurrency.reduce((sum, r) => sum + r.valueInBRL, 0);
                if (totalOriginal > 0) {
                    rates[currency] = totalBRL / totalOriginal;
                }
            }
        }
        
        const missingRates = currenciesToConvert.filter(c => !rates[c]);
        if (missingRates.length > 0) {
            const monthName = distributionDate.toLocaleString('pt-BR', { month: 'long', timeZone: 'UTC' });
            alert(`Não foi possível reinvestir ${missingRates.join(', ')} pois não há recebimentos de dividendos nessa(s) moeda(s) no mês de ${monthName} para calcular uma taxa de conversão. Apenas os valores em BRL e outras moedas com taxa calculável serão reinvestidos.`);
        }
        
        const reinvestmentContributions: Contribution[] = newDistribution.distributionPerInvestor
            .flatMap(p => {
                const totalReinvestmentInBRL = (Object.keys(p.amountByCurrency) as Currency[])
                    .reduce((acc, cur) => {
                        const amount = p.amountByCurrency[cur];
                        const rate = rates[cur];
                        if (amount > 0 && rate) {
                            return acc + (amount * rate);
                        }
                        return acc;
                    }, 0);

                if (totalReinvestmentInBRL > 0) {
                    return [{
                        id: crypto.randomUUID(),
                        investorId: p.investorId,
                        originalAmount: totalReinvestmentInBRL,
                        currency: 'BRL',
                        amountInBRL: totalReinvestmentInBRL,
                        date: newDistribution.date,
                        type: 'REINVESTIMENTO',
                        distributionId: newDistribution.id,
                    }];
                }
                return [];
            });

        if (reinvestmentContributions.length > 0) {
            setContributions(prev => [...prev, ...reinvestmentContributions]);
        }
        
        // Correctly deduct all distributed amounts from cash during reinvestment
        setCash(prevCash => ({
            BRL: prevCash.BRL - newDistribution.totalAmountByCurrency.BRL,
            USD: prevCash.USD - newDistribution.totalAmountByCurrency.USD,
            EUR: prevCash.EUR - newDistribution.totalAmountByCurrency.EUR,
        }));
    } else {
        // Standard payout distribution
        setCash(prevCash => ({
            BRL: prevCash.BRL - newDistribution.totalAmountByCurrency.BRL,
            USD: prevCash.USD - newDistribution.totalAmountByCurrency.USD,
            EUR: prevCash.EUR - newDistribution.totalAmountByCurrency.EUR,
        }));
    }
  };

  const handleDeleteDistribution = (id: string) => {
    const distribution = distributions.find(d => d.id === id);
    if (!distribution) return;

    const message = distribution.reinvested
        ? `Tem certeza que deseja excluir a distribuição de ${new Date(distribution.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}? Os aportes gerados por este reinvestimento também serão removidos.`
        : `Tem certeza que deseja excluir a distribuição de ${new Date(distribution.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}? Os valores distribuídos serão retornados ao caixa.`;

    setConfirmationAction({
        title: 'Confirmar Exclusão de Distribuição',
        message: message,
        onConfirm: () => {
            const distributionToDelete = distributions.find(d => d.id === id);
            if (distributionToDelete) {
                // Return money to cash regardless of distribution type
                setCash(prevCash => ({
                    BRL: prevCash.BRL + distributionToDelete.totalAmountByCurrency.BRL,
                    USD: prevCash.USD + distributionToDelete.totalAmountByCurrency.USD,
                    EUR: prevCash.EUR + distributionToDelete.totalAmountByCurrency.EUR,
                }));
                 if (distributionToDelete.reinvested) {
                    // Also remove the associated contributions
                    setContributions(prev => prev.filter(c => c.distributionId !== id));
                }
            }
            setDistributions(distributions.filter(d => d.id !== id));
            closeConfirmationModal();
        },
    });
    setIsConfirmationModalOpen(true);
  };

  const handleAddDividendReceipt = (receipt: Omit<DividendReceipt, 'id'>) => {
    const newReceipt = { ...receipt, id: crypto.randomUUID() };
    setDividendReceipts([...dividendReceipts, newReceipt].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setCash(prevCash => ({
        ...prevCash,
        [newReceipt.currency]: prevCash[newReceipt.currency] + newReceipt.value
    }));
  };

  const handleDeleteDividendReceipt = (id: string) => {
    const receiptToDelete = dividendReceipts.find(r => r.id === id);
    if (receiptToDelete) {
        if (window.confirm('Tem certeza que deseja excluir este recebimento de dividendo?')) {
            setCash(prevCash => ({
                ...prevCash,
                [receiptToDelete.currency]: prevCash[receiptToDelete.currency] - receiptToDelete.value
            }));
            setDividendReceipts(dividendReceipts.filter(r => r.id !== id));
        }
    }
  };

  const handleAddFundFee = (fee: Omit<FundFee, 'id'>) => {
    if (fee.amountInBRL > cash.BRL) {
        alert('Caixa insuficiente para cobrir esta taxa.');
        return;
    }
    const newFee = { ...fee, id: crypto.randomUUID() };
    setFundFees([...fundFees, newFee].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setCash(prevCash => ({
        ...prevCash,
        BRL: prevCash.BRL - newFee.amountInBRL
    }));
};

const handleDeleteFundFee = (id: string) => {
    const feeToDelete = fundFees.find(f => f.id === id);
    if (feeToDelete) {
        if (window.confirm(`Tem certeza que deseja excluir a taxa "${feeToDelete.name}"? O valor será estornado ao caixa.`)) {
            setCash(prevCash => ({
                ...prevCash,
                BRL: prevCash.BRL + feeToDelete.amountInBRL
            }));
            setFundFees(fundFees.filter(f => f.id !== id));
        }
    }
};

  const handleBuyAsset = (data: AssetTransactionData) => {
    try {
        if (data.totalAmount > cash[data.currency]) {
            throw new Error(`Caixa em ${data.currency} insuficiente para realizar a compra.`);
        }

        let asset = portfolio.find(a => a.ticker.toUpperCase() === data.ticker.toUpperCase());
        let assetId: string;

        if (asset) {
            assetId = asset.id;
            const updatedAsset: PortfolioAsset = {
                ...asset,
                quantity: asset.quantity + data.quantity,
                totalCostInBRL: asset.totalCostInBRL + data.totalAmountInBRL,
            };
            setPortfolio(portfolio.map(a => a.id === assetId ? updatedAsset : a));
        } else {
            assetId = crypto.randomUUID();
            const newAsset: PortfolioAsset = {
                id: assetId,
                ticker: data.ticker.toUpperCase(),
                type: data.type,
                quantity: data.quantity,
                totalCostInBRL: data.totalAmountInBRL,
            };
            setPortfolio([...portfolio, newAsset]);
        }

        const newTransaction: AssetTransaction = {
            id: crypto.randomUUID(),
            assetId: assetId,
            ticker: data.ticker.toUpperCase(),
            transactionType: 'BUY',
            ...data
        };
        setAssetTransactions([...assetTransactions, newTransaction]);
        
        setCash(prevCash => ({
            ...prevCash,
            [data.currency]: prevCash[data.currency] - data.totalAmount
        }));
    } catch (error) {
        alert(`Erro ao registrar compra: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };

  const handleSellAsset = (data: Omit<AssetTransactionData, 'type'>) => {
    try {
        const assetToSell = portfolio.find(a => a.ticker.toUpperCase() === data.ticker.toUpperCase());
        if (!assetToSell) {
            throw new Error('Ativo não encontrado na carteira.');
        }
        if (data.quantity > assetToSell.quantity) {
            throw new Error('Não é possível vender mais ativos do que você possui.');
        }

        const costPerUnit = assetToSell.totalCostInBRL / assetToSell.quantity;
        const reductionInCost = costPerUnit * data.quantity;
        
        const updatedQuantity = assetToSell.quantity - data.quantity;

        if (updatedQuantity < 0.00001) { // Floating point safety
            setPortfolio(portfolio.filter(a => a.id !== assetToSell.id));
        } else {
            const updatedAsset: PortfolioAsset = {
                ...assetToSell,
                quantity: updatedQuantity,
                totalCostInBRL: assetToSell.totalCostInBRL - reductionInCost,
            };
            setPortfolio(portfolio.map(a => a.id === assetToSell.id ? updatedAsset : a));
        }

        const newTransaction: AssetTransaction = {
            id: crypto.randomUUID(),
            assetId: assetToSell.id,
            ticker: data.ticker.toUpperCase(),
            transactionType: 'SELL',
            ...data,
        };
        setAssetTransactions([...assetTransactions, newTransaction]);

        setCash(prevCash => ({
            ...prevCash,
            [data.currency]: prevCash[data.currency] + data.totalAmount
        }));

    } catch (error) {
        alert(`Erro ao registrar venda: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  };
  
  const handleUpdateAsset = (assetId: string, data: { currentValueInBRL?: number }) => {
    setPortfolio(portfolio => portfolio.map(asset => {
        if (asset.id === assetId) {
            const newValue = data.currentValueInBRL === undefined || isNaN(data.currentValueInBRL) ? undefined : data.currentValueInBRL;
            return { ...asset, currentValueInBRL: newValue };
        }
        return asset;
    }));
  };
  
  const totalDividendsReceivedThisYearByCurrency = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const totals: Cash = { BRL: 0, USD: 0, EUR: 0 };
    dividendReceipts
        .filter(r => new Date(r.date).getFullYear() === currentYear)
        .forEach(r => {
            totals[r.currency] += r.value;
        });
    return totals;
  }, [dividendReceipts]);

  const totalDividendsDistributedThisYear = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return distributions
        .filter(d => new Date(d.date).getFullYear() === currentYear)
        .reduce((acc, d) => {
            const netAmount = d.distributionPerInvestor.reduce((sum, item) => sum + item.amountByCurrency.BRL, 0);
            return acc + netAmount;
        }, 0);
  }, [distributions]);

  const annualYield = useMemo(() => {
    if (navAtStartOfYear <= 0) return 0;
    return (fundNAV - navAtStartOfYear) + totalDividendsDistributedThisYear;
  }, [fundNAV, navAtStartOfYear, totalDividendsDistributedThisYear]);


  const openInvestorModal = (investor: Investor | null = null) => {
    setEditingInvestor(investor);
    setIsInvestorModalOpen(true);
  };
  
  const closeInvestorModal = () => {
    setIsInvestorModalOpen(false);
    setEditingInvestor(null);
  };

  const openContributionModal = (investorId: string) => {
    setContributingInvestorId(investorId);
    setIsContributionModalOpen(true);
  };

  const closeContributionModal = () => {
      setIsContributionModalOpen(false);
      setContributingInvestorId(null);
  };

  const closeConfirmationModal = () => {
    setIsConfirmationModalOpen(false);
    setConfirmationAction(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <Summary
          fundNAV={fundNAV}
          cash={cash}
          totalContributedByCurrency={totalContributedByCurrency}
          investorCount={investors.length}
          totalDividendsThisYearByCurrency={totalDividendsReceivedThisYearByCurrency}
          annualYield={annualYield}
        />
        <div className="mt-8">
          <NavEvolutionChart data={navHistory} />
        </div>
        <div className="mt-8">
            <DividendHistoryTable receipts={dividendReceipts} />
        </div>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-8">
             <PortfolioPanel
              portfolio={portfolio}
              assetTransactions={assetTransactions}
              onBuyAsset={handleBuyAsset}
              onSellAsset={handleSellAsset}
              onUpdateAsset={handleUpdateAsset}
            />
            <InvestorList
              investorData={investorData}
              contributions={contributions}
              onAddContribution={openContributionModal}
              onEditInvestor={openInvestorModal}
              onDeleteInvestor={handleDeleteInvestor}
            />
            <DistributionHistory 
              distributions={distributions}
              onDeleteDistribution={handleDeleteDistribution}
            />
             <ReportsPanel
              investors={investors}
              contributions={contributions}
              distributions={distributions}
              fundNAV={fundNAV}
              totalContributed={totalContributedInBRL}
              assetTransactions={assetTransactions}
              navHistory={navHistory}
            />
          </div>
          <div className="lg:col-span-1 flex flex-col gap-8">
             <button
                onClick={() => openInvestorModal()}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition-all shadow-md hover:shadow-lg"
            >
                <PlusIcon className="w-6 h-6" />
                Adicionar Cotista
            </button>
            <AssetAllocationChart portfolio={portfolio} />
            <DividendReceiptsPanel
              receipts={dividendReceipts}
              onAddReceipt={handleAddDividendReceipt}
              onDeleteReceipt={handleDeleteDividendReceipt}
            />
            <FundManagementPanel
              fundNAV={fundNAV}
              cash={cash}
              navAtStartOfYear={navAtStartOfYear}
              onNavAtStartOfYearChange={setNavAtStartOfYear}
              performanceFeeRate={performanceFeeRate}
              onPerformanceFeeChange={setPerformanceFeeRate}
              investorData={investorData}
              onSaveDistribution={handleSaveDistribution}
              dividendReceipts={dividendReceipts}
              fundFees={fundFees}
              onAddFundFee={handleAddFundFee}
              onDeleteFundFee={handleDeleteFundFee}
            />
          </div>
        </div>
      </main>

      {isInvestorModalOpen && (
        <AddInvestorForm
          isOpen={isInvestorModalOpen}
          onClose={closeInvestorModal}
          onSave={handleSaveInvestor}
          existingInvestor={editingInvestor}
        />
      )}

      {isContributionModalOpen && contributingInvestorId && (
          <AddContributionForm
            isOpen={isContributionModalOpen}
            onClose={closeContributionModal}
            onAddContribution={handleAddContribution}
            investorName={investors.find(i => i.id === contributingInvestorId)?.name || ''}
          />
      )}

      {isConfirmationModalOpen && confirmationAction && (
        <ConfirmationModal
            isOpen={isConfirmationModalOpen}
            onClose={closeConfirmationModal}
            onConfirm={confirmationAction.onConfirm}
            title={confirmationAction.title}
            message={confirmationAction.message}
            confirmButtonText="Excluir"
            confirmButtonVariant="danger"
        />
      )}
    </div>
  );
};

export default App;
