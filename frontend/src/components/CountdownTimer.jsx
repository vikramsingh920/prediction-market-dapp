import { useCountdown } from "../hooks/useCountdown";
import { cn } from "../utils/cn";

function Segment({ value, label }) {
  return (
    <div className="flex flex-col items-center gap-0.5 min-w-[2.5rem]">
      <span className="font-mono text-base font-bold tabular-nums leading-none">
        {String(value).padStart(2, "0")}
      </span>
      <span className="text-[9px] uppercase tracking-widest text-base-200 dark:text-base-200">
        {label}
      </span>
    </div>
  );
}

function Colon() {
  return (
    <span className="font-mono text-base font-bold text-base-200 leading-none mb-3 select-none">
      :
    </span>
  );
}

export default function CountdownTimer({ deadlineSeconds, className }) {
  const { days, hours, minutes, seconds, expired } =
    useCountdown(deadlineSeconds);

  if (expired) {
    return (
      <span
        className={cn(
          "badge bg-sideB-50 text-sideB-700 dark:bg-sideB-500/10 dark:text-sideB-500",
          className
        )}
      >
        Betting closed
      </span>
    );
  }

  return (
    <div className={cn("flex items-end gap-1", className)}>
      {days > 0 && (
        <>
          <Segment value={days} label="d" />
          <Colon />
        </>
      )}
      <Segment value={hours} label="h" />
      <Colon />
      <Segment value={minutes} label="m" />
      <Colon />
      <Segment value={seconds} label="s" />
    </div>
  );
}
