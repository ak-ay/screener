import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDownUp,
  BarChart3,
  Bell,
  ChevronRight,
  CircleAlert,
  Download,
  Filter,
  LineChart,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiClient } from "./api-client";
import type {
  RiskLevel,
  ScreenerFilters,
  StockSortKey,
  StockMatch,
  StrategyDetail,
  StrategySummary,
  StrategyType,
  TimeHorizon,
} from "./types";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatPercent,
  riskLabel,
  timeHorizonLabel,
} from "./formatters";

const defaultFilters: ScreenerFilters = {
  search: "",
  type: "all",
  risk: "all",
  timeHorizon: "all",
  marketCap: "all",
};

const strategyTypes: Array<"all" | StrategyType> = [
  "all",
  "Intraday",
  "Swing",
  "Breakout",
  "Momentum",
  "Market Breadth",
];

const riskOptions: Array<"all" | RiskLevel> = ["all", "low", "medium", "high"];

const horizonOptions: Array<"all" | TimeHorizon> = [
  "all",
  "intraday",
  "short_term",
  "positional",
  "long_term",
];

function App() {
  const [filters, setFilters] = useState<ScreenerFilters>(defaultFilters);
  const [strategies, setStrategies] = useState<StrategySummary[]>([]);
  const [strategyTotal, setStrategyTotal] = useState(0);
  const [strategyUniverseCount, setStrategyUniverseCount] = useState(0);
  const [selectedId, setSelectedId] = useState("15-min-orb");
  const [selectedStrategy, setSelectedStrategy] =
    useState<StrategyDetail | null>(null);
  const [selectedStocks, setSelectedStocks] = useState<StockMatch[]>([]);
  const [sortKey, setSortKey] = useState<StockSortKey>("score");
  const [isLoadingStrategies, setIsLoadingStrategies] = useState(true);
  const [isLoadingStocks, setIsLoadingStocks] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    apiClient
      .getStrategies({ ...defaultFilters, sort: "popularity" })
      .then((response) => {
        if (isActive) {
          setStrategyUniverseCount(response.total);
        }
      })
      .catch(() => {
        if (isActive) {
          setStrategyUniverseCount(0);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    apiClient
      .getStrategies({ ...filters, sort: "popularity" })
      .then((response) => {
        if (!isActive) {
          return;
        }

        setStrategies(response.items);
        setStrategyTotal(response.total);
        setError(null);

        if (
          response.items.length > 0 &&
          !response.items.some((strategy) => strategy.id === selectedId)
        ) {
          setSelectedId(response.items[0].id);
        }
      })
      .catch((caughtError: Error) => {
        if (isActive) {
          setError(caughtError.message);
          setStrategies([]);
          setStrategyTotal(0);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingStrategies(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [filters, selectedId]);

  useEffect(() => {
    let isActive = true;

    apiClient
      .getStrategy(selectedId)
      .then((response) => {
        if (isActive) {
          setSelectedStrategy(response.strategy);
        }
      })
      .catch((caughtError: Error) => {
        if (isActive) {
          setError(caughtError.message);
          setSelectedStrategy(null);
        }
      });

    return () => {
      isActive = false;
    };
  }, [selectedId]);

  useEffect(() => {
    let isActive = true;

    apiClient
      .getStrategyStocks(selectedId, { sort: sortKey, direction: "desc" })
      .then((response) => {
        if (isActive) {
          setSelectedStocks(response.items);
        }
      })
      .catch((caughtError: Error) => {
        if (isActive) {
          setError(caughtError.message);
          setSelectedStocks([]);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingStocks(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [selectedId, sortKey]);

  const featuredStrategies = strategies.filter((strategy) => strategy.isFeatured);
  const activeFilterCount = Object.entries(filters).filter(
    ([key, value]) => key !== "search" && value !== "all",
  ).length;

  return (
    <main className="app-shell">
      <Header />

      <section className="hero-section">
        <div className="hero-copy">
          <h1>
            Find stocks through <i>curated</i> screening strategies.
          </h1>
          <p>
            A frontend-ready screener experience with documented mock contracts,
            strategy filters, performance visuals, and stock result tables.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#strategies">
              Explore strategies
              <ChevronRight size={18} />
            </a>
            <a className="ghost-button" href="/docs/api-contract.md">
              Backend contract
            </a>
          </div>
        </div>

        <div className="hero-visual" aria-label="Market overview">
          <div className="orbital-field">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="pulse-core">
              <Sparkles size={28} />
              <strong>{strategyUniverseCount}</strong>
              <span>strategies</span>
            </div>
          </div>

          <div className="market-panel">
            <div>
              <span>Nifty 50</span>
              <strong>22,642.8</strong>
              <em className="positive">+0.72%</em>
            </div>
            <div>
              <span>Strategies live</span>
              <strong>{strategyUniverseCount}</strong>
              <em>Mock data</em>
            </div>
            <div>
              <span>Last sync</span>
              <strong>09:15</strong>
              <em>29 Apr 2026</em>
            </div>
          </div>
        </div>
      </section>

      <section className="workspace-grid" id="strategies">
        <aside className="filters-panel" aria-label="Strategy filters">
          <div className="panel-title">
            <Filter size={18} />
            <span>Filters</span>
            {activeFilterCount > 0 && <strong>{activeFilterCount}</strong>}
          </div>

          <label className="search-field">
            <Search size={18} />
            <input
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value,
                }))
              }
              placeholder="Search strategies, tags, rules"
            />
          </label>

          <FilterSelect
            label="Strategy type"
            value={filters.type}
            options={strategyTypes}
            getLabel={(value) => (value === "all" ? "All types" : value)}
            onChange={(value) =>
              setFilters((current) => ({
                ...current,
                type: value as ScreenerFilters["type"],
              }))
            }
          />

          <FilterSelect
            label="Risk"
            value={filters.risk}
            options={riskOptions}
            getLabel={(value) =>
              value === "all" ? "All risk levels" : riskLabel[value]
            }
            onChange={(value) =>
              setFilters((current) => ({
                ...current,
                risk: value as ScreenerFilters["risk"],
              }))
            }
          />

          <FilterSelect
            label="Time horizon"
            value={filters.timeHorizon}
            options={horizonOptions}
            getLabel={(value) =>
              value === "all" ? "All horizons" : timeHorizonLabel[value]
            }
            onChange={(value) =>
              setFilters((current) => ({
                ...current,
                timeHorizon: value as ScreenerFilters["timeHorizon"],
              }))
            }
          />

          <div className="filter-group">
            <span className="filter-label">Market cap</span>
            <div className="segmented-control">
              {(["all", "large", "mid", "small", "micro"] as const).map((value) => (
                <button
                  key={value}
                  className={filters.marketCap === value ? "active" : ""}
                  onClick={() =>
                    setFilters((current) => ({ ...current, marketCap: value }))
                  }
                  type="button"
                >
                  {value === "all" ? "All" : value}
                </button>
              ))}
            </div>
          </div>

          <button
            className="secondary-button"
            onClick={() => setFilters(defaultFilters)}
            type="button"
          >
            <SlidersHorizontal size={16} />
            Reset filters
          </button>

        </aside>

        <section className="main-column">
          <div className="section-heading">
            <div>
              <span>Explore</span>
              <h2>Strategies</h2>
            </div>
            <p>{strategyTotal} matching strategies</p>
          </div>

          {error ? (
            <EmptyState title="Could not load strategies" message={error} />
          ) : isLoadingStrategies ? (
            <EmptyState title="Loading strategies" message="Fetching screener strategies." />
          ) : strategies.length > 0 ? (
            <div className="strategy-grid">
              {strategies.map((strategy) => (
                <StrategyCard
                  key={strategy.id}
                  strategy={strategy}
                  isSelected={strategy.id === selectedId}
                  onSelect={() => setSelectedId(strategy.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState title="No strategies found" message="Adjust the filters or search for another strategy theme." />
          )}

          <div className="section-heading compact-heading">
            <div>
              <span>Featured</span>
              <h2>High-signal strategy sets</h2>
            </div>
          </div>

          <div className="featured-row">
            {featuredStrategies.map((strategy) => (
              <button
                className="featured-pill"
                key={strategy.id}
                onClick={() => setSelectedId(strategy.id)}
                type="button"
              >
                <Star size={16} />
                <span>{strategy.name}</span>
                <strong>{formatPercent(strategy.metrics.return1Y)}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="detail-panel" aria-label="Strategy details">
          {selectedStrategy ? (
            <StrategyDetailPanel strategy={selectedStrategy} />
          ) : (
            <EmptyState title="No strategy selected" message="Select a strategy to inspect its rules." />
          )}
        </section>
      </section>

      <section className="results-section" id="results">
        <div className="section-heading">
          <div>
            <span>Current matches</span>
            <h2>{selectedStrategy?.name ?? "Strategy results"}</h2>
          </div>
          <div className="table-actions">
            <button className="secondary-button" type="button">
              <Download size={16} />
              Export
            </button>
            <label>
              <ArrowDownUp size={16} />
              <select
                value={sortKey}
                onChange={(event) =>
                  setSortKey(event.target.value as StockSortKey)
                }
              >
                <option value="score">Score</option>
                <option value="marketCap">Market cap</option>
                <option value="roce">ROCE</option>
              </select>
            </label>
          </div>
        </div>

        {isLoadingStocks ? (
          <EmptyState title="Loading stocks" message="Fetching matching stock results." />
        ) : (
          <StockTable stocks={selectedStocks} />
        )}
      </section>
    </main>
  );
}

function Header() {
  return (
    <header className="top-bar">
      <div className="brand-mark">
        <span>T</span>
        <div>
          <strong>TMA Screener</strong>
          <em>Frontend prototype</em>
        </div>
      </div>

      <nav aria-label="Primary navigation">
        <a href="#strategies">Explore</a>
        <a href="#results">Results</a>
        <a href="/docs/frontend-brief.md">Docs</a>
      </nav>

      <button className="icon-button" aria-label="Open alerts" type="button">
        <Bell size={18} />
      </button>
    </header>
  );
}

type FilterSelectProps<T extends string> = {
  label: string;
  value: T;
  options: T[];
  getLabel: (value: T) => string;
  onChange: (value: T) => void;
};

function FilterSelect<T extends string>({
  label,
  value,
  options,
  getLabel,
  onChange,
}: FilterSelectProps<T>) {
  return (
    <label className="filter-group">
      <span className="filter-label">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {getLabel(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

type StrategyCardProps = {
  strategy: StrategySummary;
  isSelected: boolean;
  onSelect: () => void;
};

function StrategyCard({ strategy, isSelected, onSelect }: StrategyCardProps) {
  return (
    <button
      className={`strategy-card ${isSelected ? "selected" : ""}`}
      onClick={onSelect}
      type="button"
    >
      <div className="card-topline">
        <span className={`risk-badge ${strategy.risk}`}>
          {riskLabel[strategy.risk]} risk
        </span>
        <span>{timeHorizonLabel[strategy.timeHorizon]}</span>
      </div>

      <h3>{strategy.name}</h3>
      <p>{strategy.description}</p>

      <div className="tag-row">
        {strategy.tags.slice(0, 3).map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>

      <div className="metric-row">
        <div>
          <span>1Y return</span>
          <strong>{formatPercent(strategy.metrics.return1Y)}</strong>
        </div>
        <div>
          <span>Stocks</span>
          <strong>{strategy.matchedStocksCount}</strong>
        </div>
        <div>
          <span>Drawdown</span>
          <strong>{strategy.metrics.maxDrawdown.toFixed(1)}%</strong>
        </div>
      </div>

      <div className="card-footer">
        <span>Updated {formatDate(strategy.lastUpdated)}</span>
        <ChevronRight size={18} />
      </div>
    </button>
  );
}

function StrategyDetailPanel({ strategy }: { strategy: StrategyDetail }) {
  return (
    <div className="detail-content">
      <div className="detail-title">
        <span className="type-badge">{strategy.type}</span>
        <h2>{strategy.name}</h2>
        <p>{strategy.logicSummary}</p>
      </div>

      <div className="detail-stats">
        <MetricTile
          icon={<TrendingUp size={18} />}
          label="CAGR"
          value={formatPercent(strategy.metrics.cagr)}
        />
        <MetricTile
          icon={<TrendingDown size={18} />}
          label="Max drawdown"
          value={`${strategy.metrics.maxDrawdown.toFixed(1)}%`}
        />
        <MetricTile
          icon={<ShieldCheck size={18} />}
          label="Win rate"
          value={`${strategy.metrics.winRate.toFixed(1)}%`}
        />
      </div>

      <div className="chart-block">
        <div className="mini-heading">
          <LineChart size={18} />
          <span>Backtest curve</span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={strategy.performanceSeries}>
            <defs>
              <linearGradient id="strategyFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#d9e2de" strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={(value) =>
                new Intl.DateTimeFormat("en-IN", { month: "short" }).format(
                  new Date(value),
                )
              }
              tickLine={false}
              axisLine={false}
            />
            <YAxis hide domain={["dataMin - 10", "dataMax + 10"]} />
            <Tooltip
              formatter={(value) => [Number(value).toFixed(0), "Value"]}
              labelFormatter={(value) => formatDate(String(value))}
            />
            <Area
              type="monotone"
              dataKey="strategyValue"
              stroke="#0f766e"
              fill="url(#strategyFill)"
              strokeWidth={3}
            />
            <Area
              type="monotone"
              dataKey="benchmarkValue"
              stroke="#64748b"
              fill="transparent"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="rules-block">
        <div className="mini-heading">
          <BarChart3 size={18} />
          <span>Screening rules</span>
        </div>
        {strategy.rules.map((rule) => (
          <div className="rule-item" key={rule.label}>
            <strong>{rule.label}</strong>
            <p>{rule.description}</p>
            <code>
              {rule.metric} {rule.operator}{" "}
              {Array.isArray(rule.value) ? rule.value.join(" to ") : rule.value}
            </code>
          </div>
        ))}
      </div>

      <div className="risk-note">
        <CircleAlert size={18} />
        <p>{strategy.disclosure}</p>
      </div>
    </div>
  );
}

function MetricTile({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="metric-tile">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function StockTable({ stocks }: { stocks: StockMatch[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Stock</th>
            <th>Sector</th>
            <th>Price</th>
            <th>Market cap</th>
            <th>P/E</th>
            <th>ROCE</th>
            <th>Growth</th>
            <th>Score</th>
          </tr>
        </thead>
        <tbody>
          {stocks.map((stock) => (
            <tr key={stock.id}>
              <td>
                <strong>{stock.symbol}</strong>
                <span>{stock.companyName}</span>
              </td>
              <td>{stock.sector}</td>
              <td>
                {formatCurrency(stock.price)}
                <em className={stock.changePercent >= 0 ? "positive" : "negative"}>
                  {formatPercent(stock.changePercent)}
                </em>
              </td>
              <td>{formatCompactCurrency(stock.marketCap * 10000000)}</td>
              <td>{stock.pe.toFixed(1)}</td>
              <td>{stock.roce.toFixed(1)}%</td>
              <td>{stock.profitGrowth.toFixed(1)}%</td>
              <td>
                <span className="score-pill">{stock.score}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="empty-state">
      <Search size={28} />
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}

export default App;
