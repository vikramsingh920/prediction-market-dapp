import { Link } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import Button from "../components/ui/Button.jsx";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 text-center px-4">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-accent-700 shadow-glow">
        <BarChart3 size={36} className="text-white" />
      </div>
      <div>
        <p className="font-display text-6xl font-bold text-accent-500 mb-2">404</p>
        <h1 className="font-display text-2xl font-semibold">Page not found</h1>
        <p className="text-base-200 mt-2">
          The page you're looking for doesn't exist.
        </p>
      </div>
      <Button variant="primary" as={Link} to="/" onClick={() => {}}>
        <Link to="/">Back to markets</Link>
      </Button>
    </main>
  );
}
