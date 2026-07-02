import { cn } from "../../utils/cn";

const variants = {
  default: "bg-base-100 text-base-900 dark:bg-base-800 dark:text-base-50",
  accent: "bg-accent-50 text-accent-700 dark:bg-accent-500/20 dark:text-accent-400",
  success: "bg-sideA-50 text-sideA-700 dark:bg-sideA-500/20 dark:text-sideA-500",
  danger: "bg-sideB-50 text-sideB-700 dark:bg-sideB-500/20 dark:text-sideB-500",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
  muted: "bg-base-100 text-base-200 dark:bg-base-800 dark:text-base-200",
};

export default function Badge({ children, variant = "default", className, dot }) {
  return (
    <span className={cn("badge", variants[variant], className)}>
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "success" && "bg-sideA-500",
            variant === "danger" && "bg-sideB-500",
            variant === "accent" && "bg-accent-500",
            variant === "warning" && "bg-amber-500",
            variant === "default" && "bg-base-200",
            variant === "muted" && "bg-base-200"
          )}
        />
      )}
      {children}
    </span>
  );
}
