import { forwardRef } from "react";
import { cn } from "../../utils/cn";

const Input = forwardRef(function Input(
  { className, label, error, hint, prefix, suffix, ...props },
  ref
) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-base-200 dark:text-base-200">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-sm text-base-200 dark:text-base-200 select-none pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            "input transition-shadow duration-150",
            "focus:outline-none focus:ring-2 focus:ring-accent-500/30",
            error && "border-red-500 focus:ring-red-500/30",
            prefix && "pl-8",
            suffix && "pr-10",
            className
          )}
          {...props}
        />
        {suffix && (
          <span className="absolute right-3 text-sm font-semibold text-base-200 dark:text-base-200 select-none pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {!error && hint && (
        <p className="text-xs text-base-200 dark:text-base-200">{hint}</p>
      )}
    </div>
  );
});

export default Input;
