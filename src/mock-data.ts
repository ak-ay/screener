import type {
  MarketCap,
  PerformancePoint,
  RiskLevel,
  StockMatch,
  StrategyDetail,
  StrategyRule,
  StrategyType,
  TimeHorizon,
} from "./types";

const basePerformance: PerformancePoint[] = [
  ["2025-05-01", 100, 100],
  ["2025-06-01", 103, 101],
  ["2025-07-01", 108, 104],
  ["2025-08-01", 105, 103],
  ["2025-09-01", 113, 106],
  ["2025-10-01", 119, 109],
  ["2025-11-01", 116, 111],
  ["2025-12-01", 124, 114],
  ["2026-01-01", 131, 118],
  ["2026-02-01", 128, 116],
  ["2026-03-01", 137, 121],
  ["2026-04-01", 143, 126],
].map(([date, strategyValue, benchmarkValue]) => ({
  date: String(date),
  strategyValue: Number(strategyValue),
  benchmarkValue: Number(benchmarkValue),
}));

type StrategySeed = {
  id: string;
  name: string;
  description: string;
  type: StrategyType;
  risk: RiskLevel;
  timeHorizon: TimeHorizon;
  tags: string[];
  matchedStocksCount: number;
  return1Y: number;
  cagr: number;
  maxDrawdown: number;
  winRate: number;
  minimumCapital: number;
  isFeatured?: boolean;
  rules: StrategyRule[];
  riskNotes: string[];
};

