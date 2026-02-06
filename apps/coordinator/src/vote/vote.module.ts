import { Module } from "@nestjs/common";

import { VoteController } from "./vote.controller";
import { VoteService } from "./vote.service";
import { VoteStore } from "./vote.store";
import { NullifierService } from "./nullifier.service";

@Module({
  controllers: [VoteController],
  providers: [
    VoteService,
    VoteStore,
    NullifierService,
  ],
  exports: [
    VoteService,
    VoteStore,
  ],
})
export class VoteModule {}
