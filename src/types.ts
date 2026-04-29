export type RiskLevel = "low" | "medium" | "high";

export type TimeHorizon =
  | "intraday"
  | "short_term"
  | "positional"
  | "long_term";

export type MarketCap = "large" | "mid" | "small" | "micro";

export type StrategyType =
  | "Intraday"
  | "Swing"
  | "Breakout"
  | "Momentum"
  | "Market Breadth";

export type StrategyRule = {
  label: string;
  description: string;
  metric: string;
  operator: ">" | ">=" | "<" | "<=" | "=" | "between";
  value: number | string | [number, number];
};

export type PerformancePoint = {
  date: string;
  strategyValue: number;
  benchmarkValue: number;
};

export type StrategySummary = {
  id: string;
  name: string;
  slug: string;
  description: string;
  type: StrategyType;
  risk: RiskLevel;
  timeHorizon: TimeHorizon;
  market: string;
  marketCaps: MarketCap[];
  minimumCapital?: number;
  matchedStocksCount: number;
  metrics: {
    cagr: number;
    return1Y: number;
    maxDrawdown: number;
    winRate: number;
  };
  tags: string[];
  isFeatured: boolean;
  popularityRank: number;
  lastUpdated: string;
};

export type StrategyDetail = StrategySummary & {
  logicSummary: string;
  rules: StrategyRule[];
  performanceSeries: PerformancePoint[];
  riskNotes: string[];
  disclosure: string;
};

export type StockMatch = {
  id: string;
  symbol: string;
  companyName: string;
  exchange: string;
  sector: string;
  marketCap: number;
  price: number;
  changePercent: number;
  pe: number;
  pb: number;
  roe: number;
  roce: number;
  debtToEquity: number;
  salesGrowth: number;
  profitGrowth: number;
  score: number;
  matchedAt: string;
};

export type ScreenerFilters = {
  search: string;
  type: "all" | StrategyType;
  risk: "all" | RiskLevel;
  timeHorizon: "all" | TimeHorizon;
  marketCap: "all" | MarketCap;
};

export type StrategySortKey =
  | "popularity"
  | "return_1y"
  | "cagr"
  | "drawdown"
  | "updated_at";

export type StockSortKey = "score" | "marketCap" | "roce";

export type StrategyListQuery = ScreenerFilters & {
  sort?: StrategySortKey;
  page?: number;
  limit?: number;
};

export type StockListQuery = {
  sort?: StockSortKey;
  direction?: "asc" | "desc";
  page?: number;
  limit?: number;
};

export type StrategyListResponse = {
  items: StrategySummary[];
  page: number;
  limit: number;
  total: number;
};

export type StrategyDetailResponse = {
  strategy: StrategyDetail;
};

export type StrategyStocksResponse = {
  items: StockMatch[];
  page: number;
  limit: number;
  total: number;
  lastUpdated: string;
};

export type Option = {
  label: string;
  value: string;
  count?: number;
};

export type FilterOptionsResponse = {
  strategyTypes: Option[];
  riskLevels: Option[];
  timeHorizons: Option[];
  marketCaps: Option[];
  sectors: Option[];
  exchanges: Option[];
};
