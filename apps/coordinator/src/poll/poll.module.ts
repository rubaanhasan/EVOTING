import { Module } from "@nestjs/common";
import { PollController } from "./poll.controller";
import { PollService } from "./poll.service";
import { PollStore } from "./poll.store";

@Module({
  controllers: [PollController],
  providers: [PollService,PollStore],
  exports: [PollService,PollStore],
})
export class PollModule {}
