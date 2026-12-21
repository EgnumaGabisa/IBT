import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { shipmentsStore } from '../shipments/shipments.types.js';
import { RealtimeGateway } from '../realtime/realtime.gateway.js';
import type { UserRole } from '../common/decorators/roles.decorator.js';
import { CreateUpdateDto } from './dto/create-update.dto.js';
import { ShipmentUpdateRecord, updatesByShipmentStore } from './updates.types.js';

@Injectable()
export class UpdatesService {
  constructor(private readonly realtime: RealtimeGateway) {}

  create(shipmentId: string, dto: CreateUpdateDto, user: { id: string; role: UserRole }) {
    const shipment = shipmentsStore.get(shipmentId);
    if (shipment === undefined) throw new NotFoundException('Shipment not found');

    const visibility = dto.visibility || 'public';
    if (visibility === 'internal' && user.role === 'sender') {
      throw new ForbiddenException('Senders cannot create internal notes');
    }
    if (user.role === 'sender' && shipment.senderId !== user.id) {
      throw new ForbiddenException('You can only post updates to your own shipment');
    }

    const record: ShipmentUpdateRecord = {
      id: uuidv4(),
      shipmentId,
      authorId: user.id,
      authorRole: user.role,
      visibility,
      message: dto.message,
      createdAt: new Date().toISOString(),
    };

    const list = updatesByShipmentStore.get(shipmentId) || [];
    list.push(record);
    updatesByShipmentStore.set(shipmentId, list);

    if (visibility === 'public') {
      this.realtime.emitShipmentUpdated(shipmentId, { event: 'update_added', update: record });
    }
    return record;
  }

  findAll(shipmentId: string, user: { id: string; role: UserRole }) {
    const shipment = shipmentsStore.get(shipmentId);
    if (shipment === undefined) throw new NotFoundException('Shipment not found');
    if (user.role === 'sender' && shipment.senderId !== user.id) {
      throw new ForbiddenException('You can only view updates for your own shipment');
    }

    const list = updatesByShipmentStore.get(shipmentId) || [];
    if (user.role === 'sender') {
      return list.filter((item) => item.visibility === 'public');
    }
    return list;
  }
}
