import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { AsyncMutex } from '../common/utils/async-mutex.js';
import { UserRole } from '../common/decorators/roles.decorator.js';
import { usersStore } from '../auth/auth.types.js';
import { ShipmentRecord, ShipmentStatus, shipmentsStore } from './shipments.types.js';
import { assertValidTransition } from './shipment-state-machine.js';
import { CreateShipmentDto, UpdateShipmentDto } from './dto/shipment.dto.js';

@Injectable()
export class ShipmentsService {
  private readonly mutex = new AsyncMutex();

  create(dto: CreateShipmentDto, user: { id: string; role: UserRole }) {
    const now = new Date().toISOString();
    const codeNum = Math.floor(100000 + Math.random() * 900000);
    const record: ShipmentRecord = {
      id: uuidv4(),
      trackingCode: 'DF-' + codeNum,
      senderId: user.id,
      dispatcherId: null,
      origin: dto.origin,
      destination: dto.destination,
      weightKg: dto.weightKg,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };
    shipmentsStore.set(record.id, record);
    return record;
  }

  findAll(user: { id: string; role: UserRole }, query?: { status?: ShipmentStatus; page?: string; limit?: string }) {
    const page = Math.max(1, Number(query?.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query?.limit || 10)));
    let items = Array.from(shipmentsStore.values());

    if (user.role === 'sender') {
      items = items.filter((s) => s.senderId === user.id);
    } else if (user.role === 'dispatcher') {
      items = items.filter((s) => s.dispatcherId === user.id || s.status === 'PENDING');
    }

    if (query?.status !== undefined) {
      items = items.filter((s) => s.status === query.status);
    }

    const total = items.length;
    const start = (page - 1) * limit;
    const data = items.slice(start, start + limit);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  findOne(id: string, user: { id: string; role: UserRole }) {
    const shipment = shipmentsStore.get(id);
    if (shipment === undefined) throw new NotFoundException('Shipment not found');
    if (user.role === 'sender' && shipment.senderId !== user.id) {
      throw new ForbiddenException('Access denied to this shipment');
    }
    return shipment;
  }

  update(id: string, dto: UpdateShipmentDto, user: { id: string; role: UserRole }) {
    const shipment = this.findOne(id, user);
    if (user.role === 'sender' && shipment.senderId !== user.id) {
      throw new ForbiddenException('Cannot edit another sender shipment');
    }
    if (shipment.status !== 'DRAFT' && shipment.status !== 'PENDING') {
      throw new BadRequestException('Shipment can only be edited while DRAFT or PENDING');
    }
    if (dto.origin !== undefined) shipment.origin = dto.origin;
    if (dto.destination !== undefined) shipment.destination = dto.destination;
    if (dto.weightKg !== undefined) shipment.weightKg = dto.weightKg;
    shipment.updatedAt = new Date().toISOString();
    shipmentsStore.set(id, shipment);
    return shipment;
  }

  async assignDispatcher(id: string, dispatcherId: string) {
    return this.mutex.runExclusive(() => {
      const shipment = shipmentsStore.get(id);
      if (shipment === undefined) throw new NotFoundException('Shipment not found');
      const dispatcher = usersStore.get(dispatcherId);
      const invalidDispatcher = dispatcher === undefined || (dispatcher.role !== 'dispatcher' && dispatcher.role !== 'admin');
      if (invalidDispatcher) throw new BadRequestException('Target user must be a valid dispatcher or admin');
      assertValidTransition(shipment.status, 'ASSIGNED');
      shipment.dispatcherId = dispatcherId;
      shipment.status = 'ASSIGNED';
      shipment.updatedAt = new Date().toISOString();
      shipmentsStore.set(id, shipment);
      return shipment;
    });
  }

  async changeStatus(id: string, nextStatus: ShipmentStatus) {
    return this.mutex.runExclusive(() => {
      const shipment = shipmentsStore.get(id);
      if (shipment === undefined) throw new NotFoundException('Shipment not found');
      assertValidTransition(shipment.status, nextStatus);
      shipment.status = nextStatus;
      shipment.updatedAt = new Date().toISOString();
      shipmentsStore.set(id, shipment);
      return shipment;
    });
  }
}
