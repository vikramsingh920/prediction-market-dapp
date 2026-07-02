import { useState } from "react";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import { Trophy, CheckCircle } from "lucide-react";
import Button from "./ui/Button.jsx";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import { useUserMarketData } from "../hooks/useUserMarketData.js";
import { formatEth } from "../utils/format";

export default function ClaimRewardButton({ market, onSuccess }) {
  const { contract, account } = useWeb3();
  const { claimableReward, claimed, loading, refresh } = useUserMarketData(market.id);
  const [claiming, setClaiming] = useState(false);

  if (!account || !market.isResolved) return null;

 
  const userBetA = BigInt(0); 
  const rewardFormatted = formatEth(
    parseFloat(ethers.formatEther(claimableReward ?? 0n))
  );

  async function handleClaim() {
    if (!contract) {
      toast.error("Contract not loaded");
      return;
    }
    try {
      setClaiming(true);
      const tx = await contract.claimReward(market.id);
      toast.loading("Claiming reward…", { id: tx.hash });
      await tx.wait();
      toast.success(`Claimed ${rewardFormatted} ETH!`, { id: tx.hash });
      refresh();
      onSuccess?.();
    } catch (err) {
      toast.error(err?.reason || err?.shortMessage || err?.message || "Claim failed");
    } finally {
      setClaiming(false);
    }
  }

  if (loading) return null;

  if (claimed) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-sideA-50 dark:bg-sideA-500/10 px-4 py-3 text-sm font-semibold text-sideA-700 dark:text-sideA-500">
        <CheckCircle size={16} />
        Reward claimed — {rewardFormatted} ETH
      </div>
    );
  }

  if (!claimableReward || claimableReward === 0n) return null;

  return (
    <Button
      variant="primary"
      loading={claiming}
      onClick={handleClaim}
      leftIcon={<Trophy size={16} />}
      className="w-full from-sideA-500 to-sideA-700 shadow-none hover:from-sideA-500 hover:to-sideA-700"
    >
      Claim {rewardFormatted} ETH Reward
    </Button>
  );
}
