import { useState } from "react";
import toast from "react-hot-toast";
import { Shield, Plus, CheckCircle2, ChevronDown } from "lucide-react";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import { useMarkets } from "../hooks/useMarkets.js";
import Button from "./ui/Button.jsx";
import Input from "./ui/Input.jsx";
import { cn } from "../utils/cn";


function CreateMarketForm({ contract, onSuccess }) {
  const [form, setForm] = useState({
    question: "",
    optionA: "",
    optionB: "",
    deadline: "",
    imageURL: "",
    videoURL: "",
  });
  const [loading, setLoading] = useState(false);

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCreate() {
    if (!form.question.trim() || !form.optionA.trim() || !form.optionB.trim()) {
      toast.error("Question and both options are required");
      return;
    }
    if (!form.deadline) {
      toast.error("Deadline is required");
      return;
    }
    const deadlineDate = new Date(form.deadline);
    if (deadlineDate <= new Date()) {
      toast.error("Deadline must be in the future");
      return;
    }
    const deadlineUnix = Math.floor(deadlineDate.getTime() / 1000);

    try {
      setLoading(true);
      const tx = await contract.createMarket(
        form.question.trim(),
        form.optionA.trim(),
        form.optionB.trim(),
        deadlineUnix,
        form.imageURL.trim(),
        form.videoURL.trim()
      );
      toast.loading("Creating market…", { id: tx.hash });
      await tx.wait();
      toast.success("Market created!", { id: tx.hash });
      setForm({ question: "", optionA: "", optionB: "", deadline: "", imageURL: "", videoURL: "" });
      onSuccess?.();
    } catch (err) {
      toast.error(err?.reason || err?.shortMessage || err?.message || "Failed to create market");
    } finally {
      setLoading(false);
    }
  }

 
  const minDateTime = new Date(Date.now() + 60000)
    .toISOString()
    .slice(0, 16);

  return (
    <div className="flex flex-col gap-4">
      <Input
        label="Market Question"
        placeholder="Will ETH hit $10,000 before the end of 2025?"
        value={form.question}
        onChange={(e) => set("question", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Option A"
          placeholder="Yes"
          value={form.optionA}
          onChange={(e) => set("optionA", e.target.value)}
        />
        <Input
          label="Option B"
          placeholder="No"
          value={form.optionB}
          onChange={(e) => set("optionB", e.target.value)}
        />
      </div>
      <Input
        label="Deadline"
        type="datetime-local"
        min={minDateTime}
        value={form.deadline}
        onChange={(e) => set("deadline", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Image URL (optional)"
          placeholder="https://..."
          value={form.imageURL}
          onChange={(e) => set("imageURL", e.target.value)}
        />
        <Input
          label="Video URL (optional)"
          placeholder="https://youtube.com/..."
          value={form.videoURL}
          onChange={(e) => set("videoURL", e.target.value)}
        />
      </div>
      <Button
        variant="primary"
        loading={loading}
        onClick={handleCreate}
        leftIcon={<Plus size={16} />}
        className="w-full"
      >
        Create Market
      </Button>
    </div>
  );
}

function ResolveMarketForm({ contract, markets, onSuccess }) {
  const [selectedId, setSelectedId] = useState("");
  const [winner, setWinner] = useState("1");
  const [loading, setLoading] = useState(false);

  const resolvable = markets.filter((m) => !m.isResolved);
  const selectedMarket = resolvable.find((m) => String(m.id) === selectedId);

  async function handleResolve() {
    if (selectedId === "") {
      toast.error("Select a market to resolve");
      return;
    }
    try {
      setLoading(true);
      const tx = await contract.resolveMarket(Number(selectedId), Number(winner));
      toast.loading("Resolving…", { id: tx.hash });
      await tx.wait();
      toast.success("Market resolved!", { id: tx.hash });
      setSelectedId("");
      setWinner("1");
      onSuccess?.();
    } catch (err) {
      toast.error(err?.reason || err?.shortMessage || err?.message || "Failed to resolve");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {resolvable.length === 0 ? (
        <p className="text-sm text-base-200 text-center py-4">
          No unresolved markets.
        </p>
      ) : (
        <>
       
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-base-200">
              Market
            </label>
            <div className="relative">
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="input appearance-none pr-8 cursor-pointer"
              >
                <option value="">Select a market…</option>
                {resolvable.map((m) => (
                  <option key={m.id} value={m.id}>
                    #{m.id} — {m.question.slice(0, 60)}{m.question.length > 60 ? "…" : ""}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-base-200"
              />
            </div>
          </div>

     
          {selectedMarket && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-base-200">
                Winning Side
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "1", label: selectedMarket.optionA, color: "sideA" },
                  { value: "2", label: selectedMarket.optionB, color: "sideB" },
                ].map(({ value, label, color }) => (
                  <button
                    key={value}
                    onClick={() => setWinner(value)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-left text-sm font-semibold transition-all",
                      winner === value
                        ? color === "sideA"
                          ? "border-sideA-500 bg-sideA-50 text-sideA-700 dark:bg-sideA-500/10 dark:text-sideA-500"
                          : "border-sideB-500 bg-sideB-50 text-sideB-700 dark:bg-sideB-500/10 dark:text-sideB-500"
                        : "border-base-100 dark:border-base-800 hover:border-base-200 dark:hover:border-base-700"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button
            variant="primary"
            loading={loading}
            onClick={handleResolve}
            disabled={!selectedMarket}
            leftIcon={<CheckCircle2 size={16} />}
            className="w-full"
          >
            Declare Winner
          </Button>
        </>
      )}
    </div>
  );
}

export default function AdminPanel() {
  const { contract } = useWeb3();
  const { markets, refresh } = useMarkets();
  const [activeTab, setActiveTab] = useState("create");

  const tabs = [
    { id: "create", label: "Create Market" },
    { id: "resolve", label: "Resolve Market" },
  ];

  return (
    <div className="card p-6 animate-fade-in">
      
      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500 to-accent-700">
          <Shield size={18} className="text-white" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold">Admin Panel</h2>
          <p className="text-xs text-base-200">Only visible to the contract admin</p>
        </div>
      </div>

     
      <div className="mb-5 flex rounded-xl bg-base-50 dark:bg-base-900 p-1 gap-1">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex-1 rounded-lg py-2 text-sm font-semibold transition-colors",
              activeTab === id
                ? "bg-white text-base-900 shadow-card dark:bg-base-800 dark:text-base-50"
                : "text-base-200 hover:text-base-900 dark:hover:text-base-50"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "create" && (
        <CreateMarketForm contract={contract} onSuccess={refresh} />
      )}
      {activeTab === "resolve" && (
        <ResolveMarketForm
          contract={contract}
          markets={markets}
          onSuccess={refresh}
        />
      )}
    </div>
  );
}
