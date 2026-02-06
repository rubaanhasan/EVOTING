import { Module } from "@nestjs/common";

import { PollModule } from "./poll/poll.module";
import { VoteModule } from "./vote/vote.module";
import { ResultModule } from "./result/result.module";

@Module({
  imports: [
    PollModule,
    VoteModule,
    ResultModule,
  ],
})
export class AppModule {}
