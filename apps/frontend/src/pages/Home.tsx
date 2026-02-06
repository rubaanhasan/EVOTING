import { useWallet } from "../context/WalletContext";

export default function Home({ onNavigate }: { onNavigate: (page: string) => void }) {
  const { isConnected, connectWallet } = useWallet();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="mb-4 text-3xl font-semibold">
        Secure E-Voting Platform
      </h1>

      {!isConnected ? (
        <>
          <p className="mb-6 text-neutral-400">
            Connect your wallet to access polls and voting.
          </p>
          <button
            onClick={connectWallet}
            className="rounded-md bg-white px-6 py-3 text-black"
          >
            Connect Wallet
          </button>
        </>
      ) : (
        <div className="flex gap-4">
          <button
            onClick={() => onNavigate("create")}
            className="rounded-md border border-neutral-700 px-6 py-3"
          >
            Create Poll
          </button>
          <button
            onClick={() => onNavigate("polls")}
            className="rounded-md bg-white px-6 py-3 text-black"
          >
            View Polls
          </button>
        </div>
      )}
    </div>
  );
}
