export type ShipmentStatus = 'DRAFT' | 'PENDING' | 'ASSIGNED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';

export interface ShipmentRecord {
  id: string;
  trackingCode: string;
  senderId: string;
  dispatcherId: string | null;
  origin: string;
  destination: string;
  weightKg: number;
  status: ShipmentStatus;
  createdAt: string;
  updatedAt: string;
}

export const shipmentsStore = new Map<string, ShipmentRecord>();
