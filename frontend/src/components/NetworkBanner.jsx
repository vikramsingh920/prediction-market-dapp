import { AlertTriangle } from "lucide-react";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import Button from "./ui/Button.jsx";
import { HARDHAT_CHAIN_ID_DEC } from "../utils/constants";

export default function NetworkBanner() {
  const { account, chainId, switchToHardhat } = useWeb3();

  if (!account) return null;
  if (chainId === HARDHAT_CHAIN_ID_DEC) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10 px-4 py-3">
        <div className="flex items-center gap-2 flex-1">
          <AlertTriangle
            size={16}
            className="text-amber-600 dark:text-amber-400 flex-shrink-0"
          />
          <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
            Wrong network detected. This app runs on{" "}
            <strong>Hardhat Local</strong> (Chain ID 31337).
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={switchToHardhat}>
          Switch to Hardhat Local
        </Button>
      </div>
    </div>
  );
}
