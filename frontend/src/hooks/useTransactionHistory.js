import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "prediction-market-tx-history";
const MAX_HISTORY = 50;

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
  
  }
}

export function useTransactionHistory() {
  const [history, setHistory] = useState(load);

  useEffect(() => {
    save(history);
  }, [history]);

  const addTx = useCallback(({ hash, type, description }) => {
    setHistory((prev) => {
      const entry = {
        hash,
        type,
        description,
        timestamp: Date.now(),
        status: "pending",
      };
      return [entry, ...prev].slice(0, MAX_HISTORY);
    });
  }, []);

  const confirmTx = useCallback((hash, status = "confirmed") => {
    setHistory((prev) =>
      prev.map((tx) => (tx.hash === hash ? { ...tx, status } : tx))
    );
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  return { history, addTx, confirmTx, clearHistory };
}
