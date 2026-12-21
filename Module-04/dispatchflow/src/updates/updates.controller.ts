import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UpdatesService } from './updates.service.js';
import { CreateUpdateDto } from './dto/create-update.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserRole } from '../common/decorators/roles.decorator.js';

@ApiTags('Updates')
@ApiBearerAuth()
@Controller('shipments/:id/updates')
export class UpdatesController {
  constructor(private updatesService: UpdatesService) {}

  @Post()
  create(
    @Param('id') shipmentId: string,
    @Body() dto: CreateUpdateDto,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.updatesService.create(shipmentId, dto, user);
  }

  @Get()
  findAll(
    @Param('id') shipmentId: string,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.updatesService.findAll(shipmentId, user);
  }
}
