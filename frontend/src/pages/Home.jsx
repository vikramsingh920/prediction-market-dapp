import { useState } from "react";
import { RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { useMarkets } from "../hooks/useMarkets.js";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import MarketCard from "../components/MarketCard.jsx";
import StatCards from "../components/StatCards.jsx";
import Button from "../components/ui/Button.jsx";
import { MarketCardSkeleton } from "../components/ui/Skeleton.jsx";
import { cn } from "../utils/cn";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "closed", label: "Closed" },
  { id: "resolved", label: "Resolved" },
];

export default function Home() {
  const { markets, loading, error, refresh } = useMarkets();
  const { account, connect, isConnecting, hasMetaMask } = useWeb3();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  const now = Date.now() / 1000;

  const filtered = markets.filter((m) => {
    const matchesSearch =
      !search ||
      m.question.toLowerCase().includes(search.toLowerCase()) ||
      m.optionA.toLowerCase().includes(search.toLowerCase()) ||
      m.optionB.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "live" && !m.isResolved && now < m.deadline) ||
      (filter === "closed" && !m.isResolved && now >= m.deadline) ||
      (filter === "resolved" && m.isResolved);

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Hero */}
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          Prediction{" "}
          <span className="bg-gradient-to-r from-accent-500 to-sideA-500 bg-clip-text text-transparent">
            Markets
          </span>
        </h1>
        <p className="mt-2 text-base-200 max-w-xl text-sm sm:text-base">
          Bet ETH on binary outcomes. Trustlessly settled on-chain with no
          middlemen.
        </p>

        {!account && (
          <div className="mt-5 inline-flex">
            <Button
              variant="primary"
              size="lg"
              loading={isConnecting}
              onClick={connect}
              disabled={!hasMetaMask}
            >
              {!hasMetaMask
                ? "Install MetaMask to get started"
                : "Connect wallet to start betting"}
            </Button>
          </div>
        )}
      </div>

      
      {markets.length > 0 && !loading && (
        <div className="mb-8">
          <StatCards markets={markets} />
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
     
        <div className="relative flex-1 max-w-sm">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-base-200 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search markets…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9 w-full"
            aria-label="Search markets"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Filter pills */}
          <div className="flex rounded-xl bg-base-50 dark:bg-base-900 p-1 gap-0.5">
            {FILTERS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  filter === id
                    ? "bg-white text-base-900 shadow-card dark:bg-base-800 dark:text-base-50"
                    : "text-base-200 hover:text-base-900 dark:hover:text-base-50"
                )}
                aria-pressed={filter === id}
              >
                {label}
              </button>
            ))}
          </div>

   
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            leftIcon={
              <RefreshCw
                size={14}
                className={cn(refreshing && "animate-spin")}
              />
            }
            aria-label="Refresh markets"
          >
            <span className="sr-only sm:not-sr-only">Refresh</span>
          </Button>
        </div>
      </div>


      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 p-5 text-center text-sm text-red-700 dark:text-red-400 mb-6">
          {error?.message?.includes("0x0000")
            ? "Contract not deployed yet. Deploy the contract and update address.json."
            : `Failed to load markets: ${error.message}`}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <MarketCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-base-100 dark:bg-base-800">
            <SlidersHorizontal size={28} className="text-base-200" />
          </div>
          <div>
            <p className="font-display font-semibold">
              {markets.length === 0
                ? "No markets yet"
                : "No markets match your filter"}
            </p>
            <p className="text-sm text-base-200 mt-1">
              {markets.length === 0
                ? "The admin can create the first prediction market."
                : "Try adjusting your search or filter."}
            </p>
          </div>
          {(filter !== "all" || search) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => { setFilter("all"); setSearch(""); }}
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((market) => (
            <MarketCard key={market.id} market={market} />
          ))}
        </div>
      )}
    </main>
  );
}
