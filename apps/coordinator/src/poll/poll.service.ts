import { Injectable } from "@nestjs/common";
import { ethers } from "ethers";
import { CreatePollDto } from "./poll.dto";
import { PollStore } from "./poll.store";
import { VoteStore } from "../vote/vote.store";


const PollFactoryArtifact =require("../../abi/PollFactory.json") ;

/**
 * PollService
 *
 * Handles all blockchain interactions related to polls.
 */
@Injectable()
export class PollService {
  private readonly provider: ethers.JsonRpcProvider;
  private readonly signer: ethers.Wallet;
  private readonly pollFactory: ethers.Contract;
  

  constructor(private readonly pollStore: PollStore, private readonly voteStore: VoteStore) {
    /**
     * Blockchain provider
     */
    this.provider = new ethers.JsonRpcProvider(
      process.env.RPC_URL,
    );

    /**
     * Coordinator signer
     * (used only to relay transactions, not for identity)
     */
    this.signer = new ethers.Wallet(
      process.env.COORDINATOR_PRIVATE_KEY!,
      this.provider,
    );

    /**
     * PollFactory contract instance
     */
    this.pollFactory = new ethers.Contract(
      process.env.POLL_FACTORY_ADDRESS!,
      PollFactoryArtifact.abi,
      this.signer,
    );
  }

  /**
   * Create a new poll on-chain
   */

  async publishResults(
    pollAddress: string,
    caller: string,
  ) {
    const poll = this.pollStore.getByAddress(pollAddress);
    if (!poll) {
      throw new Error("Poll not found");
    }

    const now = Math.floor(Date.now() / 1000);

    if (now < poll.endTime) {
      throw new Error("Poll has not ended yet");
    }

    if (poll.creator !== caller.toLowerCase()) {
      throw new Error("Only poll creator can publish results");
    }

    if (poll.published) {
      throw new Error("Results already published");
    }

    this.pollStore.markPublished(pollAddress);

    return { success: true };
  }

  getResults(pollAddress: string) {
    const poll = this.pollStore.getByAddress(pollAddress);

    if (!poll) {
      throw new Error("Poll not found");
    }

    const optionCount = poll.options.length;

    const tally = this.voteStore.computeResults(
      pollAddress,
      optionCount,
    );

    return {
      pollAddress,
      tally,
      totalVotes: tally.reduce((a, b) => a + b, 0),
    };
  }


  async createPoll(dto: CreatePollDto, walletAddress: string,) {
    const { title, startTime, endTime, options } = dto;

    if (startTime >= endTime) {
      throw new Error("startTime must be before endTime");
    }

    if (options.length < 2) {
      throw new Error("At least two options are required");
    }

    /**
     * Read required poll creation fee from contract
     */
    const creationFee: bigint =
      await this.pollFactory.pollCreationFee();

    /**
     * Send transaction to blockchain
     */
    const tx = await this.pollFactory.createPoll(
      title,
      startTime,
      endTime,
      options.length,
      {
        value: creationFee,
      },
    );

    const receipt = await tx.wait();

    /**
     * Extract PollCreated event
     */
    const parsedLogs = receipt.logs
      .map((log: any) => {
        try {
          return this.pollFactory.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    const event = parsedLogs.find(
      (e: any) => e.name === "PollCreated",
    );

    if (!event) {
      throw new Error("PollCreated event not found");
    }
    const pollAddress = event.args.pollAddress;

    

    this.pollStore.save({
    pollAddress,
    title,
    options,
    startTime,
    endTime,
    creator: walletAddress.toLowerCase(),
    published: false,
  });

  

    return {
      pollAddress,
      creator: event.args.creator,
      title: event.args.title,
      startTime: Number(event.args.startTime),
      endTime: Number(event.args.endTime),
      optionCount: Number(event.args.optionCount),
      transactionHash: receipt.hash,
    };

    
  }
      getStatus(poll: {
    startTime: number;
    endTime: number;
    published: boolean;
    }) {
    const now = Math.floor(Date.now() / 1000);

    if (poll.published) return "PUBLISHED";
    if (now < poll.startTime) return "UPCOMING";
    if (now >= poll.startTime && now < poll.endTime) return "ACTIVE";
    return "ENDED";
    }

  
}
