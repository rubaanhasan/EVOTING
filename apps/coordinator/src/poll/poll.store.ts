import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";

export interface PollMetadata {
  pollAddress: string;
  title: string;
  options: string[];
  startTime: number;
  endTime: number;
  creator: string;
  published: boolean;
}

@Injectable()
export class PollStore {
  private readonly storePath: string;

  constructor() {
    this.storePath = path.resolve(
      process.cwd(),
      "storage",
      "polls.json",
    );

    if (!fs.existsSync(this.storePath)) {
      fs.mkdirSync(path.dirname(this.storePath), { recursive: true });
      fs.writeFileSync(this.storePath, JSON.stringify([]));
    }
  }

  save(metadata: PollMetadata) {
    const polls = this.getAll();
    polls.push(metadata);
    fs.writeFileSync(this.storePath, JSON.stringify(polls, null, 2));
  }

  getAll(): PollMetadata[] {
    return JSON.parse(fs.readFileSync(this.storePath, "utf8"));
  }

  getByAddress(address: string): PollMetadata | undefined {
    return this.getAll().find(
      (p) => p.pollAddress.toLowerCase() === address.toLowerCase(),
    );
  }

  deleteIfOwner(pollAddress: string, wallet: string) {
    const polls = this.getAll();
    const poll = polls.find(
        (p) => p.pollAddress === pollAddress,
    );

    if (!poll) {
        throw new Error("Poll not found");
    }

    if (poll.creator !== wallet) {
        throw new Error("Not authorized to delete this poll");
    }

    const updated = polls.filter(
        (p) => p.pollAddress !== pollAddress,
    );

    fs.writeFileSync(this.storePath, JSON.stringify(updated, null, 2));
    return { success: true };
  }

  markPublished(pollAddress: string) {
    const polls = this.getAll();
    const idx = polls.findIndex(p => p.pollAddress === pollAddress);
    if (idx === -1) throw new Error("Poll not found");

    polls[idx].published = true;
    fs.writeFileSync(this.storePath, JSON.stringify(polls, null, 2));
    return polls[idx];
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
