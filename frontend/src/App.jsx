import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useTheme } from "./hooks/useTheme.jsx";
import Navbar from "./components/Navbar.jsx";
import NetworkBanner from "./components/NetworkBanner.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import Home from "./pages/Home.jsx";
import MarketDetail from "./pages/MarketDetail.jsx";
import Admin from "./pages/Admin.jsx";
import History from "./pages/History.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  const { resolvedTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <NetworkBanner />

      <div className="flex-1">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/market/:id" element={<MarketDetail />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/history" element={<History />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </div>

    
      <footer className="border-t border-base-100 dark:border-base-800 py-6 text-center text-xs text-base-200">
        <p>
          Foretell — decentralised prediction market on{" "}
          <a
            href="https://etherscan.io"
            target="_blank"
            rel="noreferrer"
            className="text-accent-500 hover:text-accent-600"
          >
            Hardhat Local
          </a>
        </p>
      </footer>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 5000,
          style: {
            background: resolvedTheme === "dark" ? "#161B26" : "#fff",
            color: resolvedTheme === "dark" ? "#F5F6F8" : "#0B0E14",
            border:
              resolvedTheme === "dark"
                ? "1px solid #1e2433"
                : "1px solid #E8EAEF",
            borderRadius: "0.75rem",
            fontSize: "0.875rem",
            fontFamily: "Inter, sans-serif",
            boxShadow:
              "0 8px 24px -8px rgba(0,0,0,0.2)",
          },
          success: {
            iconTheme: {
              primary: "#1FD8A4",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#FF6B7A",
              secondary: "#fff",
            },
          },
        }}
      />
    </div>
  );
}