const seeds: StrategySeed[] = [
  {
    id: "15-min-orb",
    name: "15 Min ORB",
    description:
      "Screens stocks breaking the first 15-minute high or low with strong volume confirmation.",
    type: "Intraday",
    risk: "medium",
    timeHorizon: "intraday",
    tags: ["Opening range", "Volume", "Breakout"],
    matchedStocksCount: 18,
    return1Y: 28.6,
    cagr: 24.4,
    maxDrawdown: -16.8,
    winRate: 54.2,
    minimumCapital: 25000,
    isFeatured: true,
    rules: [
      rule("Opening range", "High or low is fixed from the first 15-minute candle.", "first15Range", "=", "formed"),
      rule("Breakout", "Price crosses the opening range with confirmation.", "priceVsRange", ">", "rangeHigh"),
      rule("Volume filter", "Breakout candle volume should be above average.", "relativeVolume", ">=", 1.5),
    ],
    riskNotes: ["False breakouts are common in choppy opens.", "Requires clear stop-loss handling from backend strategy rules."],
  },
  {
    id: "pdh",
    name: "PDH",
    description: "Finds stocks trading near or breaking the previous day's high.",
    type: "Intraday",
    risk: "medium",
    timeHorizon: "intraday",
    tags: ["Previous day high", "Breakout", "Trend"],
    matchedStocksCount: 24,
    return1Y: 22.1,
    cagr: 19.4,
    maxDrawdown: -13.5,
    winRate: 57.6,
    minimumCapital: 20000,
    rules: [
      rule("PDH level", "Previous day's high is used as the trigger level.", "previousDayHigh", ">", 0),
      rule("Price trigger", "Current price should cross or hold above PDH.", "lastPrice", ">=", "previousDayHigh"),
    ],
    riskNotes: ["Gap-up stocks may already be extended.", "Needs liquidity checks before signal generation."],
  },
  {
    id: "pdl",
    name: "PDL",
    description: "Finds stocks trading near or breaking the previous day's low.",
    type: "Intraday",
    risk: "medium",
    timeHorizon: "intraday",
    tags: ["Previous day low", "Breakdown", "Trend"],
    matchedStocksCount: 21,
    return1Y: 20.8,
    cagr: 18.9,
    maxDrawdown: -14.2,
    winRate: 55.1,
    minimumCapital: 20000,
    rules: [
      rule("PDL level", "Previous day's low is used as the trigger level.", "previousDayLow", ">", 0),
      rule("Price trigger", "Current price should cross or hold below PDL.", "lastPrice", "<=", "previousDayLow"),
    ],
    riskNotes: ["Breakdowns can reverse sharply after morning volatility.", "Short-side support depends on broker/product availability."],
  },
  {
    id: "open-high",
    name: "O = H",
    description: "Screens stocks where open equals high, often used for bearish intraday setups.",
    type: "Intraday",
    risk: "high",
    timeHorizon: "intraday",
    tags: ["Open high", "Bearish", "Intraday"],
    matchedStocksCount: 15,
    return1Y: 18.4,
    cagr: 16.7,
    maxDrawdown: -19.6,
    winRate: 49.5,
    minimumCapital: 20000,
    rules: [
      rule("Open equals high", "Day open and day high should be the same or within backend tolerance.", "openHighSpread", "<=", 0.05),
      rule("Weakness check", "Price should remain below the open-high level.", "lastPrice", "<", "dayOpen"),
    ],
    riskNotes: ["Very sensitive to tick-size tolerance.", "Backend should define exact equality tolerance."],
  },
  {
    id: "open-low",
    name: "O = L",
    description: "Screens stocks where open equals low, often used for bullish intraday setups.",
    type: "Intraday",
    risk: "high",
    timeHorizon: "intraday",
    tags: ["Open low", "Bullish", "Intraday"],
    matchedStocksCount: 17,
    return1Y: 19.3,
    cagr: 17.1,
    maxDrawdown: -18.8,
    winRate: 50.8,
    minimumCapital: 20000,
    rules: [
      rule("Open equals low", "Day open and day low should be the same or within backend tolerance.", "openLowSpread", "<=", 0.05),
      rule("Strength check", "Price should remain above the open-low level.", "lastPrice", ">", "dayOpen"),
    ],
    riskNotes: ["Can fail during broad market selloffs.", "Backend should define exact equality tolerance."],
  },
  {
    id: "top-gainer",
    name: "Top Gainer",
    description: "Ranks the strongest gaining stocks for the session with liquidity filters.",
    type: "Market Breadth",
    risk: "medium",
    timeHorizon: "intraday",
    tags: ["Gainers", "Strength", "Ranking"],
    matchedStocksCount: 30,
    return1Y: 17.8,
    cagr: 15.9,
    maxDrawdown: -12.4,
    winRate: 58.2,
    minimumCapital: 15000,
    rules: [
      rule("Positive move", "Stock should be up meaningfully from previous close.", "changePercent", ">=", 2),
      rule("Rank", "Sort by session percentage gain.", "rankBy", "=", "changePercent"),
    ],
    riskNotes: ["Late entries can chase extended moves.", "Liquidity and circuit filters should be applied backend-side."],
  },
  {
    id: "top-loser",
    name: "Top Loser",
    description: "Ranks the weakest falling stocks for the session with liquidity filters.",
    type: "Market Breadth",
    risk: "medium",
    timeHorizon: "intraday",
    tags: ["Losers", "Weakness", "Ranking"],
    matchedStocksCount: 30,
    return1Y: 16.2,
    cagr: 14.8,
    maxDrawdown: -13.9,
    winRate: 56.4,
    minimumCapital: 15000,
    rules: [
      rule("Negative move", "Stock should be down meaningfully from previous close.", "changePercent", "<=", -2),
      rule("Rank", "Sort by session percentage loss.", "rankBy", "=", "changePercent"),
    ],
    riskNotes: ["Sharp losers can bounce quickly.", "Backend should handle short-selling eligibility separately."],
  },
  {
    id: "nr7-breakout",
    name: "NR7 Breakout",
    description: "Finds breakouts after the narrowest range day in the last seven sessions.",
    type: "Breakout",
    risk: "medium",
    timeHorizon: "positional",
    tags: ["NR7", "Range contraction", "Breakout"],
    matchedStocksCount: 14,
    return1Y: 26.9,
    cagr: 23.2,
    maxDrawdown: -15.1,
    winRate: 52.7,
    minimumCapital: 30000,
    isFeatured: true,
    rules: [
      rule("NR7 condition", "Latest completed candle has the narrowest range in seven sessions.", "rangeRank7", "=", 1),
      rule("Breakout trigger", "Price breaks above or below the NR7 candle range.", "lastPrice", ">", "nr7High"),
    ],
    riskNotes: ["Breakout direction should be confirmed by price.", "Works best when combined with volume expansion."],
  },
  {
    id: "5-min-momentum-spike",
    name: "5 Min Momentum Spike",
    description: "Captures sharp five-minute price and volume expansion in active stocks.",
    type: "Momentum",
    risk: "high",
    timeHorizon: "intraday",
    tags: ["5 min", "Momentum", "Volume spike"],
    matchedStocksCount: 12,
    return1Y: 32.4,
    cagr: 29.7,
    maxDrawdown: -24.2,
    winRate: 47.9,
    minimumCapital: 25000,
    rules: [
      rule("Price impulse", "Five-minute price change crosses the spike threshold.", "change5m", ">=", 1),
      rule("Volume impulse", "Five-minute volume is above recent average.", "relativeVolume5m", ">=", 2),
    ],
    riskNotes: ["Signals can decay quickly.", "Needs real-time data and debounce logic."],
  },
  {
    id: "10-min-momentum-spike",
    name: "10 Min Momentum Spike",
    description: "Captures ten-minute momentum expansion with smoother confirmation than the five-minute setup.",
    type: "Momentum",
    risk: "high",
    timeHorizon: "intraday",
    tags: ["10 min", "Momentum", "Confirmation"],
    matchedStocksCount: 16,
    return1Y: 30.8,
    cagr: 27.1,
    maxDrawdown: -21.7,
    winRate: 50.6,
    minimumCapital: 25000,
    rules: [
      rule("Price impulse", "Ten-minute price change crosses the spike threshold.", "change10m", ">=", 1.5),
      rule("Volume impulse", "Ten-minute volume confirms participation.", "relativeVolume10m", ">=", 1.8),
    ],
    riskNotes: ["Still a fast intraday signal.", "Backend should define cooldown to avoid duplicate alerts."],
  },
  {
    id: "2d-hl-breakout",
    name: "2D H/L Breakout",
    description: "Screens stocks breaking the two-day high or two-day low.",
    type: "Breakout",
    risk: "medium",
    timeHorizon: "short_term",
    tags: ["2 day high", "2 day low", "Breakout"],
    matchedStocksCount: 20,
    return1Y: 23.7,
    cagr: 20.6,
    maxDrawdown: -14.9,
    winRate: 54.8,
    minimumCapital: 30000,
    rules: [
      rule("Two-day range", "Build high and low from the last two completed sessions.", "lookbackDays", "=", 2),
      rule("Range break", "Current price breaks the two-day high or low.", "lastPrice", ">", "twoDayHigh"),
    ],
    riskNotes: ["Direction and market context matter.", "Backend should return whether the match is high-side or low-side."],
  },
  {
    id: "52-week-high",
    name: "52 Week High",
    description: "Finds stocks trading near or making fresh 52-week highs.",
    type: "Swing",
    risk: "medium",
    timeHorizon: "positional",
    tags: ["52W high", "Leadership", "Trend"],
    matchedStocksCount: 28,
    return1Y: 34.2,
    cagr: 28.9,
    maxDrawdown: -17.3,
    winRate: 59.1,
    minimumCapital: 40000,
    isFeatured: true,
    rules: [
      rule("High proximity", "Current price should be close to or above 52-week high.", "distanceFrom52wHigh", "<=", 2),
      rule("Liquidity", "Average traded value should pass minimum threshold.", "avgTradedValue", ">=", 50000000),
    ],
    riskNotes: ["Breakouts can become crowded.", "Backend should avoid illiquid fresh highs."],
  },
  {
    id: "52-week-low",
    name: "52 Week Low",
    description: "Finds stocks trading near or making fresh 52-week lows.",
    type: "Swing",
    risk: "high",
    timeHorizon: "positional",
    tags: ["52W low", "Weakness", "Breakdown"],
    matchedStocksCount: 19,
    return1Y: 14.6,
    cagr: 12.2,
    maxDrawdown: -25.8,
    winRate: 44.7,
    minimumCapital: 40000,
    rules: [
      rule("Low proximity", "Current price should be close to or below 52-week low.", "distanceFrom52wLow", "<=", 2),
      rule("Liquidity", "Average traded value should pass minimum threshold.", "avgTradedValue", ">=", 50000000),
    ],
    riskNotes: ["Stocks near lows may have fundamental stress.", "Use only with clear risk controls."],
  },
  {
    id: "10d-bo",
    name: "10D B.O",
    description: "Screens stocks breaking out of the last 10 trading days' range.",
    type: "Breakout",
    risk: "medium",
    timeHorizon: "short_term",
    tags: ["10 day", "Range breakout", "Swing"],
    matchedStocksCount: 23,
    return1Y: 25.4,
    cagr: 21.8,
    maxDrawdown: -15.7,
    winRate: 55.8,
    minimumCapital: 30000,
    rules: [
      rule("Lookback", "Build range from the last 10 completed trading days.", "lookbackDays", "=", 10),
      rule("Breakout", "Price breaks above the 10-day high.", "lastPrice", ">", "high10d"),
    ],
    riskNotes: ["Sideways markets can create repeated failed breakouts.", "Volume confirmation is recommended."],
  },
  {
    id: "50d-bo",
    name: "50D B.O",
    description: "Screens stocks breaking out of the last 50 trading days' range.",
    type: "Breakout",
    risk: "medium",
    timeHorizon: "positional",
    tags: ["50 day", "Range breakout", "Trend"],
    matchedStocksCount: 17,
    return1Y: 29.1,
    cagr: 24.6,
    maxDrawdown: -18.2,
    winRate: 53.4,
    minimumCapital: 40000,
    rules: [
      rule("Lookback", "Build range from the last 50 completed trading days.", "lookbackDays", "=", 50),
      rule("Breakout", "Price breaks above the 50-day high.", "lastPrice", ">", "high50d"),
    ],
    riskNotes: ["Longer-range breakouts need broader market confirmation.", "Backend should expose breakout age."],
  },
  {
    id: "volume-break",
    name: "Volume Break",
    description: "Finds stocks with unusual volume expansion versus their recent average.",
    type: "Momentum",
    risk: "medium",
    timeHorizon: "short_term",
    tags: ["Volume", "Participation", "Unusual activity"],
    matchedStocksCount: 26,
    return1Y: 24.8,
    cagr: 21.1,
    maxDrawdown: -16.1,
    winRate: 56.3,
    minimumCapital: 25000,
    rules: [
      rule("Volume expansion", "Current volume should exceed recent average volume.", "relativeVolume", ">=", 2),
      rule("Price confirmation", "Price move should confirm volume direction.", "absoluteChangePercent", ">=", 1),
    ],
    riskNotes: ["News events can distort volume.", "Backend should include abnormal-volume reason if available."],
  },
  {
    id: "seasonality",
    name: "Seasonality",
    description: "Identifies stocks with historically strong behavior during the current calendar window.",
    type: "Swing",
    risk: "medium",
    timeHorizon: "positional",
    tags: ["Seasonality", "Historical pattern", "Calendar"],
    matchedStocksCount: 11,
    return1Y: 18.9,
    cagr: 16.4,
    maxDrawdown: -12.8,
    winRate: 60.5,
    minimumCapital: 35000,
    rules: [
      rule("Calendar window", "Match the current date to historical seasonal windows.", "seasonalWindow", "=", "current"),
      rule("Historical hit rate", "Historical positive periods should pass minimum hit rate.", "seasonalHitRate", ">=", 60),
    ],
    riskNotes: ["Historical seasonality may not repeat.", "Needs enough history to avoid weak samples."],
  },
];

