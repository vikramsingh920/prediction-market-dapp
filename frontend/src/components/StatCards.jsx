import { ethers } from "ethers";
import { BarChart3, Layers, CheckCircle2, TrendingUp } from "lucide-react";
import { formatEth } from "../utils/format";

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div
        className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${accent}`}
      >
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-xs text-base-200 font-medium">{label}</p>
        <p className="text-xl font-bold font-display tracking-tight leading-tight mt-0.5">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function StatCards({ markets }) {
  const total = markets.length;
  const live = markets.filter(
    (m) => !m.isResolved && Date.now() / 1000 < m.deadline
  ).length;
  const resolved = markets.filter((m) => m.isResolved).length;

  const totalPool = markets.reduce((acc, m) => {
    const a = parseFloat(ethers.formatEther(m.totalBetsA ?? 0n));
    const b = parseFloat(ethers.formatEther(m.totalBetsB ?? 0n));
    return acc + a + b;
  }, 0);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      <StatCard
        icon={Layers}
        label="Total Markets"
        value={total}
        accent="bg-gradient-to-br from-accent-500 to-accent-700"
      />
      <StatCard
        icon={TrendingUp}
        label="Live Markets"
        value={live}
        accent="bg-gradient-to-br from-sideA-500 to-sideA-700"
      />
      <StatCard
        icon={CheckCircle2}
        label="Resolved"
        value={resolved}
        accent="bg-gradient-to-br from-sideB-500 to-sideB-700"
      />
      <StatCard
        icon={BarChart3}
        label="Total Volume"
        value={`${formatEth(totalPool)} ETH`}
        accent="bg-gradient-to-br from-amber-400 to-amber-600"
      />
    </div>
  );
}
