import { useCallback, useEffect, useState } from "react";
import { useWeb3 } from "./useWeb3.jsx";

export function useMarkets() {
  const { readOnlyContract } = useWeb3();
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!readOnlyContract) {
      setMarkets([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const count = await readOnlyContract.getMarketCount();
      const total = Number(count);

      const results = await Promise.all(
        Array.from({ length: total }, (_, id) =>
          readOnlyContract.getMarketInfo(id)
        )
      );

      const formatted = results.map((info, id) => ({
        id,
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
      }));

      setMarkets(formatted.reverse());
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [readOnlyContract]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { markets, loading, error, refresh };
}
