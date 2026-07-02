import { useEffect, useState } from "react";
import { useWeb3 } from "./useWeb3.jsx";

export function useIsAdmin() {
  const { readOnlyContract, account } = useWeb3();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      if (!readOnlyContract || !account) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const adminAddress = await readOnlyContract.admin();
        if (!cancelled) {
          setIsAdmin(adminAddress.toLowerCase() === account.toLowerCase());
        }
      } catch {
        if (!cancelled) setIsAdmin(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    check();
    return () => {
      cancelled = true;
    };
  }, [readOnlyContract, account]);

  return { isAdmin, loading };
}
