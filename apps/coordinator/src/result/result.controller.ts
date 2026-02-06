import {
  Controller,
  Post,
  Body,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import { WalletGuard } from "../auth/wallet.guard";
import { ResultService } from "./result.service";

/**
 * ResultController
 *
 * Exposes result publication API.
 */
@Controller("result")
export class ResultController {
  constructor(
    private readonly resultService: ResultService,
  ) {}

  /**
   * Publish final results for a poll.
   *
   * Only callable by an authenticated wallet.
   * Poll smart contract enforces creator-only access.
   */
  @UseGuards(WalletGuard)
  @Post("publish")
  async publishResults(
    @Body()
    body: {
      pollAddress: string;
    },
  ) {
    const { pollAddress } = body;

    if (!pollAddress || typeof pollAddress !== "string") {
      throw new BadRequestException("Invalid poll address");
    }

    try {
      return await this.resultService.publishResults(
        pollAddress,
      );
    } catch (err: any) {
      throw new BadRequestException(err.message);
    }
  }
}
