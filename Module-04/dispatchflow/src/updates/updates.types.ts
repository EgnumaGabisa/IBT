import type { UserRole } from '../common/decorators/roles.decorator.js';

export type UpdateVisibility = 'public' | 'internal';

export interface ShipmentUpdateRecord {
  id: string;
  shipmentId: string;
  authorId: string;
  authorRole: UserRole;
  visibility: UpdateVisibility;
  message: string;
  createdAt: string;
}

export const updatesByShipmentStore = new Map<string, ShipmentUpdateRecord[]>();
