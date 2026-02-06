import {
  Body,
  Controller,
  Post,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import { WalletGuard } from "../auth/wallet.guard";
import { VoteService } from "./vote.service";

/**
 * VoteController
 *
 * Exposes vote submission API.
 */
@Controller("vote")
export class VoteController {
  constructor(private readonly voteService: VoteService) {}

  /**
   * Submit or update a vote.
   *
   * WalletGuard ensures the caller owns the wallet.
   */
  @UseGuards(WalletGuard)
  @Post("submit")
  submitVote(
    @Body()
    body: {
      pollId: string;
      aadhaarSecret: string;
      option: number;
    },
  ) {
    const { pollId, aadhaarSecret, option } = body;

    if (
      typeof pollId !== "string" ||
      typeof aadhaarSecret !== "string" ||
      typeof option !== "number"
    ) {
      throw new BadRequestException("Invalid vote payload");
    }

    try {
      return this.voteService.submitVote(
        pollId,
        aadhaarSecret,
        option,
      );
    } catch (err: any) {
      throw new BadRequestException(err.message);
    }
  }
}