export const strategies: StrategyDetail[] = seeds.map((seed, index) => ({
  id: seed.id,
  name: seed.name,
  slug: seed.id,
  description: seed.description,
  type: seed.type,
  risk: seed.risk,
  timeHorizon: seed.timeHorizon,
  market: "NSE",
  marketCaps: inferMarketCaps(seed.type, seed.timeHorizon),
  minimumCapital: seed.minimumCapital,
  matchedStocksCount: seed.matchedStocksCount,
  metrics: {
    cagr: seed.cagr,
    return1Y: seed.return1Y,
    maxDrawdown: seed.maxDrawdown,
    winRate: seed.winRate,
  },
  tags: seed.tags,
  isFeatured: Boolean(seed.isFeatured),
  popularityRank: index + 1,
  lastUpdated: "2026-04-29T09:15:00+05:30",
  logicSummary: seed.description,
  rules: seed.rules,
  performanceSeries: basePerformance.map((point) => ({
    ...point,
    strategyValue: Math.round(point.strategyValue * (0.82 + seed.return1Y / 100)),
  })),
  riskNotes: seed.riskNotes,
  disclosure:
    "This is a screener output only. It is not financial advice or an investment recommendation.",
}));

export const stockMatches: Record<string, StockMatch[]> = Object.fromEntries(
  strategies.map((strategy, index) => [
    strategy.id,
    buildStocks(index, strategy.type, strategy.risk),
  ]),
);

