import { Navigate } from "react-router-dom";
import { useIsAdmin } from "../hooks/useIsAdmin.js";
import { useWeb3 } from "../hooks/useWeb3.jsx";
import AdminPanel from "../components/AdminPanel.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import Button from "../components/ui/Button.jsx";

export default function Admin() {
  const { account, connect, isConnecting, hasMetaMask } = useWeb3();
  const { isAdmin, loading } = useIsAdmin();

  if (!account) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 flex flex-col items-center gap-6 text-center">
        <p className="font-display text-xl font-semibold">
          Connect your wallet to access the admin panel
        </p>
        <Button
          variant="primary"
          loading={isConnecting}
          onClick={connect}
          disabled={!hasMetaMask}
        >
          Connect Wallet
        </Button>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Skeleton className="h-64 w-full" />
      </main>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-base-200 text-sm mt-1">
          Create and resolve prediction markets.
        </p>
      </div>
      <AdminPanel />
    </main>
  );
}
