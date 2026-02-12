import {
  Body,
  Controller,
  Post,
  UseGuards,
  BadRequestException,
  Get,
  Req,
  NotFoundException,
  Param,
} from "@nestjs/common";
import { WalletGuard } from "../auth/wallet.guard";
import { PollService } from "./poll.service";
import { CreatePollDto } from "./poll.dto";
import { PollStore } from "./poll.store";

/**
 * PollController
 *
 * Handles poll creation and poll-related APIs.
 */
@Controller("poll")
export class PollController {
  constructor(
    private readonly pollService: PollService,
    private readonly pollStore: PollStore,
  ) {}

  /**
   * Create a new poll
   *
   * WalletGuard ensures the caller owns the wallet.
   */
  @Get("list")
  listPolls() {
    return this.pollStore.getAll();
  }
  @UseGuards(WalletGuard)
  @Post("create")
  async createPoll(
    @Body() dto: CreatePollDto,
    @Body() _: any,
    @Req() req: Request & { walletAddress: string },
  ) {
    try {
      return await this.pollService.createPoll(dto, req.walletAddress);
    } catch (err: any) {
      throw new BadRequestException(err.message);
    }
  }
  @UseGuards(WalletGuard)
  @Post("delete")
  deletePoll(@Body() body: { pollAddress: string }, @Req() req: any) {
    const wallet = req.walletAddress.toLowerCase();
    return this.pollStore.deleteIfOwner(body.pollAddress, wallet);
  }
  @UseGuards(WalletGuard)
  @Post("publish")
  publish(@Body() body: { pollAddress: string }, @Req() req: any) {
    return this.pollService.publishResults(body.pollAddress, req.walletAddress);
  }

  @Get(":address")
  getPoll(@Param("address") address: string) {
    const poll = this.pollStore.getByAddress(address);
    if (!poll) {
      throw new NotFoundException("Poll not found");
    }

    return {
      ...poll,
      status: this.pollService.getStatus(poll),
    };
  }

  @Get(":address/results")
  getResults(@Param("address") address: string) {
    const poll = this.pollStore.getByAddress(address);
    if (!poll) {
      throw new NotFoundException("Poll not found");
    }

    if (!poll.published) {
      throw new BadRequestException("Results not published yet");
    }

    return this.pollService.getResults(address);
  }
}
