import { ethers } from "ethers";
import { Wallet } from "lucide-react";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import { useUserMarketData } from "../hooks/useUserMarketData.js";
import { formatEth } from "../utils/format";
import Skeleton from "./ui/Skeleton.jsx";

export default function UserBetInfo({ market }) {
  const { account } = useWeb3();
  const { betA, betB, loading } = useUserMarketData(market.id);

  if (!account) return null;

  if (loading) {
    return <Skeleton className="h-16 w-full" />;
  }

  const hasBetA = betA > 0n;
  const hasBetB = betB > 0n;

  if (!hasBetA && !hasBetB) return null;

  return (
    <div className="rounded-xl border border-base-100 dark:border-base-800 bg-base-50 dark:bg-base-900 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Wallet size={14} className="text-base-200" />
        <span className="text-xs font-semibold uppercase tracking-wider text-base-200">
          Your bets
        </span>
      </div>
      <div className="flex gap-4">
        {hasBetA && (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-sideA-700 dark:text-sideA-500 font-semibold">
              {market.optionA}
            </span>
            <span className="font-mono text-sm font-bold">
              {formatEth(parseFloat(ethers.formatEther(betA)))} ETH
            </span>
          </div>
        )}
        {hasBetA && hasBetB && (
          <div className="border-l border-base-200 dark:border-base-800" />
        )}
        {hasBetB && (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-sideB-700 dark:text-sideB-500 font-semibold">
              {market.optionB}
            </span>
            <span className="font-mono text-sm font-bold">
              {formatEth(parseFloat(ethers.formatEther(betB)))} ETH
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
