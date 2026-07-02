import { forwardRef } from "react";
import { cn } from "../../utils/cn";

const variants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  danger:
    "btn bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600 active:scale-[0.98]",
  sideA:
    "btn bg-sideA-50 text-sideA-700 border border-sideA-500/40 hover:bg-sideA-500 hover:text-white dark:bg-sideA-500/10 dark:text-sideA-500 dark:hover:bg-sideA-500 dark:hover:text-white active:scale-[0.98]",
  sideB:
    "btn bg-sideB-50 text-sideB-700 border border-sideB-500/40 hover:bg-sideB-500 hover:text-white dark:bg-sideB-500/10 dark:text-sideB-500 dark:hover:bg-sideB-500 dark:hover:text-white active:scale-[0.98]",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

const Button = forwardRef(function Button(
  {
    className,
    variant = "primary",
    size = "md",
    loading = false,
    leftIcon,
    rightIcon,
    children,
    disabled,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(variants[variant], sizes[size], className)}
      {...props}
    >
      {loading ? (
        <svg
          className="h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      ) : (
        leftIcon
      )}
      {children}
      {!loading && rightIcon}
    </button>
  );
});

export default Button;
