import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CreatePoll from "./pages/CreatePoll";
import PollList from "./pages/PollList";
import PollDetails from "./pages/PollDetails";
import { useWallet } from "./context/WalletContext";

export default function App() {
  const { isConnected } = useWallet();

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/create"
            element={isConnected ? <CreatePoll /> : <Navigate to="/" />}
          />

          <Route
            path="/polls"
            element={isConnected ? <PollList /> : <Navigate to="/" />}
          />

          {/* ✅ Shareable poll page */}
          <Route path="/poll/:address" element={<PollDetails />} />
        </Routes>
      </main>
    </div>
  );
}
