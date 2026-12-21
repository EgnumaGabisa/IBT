import { Module } from "@nestjs/common";
import { DispatchAiService } from "./dispatch-ai.service.js";

@Module({
  providers: [DispatchAiService],
  exports: [DispatchAiService],
})
export class AiModule {}
