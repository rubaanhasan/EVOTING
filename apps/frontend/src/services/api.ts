/**
 * Backend API base URL
 *
 * Must match coordinator backend port
 */
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

/**
 * Wallet authentication headers
 */
export interface WalletAuthHeaders {
  address: string;
  message: string;
  signature: string;
}

/**
 * Generic API request helper
 */
async function apiRequest<T>(
  path: string,
  method: "GET" | "POST",
  body?: unknown,
  wallet?: WalletAuthHeaders,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (wallet) {
    headers["x-wallet-address"] = wallet.address;
    headers["x-wallet-message"] = wallet.message;
    headers["x-wallet-signature"] = wallet.signature;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || "API request failed");
  }

  return res.json();
}

/* ------------------------------------------------------------------
 * Poll APIs
 * ------------------------------------------------------------------ */

/**
 * Create a new poll
 */
export function createPoll(
  data: {
    title: string;
    startTime: number;
    endTime: number;
    options: string[];
  },
  wallet: WalletAuthHeaders,
) {
  return apiRequest<{
    pollAddress: string;
    transactionHash: string;
  }>("/poll/create", "POST", data, wallet);
}

/* ------------------------------------------------------------------
 * Vote APIs
 * ------------------------------------------------------------------ */

/**
 * Submit or update a vote
 */
// export function submitVote(
//   data: {
//     pollId: string;
//     aadhaarSecret: string;
//     option: number;
//   },
//   wallet: WalletAuthHeaders,
// ) {
//   return apiRequest("/vote/submit", "POST", data, wallet);
// }

export function submitVote(
  data: {
    pollId: string;
    aadhaarSecret: string;
    option: number;
  },
  wallet: WalletAuthHeaders,
) {
  return apiRequest<{ success: boolean }>("/vote/submit", "POST", data, wallet);
}

/* ------------------------------------------------------------------
 * Result APIs
 * ------------------------------------------------------------------ */

/**
 * Publish poll results
 */
export function publishResults(
  data: {
    pollAddress: string;
  },
  wallet: WalletAuthHeaders,
) {
  return apiRequest<{ success: boolean }>(
    "/poll/publish",
    "POST",
    data,
    wallet,
  );
}

export function fetchResults(pollAddress: string) {
  return apiRequest<Record<number, number>>(
    `/poll/${pollAddress}/results`,
    "GET",
  );
}
export function deletePoll(
  data: {
    pollAddress: string;
  },
  wallet: WalletAuthHeaders,
) {
  return apiRequest<{ success: boolean }>("/poll/delete", "POST", data, wallet);
}