function rule(
  label: string,
  description: string,
  metric: string,
  operator: StrategyRule["operator"],
  value: StrategyRule["value"],
): StrategyRule {
  return { label, description, metric, operator, value };
}

function inferMarketCaps(
  type: StrategyType,
  timeHorizon: TimeHorizon,
): MarketCap[] {
  if (type === "Market Breadth") {
    return ["large", "mid", "small"];
  }

  if (timeHorizon === "intraday") {
    return ["large", "mid"];
  }

  if (type === "Swing") {
    return ["mid", "small"];
  }

  return ["large", "mid", "small"];
}

function buildStocks(
  seedIndex: number,
  type: StrategyType,
  risk: RiskLevel,
): StockMatch[] {
  const symbols = [
    ["RELIANCE", "Reliance Industries", "Energy"],
    ["TCS", "Tata Consultancy Services", "IT Services"],
    ["HDFCBANK", "HDFC Bank", "Financials"],
    ["SBIN", "State Bank of India", "Financials"],
    ["LT", "Larsen and Toubro", "Industrials"],
    ["BEL", "Bharat Electronics", "Defence"],
    ["TRENT", "Trent", "Retail"],
    ["HAL", "Hindustan Aeronautics", "Defence"],
    ["ITC", "ITC", "Consumer"],
    ["POLYCAB", "Polycab India", "Industrials"],
  ];

  const offset = seedIndex % (symbols.length - 3);
  return symbols.slice(offset, offset + 4).map(([symbol, companyName, sector], row) =>
    stock(
      symbol,
      companyName,
      sector,
      85000 + (seedIndex + row) * 42000,
      280 + (seedIndex + 1) * 140 + row * 390,
      risk === "high" ? 1.8 - row * 0.7 : 0.9 - row * 0.35,
      12 + seedIndex * 1.8 + row * 4.2,
      1.2 + row * 0.8,
      11 + seedIndex * 0.7 + row * 2.4,
      14 + seedIndex * 0.9 + row * 3.1,
      row === 0 ? 0.08 : 0.24 + row * 0.12,
      type === "Momentum" ? 18 + row * 4 : 9 + row * 3,
      type === "Breakout" ? 16 + row * 4 : 8 + row * 3,
      92 - row * 5 - (seedIndex % 3),
    ),
  );
}

function stock(
  symbol: string,
  companyName: string,
  sector: string,
  marketCap: number,
  price: number,
  changePercent: number,
  pe: number,
  pb: number,
  roe: number,
  roce: number,
  debtToEquity: number,
  salesGrowth: number,
  profitGrowth: number,
  score: number,
): StockMatch {
  return {
    id: symbol.toLowerCase(),
    symbol,
    companyName,
    exchange: "NSE",
    sector,
    marketCap,
    price,
    changePercent,
    pe,
    pb,
    roe,
    roce,
    debtToEquity,
    salesGrowth,
    profitGrowth,
    score,
    matchedAt: "2026-04-29T09:15:00+05:30",
  };
}
