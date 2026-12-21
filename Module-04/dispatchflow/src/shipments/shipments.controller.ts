import { Controller, Post, Get, Patch, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ShipmentsService } from './shipments.service.js';
import { CreateShipmentDto, UpdateShipmentDto, AssignShipmentDto, UpdateShipmentStatusDto } from './dto/shipment.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles, UserRole } from '../common/decorators/roles.decorator.js';
import type { ShipmentStatus } from './shipments.types.js';

@ApiTags('Shipments')
@ApiBearerAuth()
@Controller('shipments')
export class ShipmentsController {
  constructor(private shipmentsService: ShipmentsService) {}

  @Roles('sender', 'admin')
  @Post()
  create(@Body() dto: CreateShipmentDto, @CurrentUser() user: { id: string; role: UserRole }) {
    return this.shipmentsService.create(dto, user);
  }

  @Get()
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(
    @CurrentUser() user: { id: string; role: UserRole },
    @Query('status') status?: ShipmentStatus,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.shipmentsService.findAll(user, { status, page, limit });
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: { id: string; role: UserRole }) {
    return this.shipmentsService.findOne(id, user);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateShipmentDto, @CurrentUser() user: { id: string; role: UserRole }) {
    return this.shipmentsService.update(id, dto, user);
  }

  @Roles('dispatcher', 'admin')
  @Post(':id/assign')
  assign(@Param('id') id: string, @Body() dto: AssignShipmentDto) {
    return this.shipmentsService.assignDispatcher(id, dto.dispatcherId);
  }

  @Roles('dispatcher', 'admin')
  @Post(':id/status')
  changeStatus(@Param('id') id: string, @Body() dto: UpdateShipmentStatusDto) {
    return this.shipmentsService.changeStatus(id, dto.status);
  }
}
