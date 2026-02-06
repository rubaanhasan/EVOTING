import { useEffect, useState } from "react";
import { useWallet } from "../context/WalletContext";
import { deletePoll as deletePoll } from "../services/api";


interface PollMetadata {
  pollAddress: string;
  title: string;
  options: string[];
  startTime: number;
  endTime: number;
  creator: string;
}

export default function PollList() {
  const { address, message, signature } = useWallet();
  const [polls, setPolls] = useState<PollMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

    async function handleDelete(pollAddress: string) {
    if (!address || !message || !signature) return;

    await deletePoll(
      { pollAddress },
      { address, message, signature },
    );

    setPolls((prev) =>
      prev.filter((p) => p.pollAddress !== pollAddress),
    );
  }

  useEffect(() => {
    async function fetchPolls() {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/poll/list`,
        );
        if (!res.ok) {
          throw new Error("Failed to fetch polls");
        }
        const data = await res.json();
        setPolls(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPolls();
  }, []);

  if (loading) {
    return <p className="text-neutral-400">Loading polls…</p>;
  }

  if (error) {
    return <p className="text-red-400">Error loading polls: {error}</p>;
  }

  if (polls.length === 0) {
    return <p className="text-neutral-400">No polls available yet.</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Available Polls</h1>

      <div className="grid gap-4">
        {polls.map((poll) => (
          <div
            key={poll.pollAddress}
            className="rounded-lg border border-neutral-800 bg-neutral-900 p-5"
          >
            <h2 className="text-lg font-medium">{poll.title}</h2>

            <p className="mt-1 text-sm text-neutral-400">
              Poll ID: {poll.pollAddress}
            </p>

            <div className="mt-4">
              <p className="text-sm text-neutral-400">Options:</p>
              <ul className="mt-1 list-disc pl-5 text-sm">
                {poll.options.map((opt, idx) => (
                  <li key={idx}>{opt}</li>
                ))}
              </ul>
            </div>

            {poll.creator === address?.toLowerCase() && (
              <button
                onClick={() =>
                  handleDelete(poll.pollAddress)
                }
                className="mt-4 text-sm text-red-400 underline"
              >
                Delete Poll
              </button>
            )}

            <div className="mt-4 text-sm text-neutral-400">
              <p>Starts: {new Date(poll.startTime * 1000).toLocaleString()}</p>
              <p>Ends: {new Date(poll.endTime * 1000).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
