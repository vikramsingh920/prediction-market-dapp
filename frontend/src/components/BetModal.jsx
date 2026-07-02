import { useState } from "react";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import Modal from "./ui/Modal.jsx";
import Button from "./ui/Button.jsx";
import Input from "./ui/Input.jsx";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import { formatEth } from "../utils/format";
import { cn } from "../utils/cn";

const QUICK_AMOUNTS = ["0.001", "0.01", "0.05", "0.1"];

export default function BetModal({ open, onClose, market, onSuccess }) {
  const { contract, account } = useWeb3();
  const [side, setSide] = useState(null); // 1 = A, 2 = B
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [amountError, setAmountError] = useState("");

  function reset() {
    setSide(null);
    setAmount("");
    setAmountError(""); }

  function handleClose() {
    reset();
    onClose(); }

  function validate(val) {
    const num = parseFloat(val);
    if (!val || isNaN(num) || num <= 0) {
      setAmountError("Enter a valid ETH amount greater than 0");
      return false;
    }
    setAmountError("");
    return true;
  }

  async function handleBet() {
    if (!account) {
      toast.error("Connect your wallet first");
      return;
    }
    if (!side) {
      toast.error("Select an option to bet on");
      return;
    }
    if (!validate(amount)) return;
    if (!contract) {
      toast.error("Contract not loaded");
      return;
    }

    try {
      setLoading(true);
      const value = ethers.parseEther(amount);
      const tx = await contract.placeBet(market.id, side, { value });
      toast.loading("Transaction submitted…", { id: tx.hash });
      await tx.wait();
      toast.success(
        `Bet placed! ${formatEth(parseFloat(amount))} ETH on ${side === 1 ? market.optionA : market.optionB}`,
        { id: tx.hash }
      );
      onSuccess?.(tx);
      handleClose();
    } catch (err) {
      const msg =
        err?.reason ||
        err?.shortMessage ||
        err?.message ||
        "Transaction failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  if (!market) return null;

  const totalA = parseFloat(ethers.formatEther(market.totalBetsA ?? 0n));
  const totalB = parseFloat(ethers.formatEther(market.totalBetsB ?? 0n));
  const total = totalA + totalB;

  const estimatedPayout =
    side && parseFloat(amount) > 0
      ? (() => {
        const myBet = parseFloat(amount);
        const winPool = side === 1 ? totalA + myBet : totalB + myBet;
        const totalPool = total + myBet;
        return (myBet / winPool) * totalPool;
      })()
      : null;

  return (
    <Modal open={open} onClose={handleClose} title="Place a Prediction">

      <p className="mb-4 text-sm font-semibold text-base-200 dark:text-base-200 line-clamp-2">
        {market.question}
      </p>


      <div className="mb-4 grid grid-cols-2 gap-3">
        <button
          onClick={() => setSide(1)}
          className={cn(
            "rounded-xl border-2 p-3 text-left transition-all",
            side === 1
              ? "border-sideA-500 bg-sideA-50 dark:bg-sideA-500/10"
              : "border-base-100 hover:border-sideA-500/40 dark:border-base-800 dark:hover:border-sideA-500/40"
          )}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2.5 w-2.5 rounded-full bg-sideA-500" />
            <span className="text-xs text-base-200">Option A</span>
          </div>
          <p className="font-semibold text-sm leading-tight">{market.optionA}</p>
          <p className="text-xs text-sideA-700 dark:text-sideA-500 mt-1">
            {formatEth(totalA)} ETH in pool
          </p>
        </button>

        <button
          onClick={() => setSide(2)}
          className={cn(
            "rounded-xl border-2 p-3 text-left transition-all",
            side === 2
              ? "border-sideB-500 bg-sideB-50 dark:bg-sideB-500/10"
              : "border-base-100 hover:border-sideB-500/40 dark:border-base-800 dark:hover:border-sideB-500/40"
          )}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2.5 w-2.5 rounded-full bg-sideB-500" />
            <span className="text-xs text-base-200">Option B</span>
          </div>
          <p className="font-semibold text-sm leading-tight">{market.optionB}</p>
          <p className="text-xs text-sideB-700 dark:text-sideB-500 mt-1">
            {formatEth(totalB)} ETH in pool
          </p>
        </button>
      </div>


      <div className="mb-2">
        <Input
          label="Amount"
          type="number"
          min="0"
          step="0.001"
          placeholder="0.01"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value);
            if (amountError) validate(e.target.value);
          }}
          suffix="ETH"
          error={amountError}
        />
      </div>


      <div className="flex gap-2 mb-4">
        {QUICK_AMOUNTS.map((q) => (
          <button
            key={q}
            onClick={() => { setAmount(q); setAmountError(""); }}
            className={cn(
              "flex-1 rounded-lg border py-1.5 text-xs font-semibold transition-colors",
              amount === q
                ? "border-accent-500 bg-accent-50 text-accent-700 dark:bg-accent-500/10 dark:text-accent-400"
                : "border-base-100 hover:border-accent-500/40 dark:border-base-800"
            )}
          >
            {q}
          </button>
        ))}
      </div>


      {estimatedPayout !== null && side && parseFloat(amount) > 0 && (
        <div className="mb-4 rounded-xl bg-base-50 dark:bg-base-900 p-3 flex justify-between text-sm">
          <span className="text-base-200">Est. payout if you win</span>
          <span className="font-mono font-semibold">
            ≈ {formatEth(estimatedPayout)} ETH
          </span>
        </div>
      )}


      <div className="flex gap-3">
        <Button variant="secondary" onClick={handleClose} className="flex-1">
          Cancel
        </Button>
        <Button
          variant="primary"
          loading={loading}
          onClick={handleBet}
          className={cn(
            "flex-1",
            side === 1 && "from-sideA-500 to-sideA-700 shadow-none hover:from-sideA-500 hover:to-sideA-700",
            side === 2 && "from-sideB-500 to-sideB-700 shadow-none hover:from-sideB-500 hover:to-sideB-700"
          )}
        >
          {side
            ? `Bet on ${side === 1 ? market.optionA : market.optionB}`
            : "Select an option"}
        </Button>
      </div>
    </Modal>
  );
}
