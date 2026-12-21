export interface AttachmentRecord {
  id: string;
  shipmentId: string;
  uploaderId: string;
  originalName: string;
  storedFileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export const attachmentsByShipmentStore = new Map<string, AttachmentRecord[]>();
