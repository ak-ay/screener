import { stockMatches, strategies } from "./mock-data";
import type {
  FilterOptionsResponse,
  MarketCap,
  RiskLevel,
  StockListQuery,
  StrategyDetailResponse,
  StrategyListQuery,
  StrategyListResponse,
  StrategyStocksResponse,
  StrategySummary,
  TimeHorizon,
} from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");

export const apiClient = {
  async getStrategies(query: StrategyListQuery): Promise<StrategyListResponse> {
    if (API_BASE_URL) {
      return fetchJson(`/api/strategies${toQueryString(query)}`);
    }

    return mockGetStrategies(query);
  },

  async getStrategy(strategyId: string): Promise<StrategyDetailResponse> {
    if (API_BASE_URL) {
      return fetchJson(`/api/strategies/${strategyId}`);
    }

    const strategy = strategies.find((item) => item.id === strategyId);

    if (!strategy) {
      throw new Error(`Strategy not found: ${strategyId}`);
    }

    return { strategy };
  },

  async getStrategyStocks(
    strategyId: string,
    query: StockListQuery,
  ): Promise<StrategyStocksResponse> {
    if (API_BASE_URL) {
      return fetchJson(`/api/strategies/${strategyId}/stocks${toQueryString(query)}`);
    }

    return mockGetStrategyStocks(strategyId, query);
  },

  async getFilterOptions(): Promise<FilterOptionsResponse> {
    if (API_BASE_URL) {
      return fetchJson("/api/filters");
    }

    return mockGetFilterOptions();
  },
};

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

function toQueryString(
  query: Record<string, string | number | undefined>,
): string {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === "" || value === "all") {
      return;
    }

    params.set(key, String(value));
  });

  const value = params.toString();
  return value ? `?${value}` : "";
}

function mockGetStrategies(query: StrategyListQuery): StrategyListResponse {
  const search = query.search.trim().toLowerCase();
  const filtered = strategies.filter((strategy) => {
    const matchesSearch =
      !search ||
      strategy.name.toLowerCase().includes(search) ||
      strategy.description.toLowerCase().includes(search) ||
      strategy.tags.some((tag) => tag.toLowerCase().includes(search));

    const matchesType = query.type === "all" || strategy.type === query.type;
    const matchesRisk = query.risk === "all" || strategy.risk === query.risk;
    const matchesHorizon =
      query.timeHorizon === "all" || strategy.timeHorizon === query.timeHorizon;
    const matchesMarketCap =
      query.marketCap === "all" || strategy.marketCaps.includes(query.marketCap);

    return (
      matchesSearch &&
      matchesType &&
      matchesRisk &&
      matchesHorizon &&
      matchesMarketCap
    );
  });

  const sorted = sortStrategies(filtered, query.sort ?? "popularity");
  const page = query.page ?? 1;
  const limit = query.limit ?? (sorted.length || 20);
  const start = (page - 1) * limit;

  return {
    items: sorted.slice(start, start + limit),
    page,
    limit,
    total: sorted.length,
  };
}

function mockGetStrategyStocks(
  strategyId: string,
  query: StockListQuery,
): StrategyStocksResponse {
  const sort = query.sort ?? "score";
  const direction = query.direction ?? "desc";
  const stocks = [...(stockMatches[strategyId] ?? [])].sort((left, right) => {
    const delta = left[sort] - right[sort];
    return direction === "asc" ? delta : -delta;
  });

  const page = query.page ?? 1;
  const limit = query.limit ?? (stocks.length || 20);
  const start = (page - 1) * limit;

  return {
    items: stocks.slice(start, start + limit),
    page,
    limit,
    total: stocks.length,
    lastUpdated: stocks[0]?.matchedAt ?? new Date().toISOString(),
  };
}

function mockGetFilterOptions(): FilterOptionsResponse {
  return {
    strategyTypes: toOptions(unique(strategies.map((item) => item.type))),
    riskLevels: toOptions(unique(strategies.map((item) => item.risk)), riskLabel),
    timeHorizons: toOptions(
      unique(strategies.map((item) => item.timeHorizon)),
      timeHorizonLabel,
    ),
    marketCaps: toOptions(
      unique(strategies.flatMap((item) => item.marketCaps)),
      marketCapLabel,
    ),
    sectors: toOptions(unique(Object.values(stockMatches).flat().map((item) => item.sector))),
    exchanges: toOptions(unique(Object.values(stockMatches).flat().map((item) => item.exchange))),
  };
}

function sortStrategies(items: StrategySummary[], sort: NonNullable<StrategyListQuery["sort"]>) {
  return [...items].sort((left, right) => {
    switch (sort) {
      case "return_1y":
        return right.metrics.return1Y - left.metrics.return1Y;
      case "cagr":
        return right.metrics.cagr - left.metrics.cagr;
      case "drawdown":
        return right.metrics.maxDrawdown - left.metrics.maxDrawdown;
      case "updated_at":
        return (
          new Date(right.lastUpdated).getTime() -
          new Date(left.lastUpdated).getTime()
        );
      case "popularity":
      default:
        return left.popularityRank - right.popularityRank;
    }
  });
}

function unique<T extends string>(values: T[]) {
  return Array.from(new Set(values));
}

function toOptions<T extends string>(
  values: T[],
  labels: Partial<Record<T, string>> = {},
) {
  return values.map((value) => ({
    label: labels[value] ?? value,
    value,
    count: strategies.filter((strategy) => {
      return (
        strategy.type === value ||
        strategy.risk === value ||
        strategy.timeHorizon === value ||
        strategy.marketCaps.includes(value as MarketCap)
      );
    }).length,
  }));
}

const riskLabel: Record<RiskLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const timeHorizonLabel: Record<TimeHorizon, string> = {
  intraday: "Intraday",
  short_term: "Short term",
  positional: "Positional",
  long_term: "Long term",
};

const marketCapLabel: Record<MarketCap, string> = {
  large: "Large cap",
  mid: "Mid cap",
  small: "Small cap",
  micro: "Micro cap",
};
