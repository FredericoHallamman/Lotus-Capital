export interface Investor {
  id: string;
  name: string;
}

export type Currency = 'BRL' | 'USD' | 'EUR';

export type Cash = Record<Currency, number>;

export type MonthlyStatus = 'Em dia' | 'Pendente';

export interface Contribution {
  id: string;
  investorId: string;
  originalAmount: number;
  currency: Currency;
  amountInBRL: number;
  date: string;
  type?: 'APORTE' | 'REINVESTIMENTO';
  distributionId?: string;
}

export interface DividendReceipt {
  id: string;
  date: string;
  asset: string;
  value: number;
  currency: Currency;
  valueInBRL: number;
}

export interface DividendDistribution {
  id: string;
  date: string;
  totalAmountByCurrency: Cash; // Gross amounts
  performanceFeeRate: number; // The percentage rate (e.g., 20 for 20%) - applies only to BRL
  performanceFeeAmount: number; // The calculated fee amount for BRL
  distributionPerInvestor: {
    investorId: string;
    investorName: string;
    amountByCurrency: Cash; // Net amount for the investor
  }[];
  reinvested?: boolean;
}

export type AssetType = 'AÇÃO' | 'FIIS' | 'ETFS' | 'REITS' | 'STOCK' | 'CRYPTO' | 'RENDA FIXA';

export interface PortfolioAsset {
  id: string;
  ticker: string;
  type: AssetType;
  quantity: number;
  totalCostInBRL: number;
  currentValueInBRL?: number;
}

export interface AssetTransaction {
  id: string;
  assetId: string;
  ticker: string;
  transactionType: 'BUY' | 'SELL';
  quantity: number;
  totalAmount: number; // original currency
  currency: Currency;
  totalAmountInBRL: number;
  date: string;
}

export interface NavHistoryPoint {
  date: string;
  value: number;
}

export type FeeType = 'FIXED_BRL' | 'PERCENTAGE_NAV';

export interface FundFee {
  id: string;
  name: string;
  type: FeeType;
  value: number; // The percentage rate (e.g., 2 for 2%) or the fixed BRL amount
  amountInBRL: number; // The final calculated amount in BRL
  date: string;
}
