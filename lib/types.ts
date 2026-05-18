export interface StockData {
  ticker: string;
  name: string;
  currentPrice: number;
  changeRate: number;

  categorySummary: string;
  marketCap: number;
  per: number;
  pbr: number;
  dividendYield: number;
  netProfitGrowth: number;
  debtRatio: number;

  highestPrice52Week: number;
  lowestPrice52Week: number;
  foreignerNetBuy: "BUY" | "SELL" | "HOLD";
  institutionNetBuy: "BUY" | "SELL" | "HOLD";
  volumeTrend: "HOT" | "NORMAL" | "COLD";
}

export interface TransformedStock {
  raw: StockData;
  weightClass: { emoji: string; label: string; desc: string };
  pricePosition: { ratio: number; label: string; desc: string; color: string };
  foreignerStatus: { emoji: string; label: string };
  institutionStatus: { emoji: string; label: string };
  perGrade: { label: string; color: string; desc: string };
  pbrGrade: { label: string; color: string; desc: string };
  debtGrade: { label: string; color: string };
  dividendGrade: { label: string; color: string };
}
