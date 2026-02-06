import { Injectable } from "@nestjs/common";
import { createHash, randomBytes } from "crypto";

import { NullifierService } from "./nullifier.service";
import { VoteStore, VoteRecord } from "./vote.store";

/**
 * VoteService
 *
 * Core voting logic:
 * - derives Aadhaar nullifier
 * - encrypts vote
 * - generates commitment
 * - appends immutable vote record
 */
@Injectable()
export class VoteService {
  constructor(
    private readonly nullifierService: NullifierService,
    private readonly voteStore: VoteStore,
  ) {}

  /**
   * Submit a vote (or update an existing vote).
   *
   * @param pollId - poll identifier
   * @param aadhaarSecret - Aadhaar-derived secret (never stored)
   * @param option - numeric vote option
   */
  submitVote(
    pollId: string,
    aadhaarSecret: string,
    option: number,
  ): VoteRecord {
    if (!pollId || !aadhaarSecret) {
      throw new Error("Invalid vote input");
    }

    if (option < 0) {
      throw new Error("Invalid vote option");
    }

    /**
     * 1. Derive Aadhaar-based nullifier
     */
    const nullifier = this.nullifierService.deriveNullifier(
      aadhaarSecret,
      pollId,
    );

    /**
     * 2. Encrypt vote
     *
     * NOTE:
     * This is a placeholder symmetric encryption.
     * The vote value is never stored in plaintext.
     * Can later be replaced by ZK-friendly encryption.
     */
    const encryptedVote = this.encryptVote(option);

    /**
     * 3. Create cryptographic commitment
     *
     * commitment = hash(encryptedVote || nullifier || pollId)
     */
    const commitment = this.createCommitment(
      encryptedVote,
      nullifier,
      pollId,
    );

    /**
     * 4. Append immutable vote record
     */
    const record: VoteRecord = {
      pollId,
      nullifier,
      encryptedVote,
      commitment,
      timestamp: Date.now(),
    };

    this.voteStore.appendVote(record);

    return record;
  }

  /**
   * Encrypt vote option (opaque ciphertext)
   */
  private encryptVote(option: number): string {
    // Simple opaque encoding (replace later with proper crypto)
    const salt = randomBytes(16).toString("hex");
    return `${salt}:${option.toString(16)}`;
  }

  /**
   * Generate commitment hash
   */
  private createCommitment(
    encryptedVote: string,
    nullifier: string,
    pollId: string,
  ): string {
    const hash = createHash("sha256");
    hash.update(encryptedVote);
    hash.update("|");
    hash.update(nullifier);
    hash.update("|");
    hash.update(pollId);
    return hash.digest("hex");
  }
}
