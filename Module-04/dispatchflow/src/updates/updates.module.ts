import { Module } from '@nestjs/common';
import { UpdatesService } from './updates.service.js';
import { UpdatesController } from './updates.controller.js';

@Module({
  controllers: [UpdatesController],
  providers: [UpdatesService],
  exports: [UpdatesService],
})
export class UpdatesModule {}
