import { Clock, ExternalLink, Trash2, CheckCircle2, Loader } from "lucide-react";
import { useTransactionHistory } from "../hooks/useTransactionHistory.js";
import Button from "../components/ui/Button.jsx";
import Badge from "../components/ui/Badge.jsx";
import { cn } from "../utils/cn";

function TxRow({ tx }) {
  const date = new Date(tx.timestamp);
  const shortHash = `${tx.hash.slice(0, 10)}…${tx.hash.slice(-6)}`;

  return (
    <div className="flex items-start gap-4 py-4 border-b border-base-100 dark:border-base-800 last:border-0 animate-fade-in">
      <div
        className={cn(
          "mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full",
          tx.status === "confirmed"
            ? "bg-sideA-50 dark:bg-sideA-500/10"
            : tx.status === "failed"
            ? "bg-sideB-50 dark:bg-sideB-500/10"
            : "bg-base-100 dark:bg-base-800"
        )}
      >
        {tx.status === "confirmed" ? (
          <CheckCircle2 size={16} className="text-sideA-500" />
        ) : tx.status === "failed" ? (
          <span className="text-sideB-500 text-sm font-bold">✕</span>
        ) : (
          <Loader size={16} className="text-base-200 animate-spin" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">{tx.description}</p>
        <div className="flex items-center gap-3 mt-1">
          <a
            href={`https://etherscan.io/tx/${tx.hash}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-xs text-accent-500 hover:text-accent-600 flex items-center gap-1"
          >
            {shortHash}
            <ExternalLink size={10} />
          </a>
          <span className="text-xs text-base-200">
            {date.toLocaleString(undefined, {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </span>
        </div>
      </div>

      <Badge
        variant={
          tx.status === "confirmed"
            ? "success"
            : tx.status === "failed"
            ? "danger"
            : "muted"
        }
        dot
        className="flex-shrink-0 mt-0.5"
      >
        {tx.status}
      </Badge>
    </div>
  );
}

export default function History() {
  const { history, clearHistory } = useTransactionHistory();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Transaction History</h1>
          <p className="text-sm text-base-200 mt-1">
            Your recent on-chain interactions, stored locally.
          </p>
        </div>
        {history.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearHistory}
            leftIcon={<Trash2 size={14} />}
            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
          >
            Clear
          </Button>
        )}
      </div>

      <div className="card px-5">
        {history.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-base-100 dark:bg-base-800">
              <Clock size={24} className="text-base-200" />
            </div>
            <p className="font-semibold">No transactions yet</p>
            <p className="text-sm text-base-200">
              Your bets, claims, and admin actions will appear here.
            </p>
          </div>
        ) : (
          history.map((tx) => <TxRow key={tx.hash} tx={tx} />)
        )}
      </div>
    </main>
  );
}
