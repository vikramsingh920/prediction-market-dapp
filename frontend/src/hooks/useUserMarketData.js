import { useCallback, useEffect, useState } from "react";
import { useWeb3 } from "./useWeb3.jsx";

export function useUserMarketData(marketId) {
  const { readOnlyContract, account } = useWeb3();
  const [data, setData] = useState({
    betA: 0n,
    betB: 0n,
    claimed: false,
    claimableReward: 0n,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!readOnlyContract || !account || marketId === undefined) {
      setData({ betA: 0n, betB: 0n, claimed: false, claimableReward: 0n });
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [userBets, claimableReward] = await Promise.all([
        readOnlyContract.getUserBets(marketId, account),
        readOnlyContract.getClaimableReward(marketId, account),
      ]);
      setData({
        betA: userBets.betA,
        betB: userBets.betB,
        claimed: userBets.claimed,
        claimableReward,
      });
    } catch {
      setData({ betA: 0n, betB: 0n, claimed: false, claimableReward: 0n });
    } finally {
      setLoading(false);
    }
  }, [readOnlyContract, account, marketId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...data, loading, refresh };
}
