import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  Moon,
  Sun,
  Wallet,
  ChevronDown,
  Copy,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Zap,
} from "lucide-react";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import { useTheme } from "../hooks/useTheme.jsx";
import { useIsAdmin } from "../hooks/useIsAdmin.js";
import { shortenAddress } from "../utils/format";
import { cn } from "../utils/cn";
import Button from "./ui/Button.jsx";
import Badge from "./ui/Badge.jsx";
import toast from "react-hot-toast";

function WalletMenu({ account, chainId, disconnect }) {
  const [open, setOpen] = useState(false);
  const isWrongNetwork = chainId && chainId !== 31337;
  const { switchToHardhat } = useWeb3();

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
    toast.success("Address copied");
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className={cn(
          "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold",
          "border transition-colors duration-150",
          isWrongNetwork
            ? "border-amber-400/50 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
            : "border-base-200 bg-white dark:border-base-800 dark:bg-base-800 text-base-900 dark:text-base-50",
          "hover:shadow-md"
        )}
        aria-label="Wallet menu"
        aria-expanded={open}
      >
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            isWrongNetwork ? "bg-amber-400 animate-pulse" : "bg-sideA-500 animate-pulse-ring"
          )}
        />
        <span className="font-mono hidden sm:inline">
          {shortenAddress(account)}
        </span>
        <span className="font-mono sm:hidden">{shortenAddress(account, 3)}</span>
        <ChevronDown
          size={14}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 top-full mt-2 z-20 w-56 card p-1 shadow-xl animate-fade-in">
            <div className="px-3 py-2 border-b border-base-100 dark:border-base-800 mb-1">
              <p className="text-xs text-base-200">Connected wallet</p>
              <p className="font-mono text-xs font-semibold truncate mt-0.5">
                {account}
              </p>
              {isWrongNetwork && (
                <Badge variant="warning" dot className="mt-1.5">
                  Wrong network
                </Badge>
              )}
            </div>

            {isWrongNetwork && (
              <button
                onClick={() => { switchToHardhat(); setOpen(false); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-base-50 dark:hover:bg-base-900 text-amber-600 dark:text-amber-400"
              >
                <Zap size={14} />
                Switch to Hardhat Local
              </button>
            )}

            <button
              onClick={copyAddress}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-base-50 dark:hover:bg-base-900"
            >
              <Copy size={14} />
              Copy address
            </button>

            <a
              href={`https://etherscan.io/address/${account}`}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-base-50 dark:hover:bg-base-900"
              onClick={() => setOpen(false)}
            >
              <ExternalLink size={14} />
              View on Etherscan
            </a>

            <div className="border-t border-base-100 dark:border-base-800 mt-1 pt-1">
              <button
                onClick={() => { disconnect(); setOpen(false); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                <LogOut size={14} />
                Disconnect
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function Navbar() {
  const { account, connect, disconnect, isConnecting, chainId, hasMetaMask } =
    useWeb3();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { isAdmin } = useIsAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: "/", label: "Markets" },
    ...(isAdmin ? [{ to: "/admin", label: "Admin" }] : []),
    { to: "/history", label: "History" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-base-100 bg-white/80 backdrop-blur-md dark:border-base-800 dark:bg-base-900/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
       
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-lg font-bold tracking-tight"
          aria-label="Foretell home"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 shadow-glow">
            <BarChart3 size={16} className="text-white" />
          </div>
          <span className="hidden sm:inline">
            Fore<span className="text-accent-500">tell</span>
          </span>
        </Link>

       
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                location.pathname === to
                  ? "bg-accent-50 text-accent-600 dark:bg-accent-500/10 dark:text-accent-400"
                  : "text-base-200 hover:text-base-900 hover:bg-base-50 dark:hover:text-base-50 dark:hover:bg-base-800"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

 
        <div className="flex items-center gap-2">
          
          <button
            onClick={toggleTheme}
            className="btn-ghost rounded-lg p-2 text-base-200 hover:text-base-900 dark:hover:text-base-50"
            aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {account ? (
            <WalletMenu
              account={account}
              chainId={chainId}
              disconnect={disconnect}
            />
          ) : (
            <Button
              variant="primary"
              size="sm"
              loading={isConnecting}
              onClick={connect}
              leftIcon={<Wallet size={14} />}
              disabled={!hasMetaMask}
            >
              {!hasMetaMask ? "Install MetaMask" : "Connect"}
            </Button>
          )}

         
          <button
            className="md:hidden btn-ghost rounded-lg p-2"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-base-100 dark:border-base-800 px-4 py-3 flex flex-col gap-1 animate-fade-in">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                location.pathname === to
                  ? "bg-accent-50 text-accent-600 dark:bg-accent-500/10 dark:text-accent-400"
                  : "hover:bg-base-50 dark:hover:bg-base-800"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
