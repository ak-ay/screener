# API Handoff Contract

This document defines the frontend's expected backend contract. Backend implementation can change endpoint names, but the data shape should be agreed before integration.

## Integration Principles

- The frontend can be built against mock data first.
- Backend should return stable IDs for strategies, stocks, sectors, and filters.
- Dates should be ISO 8601 strings.
- Numeric values should be raw numbers, not formatted strings.
- Frontend will handle formatting currency, percentages, and dates.
- Backend should include `lastUpdated` wherever market or strategy data may be stale.

## Endpoints

### List Strategies

```http
GET /api/strategies
```

Query parameters:

```text
search?: string
type?: string
risk?: low | medium | high
timeHorizon?: intraday | short_term | positional | long_term
marketCap?: large | mid | small | micro
sector?: string
sort?: popularity | return_1y | cagr | drawdown | updated_at
page?: number
limit?: number
```

Current supported frontend strategy types:

```ts
type StrategyType =
  | "Intraday"
  | "Swing"
  | "Breakout"
  | "Momentum"
  | "Market Breadth";
```

Expected response:

```ts
type StrategyListResponse = {
  items: StrategySummary[];
  page: number;
  limit: number;
  total: number;
};
```

### Get Strategy Detail

```http
GET /api/strategies/:strategyId
```

Expected response:

```ts
type StrategyDetailResponse = {
  strategy: StrategyDetail;
};
```

### Get Strategy Stocks

```http
GET /api/strategies/:strategyId/stocks
```

Query parameters:

```text
sort?: string
direction?: asc | desc
page?: number
limit?: number
```

Expected response:

```ts
type StrategyStocksResponse = {
  items: StockMatch[];
  columns: StockColumn[];
  page: number;
  limit: number;
  total: number;
  lastUpdated: string;
};
```

### Get Filter Options

```http
GET /api/filters
```

Expected response:

```ts
type FilterOptionsResponse = {
  strategyTypes: Option[];
  riskLevels: Option[];
  timeHorizons: Option[];
  marketCaps: Option[];
  sectors: Option[];
  exchanges: Option[];
};
```

## Data Models

```ts
type StrategySummary = {
  id: string;
  name: string;
  slug: string;
  description: string;
  type: string;
  risk: "low" | "medium" | "high";
  timeHorizon: "intraday" | "short_term" | "positional" | "long_term";
  market: string;
  marketCaps: Array<"large" | "mid" | "small" | "micro">;
  minimumCapital?: number;
  matchedStocksCount: number;
  metrics: {
    cagr?: number;
    return1Y?: number;
    maxDrawdown?: number;
    winRate?: number;
  };
  tags: string[];
  isFeatured: boolean;
  popularityRank?: number;
  lastUpdated: string;
};

type StrategyDetail = StrategySummary & {
  logicSummary: string;
  rules: StrategyRule[];
  performanceSeries: PerformancePoint[];
  riskNotes: string[];
  disclosure: string;
};

type StrategyRule = {
  label: string;
  description: string;
  metric: string;
  operator: ">" | ">=" | "<" | "<=" | "=" | "between";
  value: number | string | [number, number];
};

type PerformancePoint = {
  date: string;
  strategyValue: number;
  benchmarkValue?: number;
};

type StockMatch = {
  id: string;
  symbol: string;
  companyName: string;
  exchange: string;
  sector: string;
  marketCap?: number;
  price?: number;
  changePercent?: number;
  pe?: number;
  pb?: number;
  roe?: number;
  roce?: number;
  debtToEquity?: number;
  salesGrowth?: number;
  profitGrowth?: number;
  matchedAt: string;
};

type StockColumn = {
  key: keyof StockMatch | string;
  label: string;
  type: "text" | "number" | "currency" | "percentage" | "date";
  sortable: boolean;
};

type Option = {
  label: string;
  value: string;
  count?: number;
};
```

## Frontend Mocking

Before backend is available, frontend should keep mock data in:

```text
src/mock-data.ts
```

Mock data should match the API contract exactly so integration requires only replacing the fetch layer.

## Current Integration Points

The frontend now uses one API boundary:

```ts
import { apiClient } from "./api-client";
```

File:

```text
src/api-client.ts
```

Current behavior:

- If `VITE_API_BASE_URL` is empty, the app uses typed mock data from `src/mock-data.ts`.
- If `VITE_API_BASE_URL` is set, the app calls the backend endpoints documented below.

Environment setup:

```env
VITE_API_BASE_URL=https://your-backend-domain.com
```

The app currently calls:

```ts
apiClient.getStrategies(filters);
apiClient.getStrategy(strategyId);
apiClient.getStrategyStocks(strategyId, { sort, direction: "desc" });
apiClient.getFilterOptions();
```

Keep response values as raw numbers and ISO date strings. The frontend already owns formatting through `src/formatters.ts`.

## UI Controls Already Present

- Strategy search
- Strategy type filter
- Risk filter
- Time horizon filter
- Market cap segmented control placeholder
- Strategy card selection
- Stock table sort by score, market cap, and ROCE
- Export button placeholder

Backend should confirm which of these controls are supported server-side and whether any should remain frontend-only.

Current frontend query mapping:

```text
search -> GET /api/strategies?search=
type -> GET /api/strategies?type=
risk -> GET /api/strategies?risk=
timeHorizon -> GET /api/strategies?timeHorizon=
marketCap -> GET /api/strategies?marketCap=
stock sort -> GET /api/strategies/:strategyId/stocks?sort=&direction=desc
strategy selection -> GET /api/strategies/:strategyId
```

## Current Strategy IDs

Backend should return stable strategy IDs matching the frontend where possible:

```text
15-min-orb
pdh
pdl
open-high
open-low
top-gainer
top-loser
nr7-breakout
5-min-momentum-spike
10-min-momentum-spike
2d-hl-breakout
52-week-high
52-week-low
10d-bo
50d-bo
volume-break
seasonality
```

If backend names differ, provide a mapping from backend ID to frontend display name before API wiring.

## Backend Dependencies To Confirm

- Supported markets and exchanges
- Whether user login is required
- Whether strategy results are delayed or real time
- Whether export is supported
- Whether stock detail pages exist
- Whether strategies are curated manually or generated dynamically
- Legal disclaimer and compliance wording
