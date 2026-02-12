import { Link } from "react-router-dom";
import { useWallet } from "../context/WalletContext";

export default function Navbar() {
  const {
    address,
    isConnected,
    connectWallet,
    disconnectWallet,
  } = useWallet();

  return (
    <nav className="w-full border-b border-neutral-800 bg-neutral-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Brand */}
        <Link
          to="/"
          className="cursor-pointer text-lg font-semibold text-white"
        >
          Secure E-Voting
        </Link>

        {/* Navigation (only if connected) */}
        {isConnected && (
          <div className="flex gap-4">
            <Link
              to="/create"
              className="text-sm text-neutral-300 hover:text-white"
            >
              Create Poll
            </Link>

            <Link
              to="/polls"
              className="text-sm text-neutral-300 hover:text-white"
            >
              View Polls
            </Link>
          </div>
        )}

        {/* Wallet Section */}
        <div className="flex items-center gap-4">
          {isConnected && address ? (
            <>
              <span className="rounded-md bg-neutral-900 px-3 py-1 text-sm text-neutral-300">
                {address.slice(0, 6)}…{address.slice(-4)}
              </span>
              <button
                onClick={disconnectWallet}
                className="rounded-md border border-neutral-700 px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              onClick={connectWallet}
              className="rounded-md bg-white px-5 py-2 text-sm font-medium text-black hover:bg-neutral-200"
            >
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
