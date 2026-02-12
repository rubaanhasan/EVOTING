import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { submitVote } from "../services/api";
import { publishResults, fetchResults } from "../services/api";

type PollStatus = "UPCOMING" | "ACTIVE" | "ENDED" | "PUBLISHED";

interface Poll {
  pollAddress: string;
  title: string;
  options: string[];
  startTime: number;
  endTime: number;
  creator: string;
  published: boolean;
  status: PollStatus;
}

export default function PollDetails() {
  const { address: wallet, message, signature } = useWallet();
  const { address } = useParams<{ address: string }>();

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [voteSuccess, setVoteSuccess] = useState<string | null>(null);
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  // const [results, setResults] = useState<Record<number, number> | null>(null);
  const [results, setResults] = useState<number[] | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);
  

  useEffect(() => {
    async function fetchPoll() {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/poll/${address}`,
        );
        if (!res.ok) throw new Error("Poll not found");
        const data = await res.json();
        setPoll(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    if (address) fetchPoll();
  }, [address]);
  async function handleVote() {
    if (selectedOption === null || !wallet || !message || !signature) {
      setVoteError("Please select an option and connect your wallet.");
      return;
    }

    try {
      setSubmitting(true);
      setVoteError(null);
      setVoteSuccess(null);

      await submitVote(
        {
          pollId: poll!.pollAddress,
          aadhaarSecret: wallet, // temporary for now
          option: selectedOption,
        },
        {
          address: wallet,
          message,
          signature,
        },
      );

      setVoteSuccess(
        "Your vote has been submitted. You can change it anytime before the poll ends.",
      );
    } catch (e: any) {
      setVoteError(e.message || "Failed to submit vote");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePublish() {
    if (!poll) return;
    if (!wallet || !message || !signature) return;

    try {
      setPublishing(true);

      await publishResults(
        { pollAddress: poll.pollAddress },
        { address: wallet, message, signature },
      );

      // refetch poll to update status
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/poll/${poll.pollAddress}`,
      );
      setPoll(await res.json());
    } catch (e: any) {
      alert(e.message);
    } finally {
      setPublishing(false);
    }
  }

  useEffect(() => {
    async function loadResults() {
      if (poll?.status !== "PUBLISHED") return;

      try {
        const data = await fetchResults(poll.pollAddress);
        setResults(data.tally);
      } catch (e: any) {
        setResultError(e.message);
      }
    }

    loadResults();
  }, [poll?.status]);

  if (loading) return <p className="text-neutral-400">Loading poll…</p>;
  if (error || !poll)
    return <p className="text-red-400">{error ?? "Poll not found"}</p>;

  const isCreator = wallet?.toLowerCase() === poll.creator.toLowerCase();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">{poll.title}</h1>

      <div className="text-sm text-neutral-400">
        <p>Starts: {new Date(poll.startTime * 1000).toLocaleString()}</p>
        <p>Ends: {new Date(poll.endTime * 1000).toLocaleString()}</p>
        <p>Status: {poll.status}</p>
      </div>

      {/* Options (always visible) */}
      <div>
        <p className="mb-2 text-sm text-neutral-400">Options</p>
        <ul className="list-disc pl-5">
          {poll.options.map((o, i) => (
            <li key={i}>{o}</li>
          ))}
        </ul>
      </div>

      {/* UPCOMING */}
      {poll.status === "UPCOMING" && (
        <div className="rounded-md border border-neutral-800 p-4 text-neutral-400">
          Voting has not started yet.
        </div>
      )}

      {/* ACTIVE */}
      {poll.status === "ACTIVE" && (
        <div className="rounded-md border border-neutral-800 p-4 space-y-4">
          <p className="text-sm text-neutral-400">
            Voting is active. You may change your vote anytime before the poll
            ends.
          </p>

          <div className="space-y-2">
            {poll.options.map((opt, idx) => (
              <label
                key={idx}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="radio"
                  name="voteOption"
                  checked={selectedOption === idx}
                  onChange={() => setSelectedOption(idx)}
                  className="accent-white"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>

          {voteError && (
            <div className="rounded-md border border-red-800 bg-red-950 px-3 py-2 text-sm text-red-400">
              {voteError}
            </div>
          )}

          {voteSuccess && (
            <div className="rounded-md border border-green-800 bg-green-950 px-3 py-2 text-sm text-green-400">
              {voteSuccess}
            </div>
          )}

          <button
            onClick={handleVote}
            disabled={submitting}
            className="rounded-md bg-white px-4 py-2 text-black disabled:opacity-50"
          >
            {submitting ? "Submitting…" : "Submit / Update Vote"}
          </button>
        </div>
      )}

      {/* ENDED */}
      {poll.status === "ENDED" && (
        <div className="rounded-md border border-neutral-800 p-4">
          {poll.status === "ENDED" && isCreator && (
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="rounded-md bg-white px-4 py-2 text-black"
            >
              {publishing ? "Publishing…" : "Publish Results"}
            </button>
          )}
          {!isCreator ? (
            <p className="text-neutral-400">
              Poll has ended. Results not published yet.
            </p>
          ) : (
            <button className="rounded-md bg-white px-4 py-2 text-black">
              Publish Results
            </button>
          )}
        </div>
      )}

      {/* PUBLISHED */}
      {poll.status === "PUBLISHED" && (
        <div className="rounded-md border border-neutral-800 p-4">
          <h3 className="mb-2 font-medium">Results</h3>

          {resultError && <p className="text-red-400">{resultError}</p>}

          {results && (
            <ul className="space-y-1">
              {poll.options.map((opt, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>{opt}</span>
                  <span className="font-medium">{results[idx] ?? 0}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
