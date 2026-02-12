import { Module } from "@nestjs/common";
import { PollController } from "./poll.controller";
import { PollService } from "./poll.service";
import { PollStore } from "./poll.store";
import { VoteStore } from "../vote/vote.store";

@Module({
  controllers: [PollController],
  providers: [PollService,PollStore,VoteStore],
  exports: [PollService,PollStore],
})
export class PollModule {}
