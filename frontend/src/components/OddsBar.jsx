import { formatEth, getOddsPercent } from "../utils/format";
import { ethers } from "ethers";

export default function OddsBar({ totalBetsA, totalBetsB, optionA, optionB }) {
  const pctA = getOddsPercent(totalBetsA ?? 0n, totalBetsB ?? 0n);
  const pctB = 100 - pctA;

  const poolA = parseFloat(ethers.formatEther(totalBetsA ?? 0n));
  const poolB = parseFloat(ethers.formatEther(totalBetsB ?? 0n));

  return (
    <div className="flex flex-col gap-2">
    
      <div
        className="flex h-2 w-full overflow-hidden rounded-full bg-sideB-500"
        role="meter"
        aria-label={`${optionA}: ${pctA}%, ${optionB}: ${pctB}%`}
        aria-valuenow={pctA}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-sideA-500 transition-all duration-500"
          style={{ width: `${pctA}%` }}
        />
      </div>


      <div className="flex justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sideA-500 flex-shrink-0" />
          <span className="font-medium truncate max-w-[100px]">{optionA}</span>
          <span className="text-sideA-700 dark:text-sideA-500 font-semibold">
            {pctA}%
          </span>
          <span className="text-base-200">({formatEth(poolA)} ETH)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-base-200">({formatEth(poolB)} ETH)</span>
          <span className="text-sideB-700 dark:text-sideB-500 font-semibold">
            {pctB}%
          </span>
          <span className="font-medium truncate max-w-[100px]">{optionB}</span>
          <span className="h-2 w-2 rounded-full bg-sideB-500 flex-shrink-0" />
        </div>
      </div>
    </div>
  );
}
