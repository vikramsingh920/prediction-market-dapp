import { useEffect, useState } from "react";
import { getCountdownParts } from "../utils/format";
export function useCountdown(deadlineSeconds) {
  const [parts, setParts] = useState(() =>
    getCountdownParts(deadlineSeconds ?? 0)
  );

  useEffect(() => {
    if (!deadlineSeconds) return undefined;

    setParts(getCountdownParts(deadlineSeconds));

    const id = setInterval(() => {
      const next = getCountdownParts(deadlineSeconds);
      setParts(next);
      if (next.expired) clearInterval(id);
    }, 1000);

    return () => clearInterval(id);
  }, [deadlineSeconds]);

  return parts;
}
