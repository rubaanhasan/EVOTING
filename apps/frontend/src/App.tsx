import { useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CreatePoll from "./pages/CreatePoll";
import PollList from "./pages/PollList";
import { useWallet } from "./context/WalletContext";

export default function App() {
  const [page, setPage] = useState("home");
  const { isConnected } = useWallet();

  function renderPage() {
    if (!isConnected && page !== "home") {
      return <Home onNavigate={setPage} />;
    }

    switch (page) {
      case "create":
        return <CreatePoll />;
      case "polls":
        return <PollList />;
      default:
        return <Home onNavigate={setPage} />;
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <Navbar onNavigate={setPage} />
      <main className="mx-auto max-w-7xl px-6 py-8">
        {renderPage()}
      </main>
    </div>
  );
}
