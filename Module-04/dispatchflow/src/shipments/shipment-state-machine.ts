import { BadRequestException } from '@nestjs/common';
import { ShipmentStatus } from './shipments.types.js';

const ALLOWED_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  DRAFT: ['PENDING', 'CANCELLED'],
  PENDING: ['ASSIGNED', 'CANCELLED'],
  ASSIGNED: ['IN_TRANSIT', 'CANCELLED'],
  IN_TRANSIT: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

export function assertValidTransition(current: ShipmentStatus, next: ShipmentStatus): void {
  if (current === next) return;
  const allowed = ALLOWED_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new BadRequestException('Invalid status transition from ' + current + ' to ' + next);
  }
}
