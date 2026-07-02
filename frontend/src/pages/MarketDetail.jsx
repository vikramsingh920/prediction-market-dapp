import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import {
  ArrowLeft,
  Twitter,
  ExternalLink,
  Coins,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import { useIsAdmin } from "../hooks/useIsAdmin.js";
import Button from "../components/ui/Button.jsx";
import Badge from "../components/ui/Badge.jsx";
import OddsBar from "../components/OddsBar.jsx";
import CountdownTimer from "../components/CountdownTimer.jsx";
import MediaDisplay from "../components/MediaDisplay.jsx";
import UserBetInfo from "../components/UserBetInfo.jsx";
import ClaimRewardButton from "../components/ClaimRewardButton.jsx";
import BetModal from "../components/BetModal.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import { formatEth, formatDate } from "../utils/format";
import { DEPLOYED_FRONTEND_URL } from "../utils/constants";
import { cn } from "../utils/cn";
import toast from "react-hot-toast";

function InfoRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-base-100 dark:border-base-800 last:border-0">
      <span className="text-sm text-base-200 flex-shrink-0">{label}</span>
      <span className="text-sm font-medium text-right">{children}</span>
    </div>
  );
}

function AdminResolveInline({ market, contract, onSuccess }) {
  const [winner, setWinner] = useState(1);
  const [loading, setLoading] = useState(false);

  async function handleResolve() {
    try {
      setLoading(true);
      const tx = await contract.resolveMarket(market.id, winner);
      toast.loading("Resolving…", { id: tx.hash });
      await tx.wait();
      toast.success("Market resolved!", { id: tx.hash });
      onSuccess?.();
    } catch (err) {
      toast.error(err?.reason || err?.shortMessage || err?.message || "Failed to resolve");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-4 border-l-4 border-accent-500">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent-500 mb-3">
        Admin · Resolve Market
      </p>
      <div className="flex gap-2 mb-3">
        {[
          { side: 1, label: market.optionA, color: "sideA" },
          { side: 2, label: market.optionB, color: "sideB" },
        ].map(({ side, label, color }) => (
          <button
            key={side}
            onClick={() => setWinner(side)}
            className={cn(
              "flex-1 rounded-xl border-2 py-2 text-sm font-semibold transition-all",
              winner === side
                ? color === "sideA"
                  ? "border-sideA-500 bg-sideA-50 text-sideA-700 dark:bg-sideA-500/10 dark:text-sideA-500"
                  : "border-sideB-500 bg-sideB-50 text-sideB-700 dark:bg-sideB-500/10 dark:text-sideB-500"
                : "border-base-100 dark:border-base-800"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <Button
        variant="primary"
        loading={loading}
        onClick={handleResolve}
        className="w-full"
      >
        Declare Winner
      </Button>
    </div>
  );
}

export default function MarketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { readOnlyContract, contract, account } = useWeb3();
  const { isAdmin } = useIsAdmin();

  const [market, setMarket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [betModalOpen, setBetModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const marketId = parseInt(id, 10);

  const fetchMarket = useCallback(async () => {
    if (!readOnlyContract || isNaN(marketId)) return;
    try {
      setError(null);
      const info = await readOnlyContract.getMarketInfo(marketId);
      setMarket({
        id: marketId,
        question: info.question,
        optionA: info.optionA,
        optionB: info.optionB,
        imageURL: info.imageURL,
        videoURL: info.videoURL,
        deadline: Number(info.deadline),
        isResolved: info.isResolved,
        winningSide: Number(info.winningSide),
        totalBetsA: info.totalBetsA,
        totalBetsB: info.totalBetsB,
      });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [readOnlyContract, marketId]);

  useEffect(() => {
    fetchMarket();
  }, [fetchMarket]);

  async function handleRefresh() {
    setRefreshing(true);
    await fetchMarket();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Skeleton className="h-6 w-32 mb-6" />
        <Skeleton className="h-48 w-full mb-4" />
        <Skeleton className="h-8 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-6" />
        <Skeleton className="h-24 w-full mb-4" />
      </main>
    );
  }

  if (error || !market) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 text-center">
        <p className="text-base-200 mb-4">
          {error?.message?.includes("InvalidMarketId")
            ? `Market #${marketId} does not exist.`
            : "Failed to load market."}
        </p>
        <Button variant="secondary" onClick={() => navigate("/")}>
          Back to markets
        </Button>
      </main>
    );
  }

  const totalPool =
    parseFloat(ethers.formatEther(market.totalBetsA ?? 0n)) +
    parseFloat(ethers.formatEther(market.totalBetsB ?? 0n));
  const hasExpired = Date.now() / 1000 > market.deadline;
  const bettingOpen = !market.isResolved && !hasExpired;

  const twitterText = encodeURIComponent(
    `I just placed a prediction on "${market.question}" using this decentralized prediction market! ${DEPLOYED_FRONTEND_URL}/market/${market.id}`
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
     =
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-base-200 hover:text-base-900 dark:hover:text-base-50 mb-6 transition-colors"
        aria-label="Back to all markets"
      >
        <ArrowLeft size={16} />
        All markets
      </Link>

      <div className="flex flex-col gap-5">
    
        <MediaDisplay
          imageURL={market.imageURL}
          videoURL={market.videoURL}
          question={market.question}
        />

       
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs text-base-200 font-mono">#{market.id}</span>
              {market.isResolved ? (
                <Badge variant="success" dot>Resolved</Badge>
              ) : hasExpired ? (
                <Badge variant="warning" dot>Awaiting resolution</Badge>
              ) : (
                <Badge variant="accent" dot>Live</Badge>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
              {market.question}
            </h1>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={handleRefresh}
              className="btn-ghost rounded-lg p-2 text-base-200"
              aria-label="Refresh"
            >
              <RefreshCw
                size={16}
                className={cn(refreshing && "animate-spin")}
              />
            </button>
            <a
              href={`https://twitter.com/intent/tweet?text=${twitterText}`}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost rounded-lg p-2 text-sky-500"
              aria-label="Share on Twitter"
            >
              <Twitter size={16} />
            </a>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-accent-500" />
            <span className="text-sm font-semibold">Market Odds</span>
          </div>
          <OddsBar
            totalBetsA={market.totalBetsA}
            totalBetsB={market.totalBetsB}
            optionA={market.optionA}
            optionB={market.optionB}
          />
        </div>
        {!market.isResolved && (
          <div className="card p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-base-200 font-semibold uppercase tracking-wider mb-1">
                {hasExpired ? "Betting closed" : "Closes in"}
              </p>
              {!hasExpired && (
                <CountdownTimer deadlineSeconds={market.deadline} />
              )}
              {hasExpired && (
                <p className="text-sm font-semibold text-base-200">
                  {formatDate(market.deadline)}
                </p>
              )}
            </div>
            {bettingOpen && account && (
              <Button
                variant="primary"
                onClick={() => setBetModalOpen(true)}
                leftIcon={<Coins size={16} />}
              >
                Place Bet
              </Button>
            )}
            {bettingOpen && !account && (
              <p className="text-xs text-base-200">Connect wallet to bet</p>
            )}
          </div>
        )}

        {market.isResolved && (
          <div
            className={cn(
              "card p-5 flex items-center gap-3",
              market.winningSide === 1
                ? "border-sideA-500/40 bg-sideA-50 dark:bg-sideA-500/5"
                : "border-sideB-500/40 bg-sideB-50 dark:bg-sideB-500/5"
            )}
          >
            <div
              className={cn(
                "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold",
                market.winningSide === 1
                  ? "bg-sideA-500"
                  : "bg-sideB-500"
              )}
            >
              ✓
            </div>
            <div>
              <p className="text-xs text-base-200 font-semibold uppercase tracking-wider">
                Winning outcome
              </p>
              <p className="font-display text-lg font-bold">
                {market.winningSide === 1 ? market.optionA : market.optionB}
              </p>
            </div>
          </div>
        )}

        <UserBetInfo market={market} />
        <ClaimRewardButton market={market} onSuccess={handleRefresh} />
              {isAdmin && !market.isResolved && (
          <AdminResolveInline
            market={market}
            contract={contract}
            onSuccess={handleRefresh}
          />
        )}
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-base-200 mb-2">
            Market Info
          </p>
          <InfoRow label="Deadline">{formatDate(market.deadline)}</InfoRow>
          <InfoRow label="Total volume">
            {formatEth(totalPool)} ETH
          </InfoRow>
          <InfoRow label={`Pool A (${market.optionA})`}>
            {formatEth(parseFloat(ethers.formatEther(market.totalBetsA ?? 0n)))} ETH
          </InfoRow>
          <InfoRow label={`Pool B (${market.optionB})`}>
            {formatEth(parseFloat(ethers.formatEther(market.totalBetsB ?? 0n)))} ETH
          </InfoRow>
          <InfoRow label="Status">
            {market.isResolved ? "Resolved" : hasExpired ? "Closed" : "Open"}
          </InfoRow>
          <InfoRow label="Market ID">
            <span className="font-mono">#{market.id}</span>
          </InfoRow>
        </div>
      </div>

      <BetModal
        open={betModalOpen}
        onClose={() => setBetModalOpen(false)}
        market={market}
        onSuccess={handleRefresh}
      />
    </main>
  );
}
