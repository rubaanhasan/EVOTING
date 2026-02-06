import { Module } from "@nestjs/common";

import { ResultController } from "./result.controller";
import { ResultService } from "./result.service";
import { VoteModule } from "../vote/vote.module";

@Module({
  imports: [VoteModule],
  controllers: [ResultController],
  providers: [ResultService],
})
export class ResultModule {}
