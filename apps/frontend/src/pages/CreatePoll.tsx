import { useState } from "react";
import { createPoll } from "../services/api";
import { useWallet } from "../context/WalletContext";

export default function CreatePoll() {
  const { address, message, signature, isConnected } = useWallet();

  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);


  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function updateOption(index: number, value: string) {
  const updated = [...options];
  updated[index] = value;
  setOptions(updated);
  }   
    function addOption() {
    setOptions([...options, ""]);
    }

    function removeOption(index: number) {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== index));
    }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isConnected || !address || !message || !signature) {
      setError("Please connect your wallet first.");
      return;
    }

    if (!title || !startTime || !endTime) {
      setError("All fields are required.");
      return;
    }

    const start = Math.floor(new Date(startTime).getTime() / 1000);
    const end = Math.floor(new Date(endTime).getTime() / 1000);

    if (start >= end) {
      setError("Start time must be before end time.");
      return;
    }

    if (options.length < 2) {
      setError("A poll must have at least two options.");
      return;
    }
    
    if (options.some((o) => !o.trim())) {
    setError("All options must be filled");
    return;
    }

    try {
      setLoading(true);

      const res = await createPoll(
        {
          title,
          startTime: start,
          endTime: end,
          options,
        },
        {
          address,
          message,
          signature,
        },
      );

      setSuccess(
        `Poll created successfully!\nAddress: ${res.pollAddress}`,
      );

      // Reset form
      setTitle("");
      setStartTime("");
      setEndTime("");
      setOptions(["", ""]);
    } catch (err: any) {
      setError(err.message || "Failed to create poll.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-2xl font-semibold">
        Create a New Poll
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-lg border border-neutral-800 bg-neutral-900 p-6"
      >
        {/* Poll Title */}
        <div>
          <label className="mb-1 block text-sm text-neutral-400">
            Poll Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Company Board Election"
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-white"
          />
        </div>

        {/* Start Time */}
        <div>
          <label className="mb-1 block text-sm text-neutral-400">
            Start Time
          </label>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-white"
          />
        </div>

        {/* End Time */}
        <div>
          <label className="mb-1 block text-sm text-neutral-400">
            End Time
          </label>
          <input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-white"
          />
        </div>

        {/* poll options */}
        <div>
            <label className="mb-2 block text-sm text-neutral-400">
                Poll Options
            </label>

            <div className="space-y-3">
                {options.map((opt, idx) => (
                <div key={idx} className="flex gap-2">
                    <input
                    type="text"
                    value={opt}
                    onChange={(e) =>
                        updateOption(idx, e.target.value)
                    }
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-white"
                    />
                    {options.length > 2 && (
                    <button
                        type="button"
                        onClick={() => removeOption(idx)}
                        className="rounded-md border border-neutral-700 px-3 text-sm text-neutral-300"
                    >
                        ✕
                    </button>
                    )}
                </div>
                ))}
            </div>

            <button
                type="button"
                onClick={addOption}
                className="mt-3 text-sm text-neutral-300 underline"
            >
                + Add option
            </button>
            </div>
        {/* Errors */}
        {error && (
          <div className="rounded-md border border-red-800 bg-red-950 px-4 py-2 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="whitespace-pre-wrap rounded-md border border-green-800 bg-green-950 px-4 py-2 text-sm text-green-400">
            {success}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200 disabled:opacity-50"
        >
          {loading ? "Creating Poll..." : "Create Poll"}
        </button>
      </form>
    </div>
  );
}
