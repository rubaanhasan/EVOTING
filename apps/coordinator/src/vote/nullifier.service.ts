import { Injectable } from "@nestjs/common";
import { createHash } from "crypto";

/**
 * NullifierService
 *
 * Responsible for deriving Aadhaar-based nullifiers.
 * Aadhaar numbers are NEVER stored or returned.
 */
@Injectable()
export class NullifierService {
  /**
   * Domain separation constant
   * Prevents reuse in other contexts
   */
  private readonly DOMAIN = "EVOTING_NULLIFIER_V1";

  /**
   * Derive a deterministic nullifier
   *
   * @param aadhaarSecret - Aadhaar input (or ZK-verified secret)
   * @param pollId - Poll identifier
   * @returns hex string nullifier
   */
  deriveNullifier(
    aadhaarSecret: string,
    pollId: string,
  ): string {
    if (!aadhaarSecret || !pollId) {
      throw new Error("Invalid nullifier input");
    }

    const hash = createHash("sha256");

    hash.update(this.DOMAIN);
    hash.update("|");
    hash.update(pollId);
    hash.update("|");
    hash.update(aadhaarSecret);

    return hash.digest("hex");
  }
}
