import { Link } from "react-router-dom";
import { ethers } from "ethers";
import { Trophy, Clock, Twitter } from "lucide-react";
import Badge from "./ui/Badge.jsx";
import OddsBar from "./OddsBar.jsx";
import CountdownTimer from "./CountdownTimer.jsx";
import MediaDisplay from "./MediaDisplay.jsx";
import { formatEth, formatDate } from "../utils/format";
import { DEPLOYED_FRONTEND_URL } from "../utils/constants";
import { cn } from "../utils/cn";

function TwitterShareButton({ market }) {
  const text = encodeURIComponent(
    `I just placed a prediction on "${market.question}" using this decentralized prediction market! ${DEPLOYED_FRONTEND_URL}/market/${market.id}`
  );
  const url = `https://twitter.com/intent/tweet?text=${text}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-sky-600 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-500/10 transition-colors"
      aria-label="Share on Twitter"
      onClick={(e) => e.stopPropagation()}
    >
      <Twitter size={13} />
      Share
    </a>
  );
}

function WinnerBanner({ winningSide, optionA, optionB }) {
  const label = winningSide === 1 ? optionA : optionB;
  const isA = winningSide === 1;
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold",
        isA
          ? "bg-sideA-50 text-sideA-700 dark:bg-sideA-500/10 dark:text-sideA-500"
          : "bg-sideB-50 text-sideB-700 dark:bg-sideB-500/10 dark:text-sideB-500"
      )}
    >
      <Trophy size={14} />
      <span>Winner: {label}</span>
    </div>
  );
}

export default function MarketCard({ market }) {
  const totalPool =
    parseFloat(ethers.formatEther(market.totalBetsA ?? 0n)) +
    parseFloat(ethers.formatEther(market.totalBetsB ?? 0n));

  const hasExpired = Date.now() / 1000 > market.deadline;

  return (
    <Link
      to={`/market/${market.id}`}
      className="card flex flex-col gap-4 p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer animate-fade-in focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:outline-none"
      aria-label={`View market: ${market.question}`}
    >
      {/* Media */}
      <MediaDisplay
        imageURL={market.imageURL}
        videoURL={market.videoURL}
        question={market.question}
      />

      {/* Status badges */}
      <div className="flex items-center gap-2 flex-wrap">
        {market.isResolved ? (
          <Badge variant="success" dot>Resolved</Badge>
        ) : hasExpired ? (
          <Badge variant="warning" dot>Awaiting resolution</Badge>
        ) : (
          <Badge variant="accent" dot>Live</Badge>
        )}
        <span className="text-xs text-base-200">#{market.id}</span>
      </div>

    =
      <h3 className="font-display text-base font-semibold leading-snug line-clamp-2">
        {market.question}
      </h3>

      
      {market.isResolved ? (
        <WinnerBanner
          winningSide={market.winningSide}
          optionA={market.optionA}
          optionB={market.optionB}
        />
      ) : (
        <OddsBar
          totalBetsA={market.totalBetsA}
          totalBetsB={market.totalBetsB}
          optionA={market.optionA}
          optionB={market.optionB}
        />
      )}

  
      <div className="flex items-center justify-between border-t border-base-100 pt-3 dark:border-base-800">
    
        <div className="flex flex-col">
          <span className="text-xs text-base-200">Total pot</span>
          <span className="font-mono text-sm font-semibold">
            {formatEth(totalPool)} ETH
          </span>
        </div>

  
        {!market.isResolved && !hasExpired ? (
          <CountdownTimer deadlineSeconds={market.deadline} />
        ) : (
          <div className="flex items-center gap-1 text-xs text-base-200">
            <Clock size={12} />
            {formatDate(market.deadline)}
          </div>
        )}

        <TwitterShareButton market={market} />
      </div>
    </Link>
  );
}
