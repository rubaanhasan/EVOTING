import { Injectable } from "@nestjs/common";
import { ethers } from "ethers";

import { VoteStore } from "../vote/vote.store";
const PollArtifact = require("../../abi/Poll.json");


/**
 * ResultService
 *
 * Computes final tally and publishes results on-chain.
 */
@Injectable()
export class ResultService {
  private readonly provider: ethers.JsonRpcProvider;
  private readonly signer: ethers.Wallet;

  constructor(
    private readonly voteStore: VoteStore,
  ) {
    this.provider = new ethers.JsonRpcProvider(
      process.env.RPC_URL,
    );

    this.signer = new ethers.Wallet(
      process.env.COORDINATOR_PRIVATE_KEY!,
      this.provider,
    );
  }

  /**
   * Publish final results for a poll
   *
   * @param pollAddress - Poll contract address
   */
  async publishResults(pollAddress: string) {
    if (!pollAddress) {
      throw new Error("Poll address is required");
    }

    /**
     * Attach Poll contract
     */
    const poll = new ethers.Contract(
      pollAddress,
      PollArtifact.abi as ethers.InterfaceAbi,
      this.signer,
    );

    /**
     * Fetch option count from contract
     */
    const optionCount: number =
      Number(await poll.optionCount());

    /**
     * Reconstruct final voting state
     */
    const latestVotes =
      this.voteStore.getLatestVotesForPoll(pollAddress);

    /**
     * Compute tally deterministically
     */
    const tally = Array(optionCount).fill(0);

    for (const vote of latestVotes.values()) {
      console.log("Decrypting:", vote.encryptedVote);
      const option = this.decryptVote(vote.encryptedVote);
      console.log("Decoded option:", option);
      tally[option]++;
    }

    /**
     * Publish results on-chain
     * Poll contract enforces:
     * - creator-only
     * - after endTime
     * - one-time publish
     */
    const nullifiers = Array.from(latestVotes.keys());

    const tx = await poll.publishResults(nullifiers);
    await tx.wait();

    return {
      pollAddress,
      tally,
      totalVotes: latestVotes.size,
      transactionHash: tx.hash,
    };
  }

  /**
   * Decrypt vote (inverse of encryptVote)
   *
   * NOTE:
   * This exists only to compute tally.
   * In full MACI, this is replaced by ZK proof.
   */
  private decryptVote(ciphertext: string): number {
    const [, hexOption] = ciphertext.split(":");
    return parseInt(hexOption, 16);
  }
}
