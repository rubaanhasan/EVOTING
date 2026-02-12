import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";

/**
 * VoteRecord
 *
 * Represents one immutable vote submission.
 */
export interface VoteRecord {
  pollId: string;
  nullifier: string;
  encryptedVote: string;
  commitment: string;
  timestamp: number;
}

/**
 * VoteStore
 *
 * Append-only vote storage.
 * This file is intentionally simple and auditable.
 */
@Injectable()
export class VoteStore {
  private readonly storePath: string;

  constructor() {
    this.storePath = path.resolve(
      process.cwd(),
      "storage",
      "votes.json",
    );

    this.initializeStore();
  }

  /**
   * Ensure vote store exists
   */
  private initializeStore(): void {
    if (!fs.existsSync(this.storePath)) {
      fs.mkdirSync(path.dirname(this.storePath), { recursive: true });
      fs.writeFileSync(this.storePath, JSON.stringify([]));
    }
  }

  /**
   * Append a new vote record.
   * Existing records are NEVER modified.
   */
  appendVote(vote: VoteRecord): void {
    const votes = this.readAllVotes();
    votes.push(vote);

    fs.writeFileSync(
      this.storePath,
      JSON.stringify(votes, null, 2),
    );
  }

  /**
   * Read full immutable vote log.
   */
  readAllVotes(): VoteRecord[] {
    const raw = fs.readFileSync(this.storePath, "utf8");
    return JSON.parse(raw) as VoteRecord[];
  }

  /**
   * Get latest vote per Aadhaar nullifier for a poll.
   *
   * This reconstructs the logical voting state
   * without mutating history.
   */
  getLatestVotesForPoll(
    pollId: string,
  ): Map<string, VoteRecord> {
    const votes = this.readAllVotes()
      .filter(v => v.pollId === pollId)
      .sort((a, b) => a.timestamp - b.timestamp);

    const latest = new Map<string, VoteRecord>();

    for (const vote of votes) {
      latest.set(vote.nullifier, vote);
    }

    return latest;
  }

  computeResults(
    pollId: string,
    optionCount: number,
  ): number[] {
    const latestVotes = this.getLatestVotesForPoll(pollId);

    const tally = Array(optionCount).fill(0);

    for (const vote of latestVotes.values()) {
      const option = this.decryptVote(vote.encryptedVote);
      tally[option]++;
    }

    return tally;
  }

  private decryptVote(ciphertext: string): number {
    const [, hexOption] = ciphertext.split(":");
    return parseInt(hexOption, 16);
  }

}
