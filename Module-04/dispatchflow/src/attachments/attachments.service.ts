import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { shipmentsStore } from '../shipments/shipments.types.js';
import type { UserRole } from '../common/decorators/roles.decorator.js';
import { AttachmentRecord, attachmentsByShipmentStore } from './attachments.types.js';

const MAX_FILES = 3;
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function hasValidImageMagicBytes(buf: Buffer): boolean {
  const isJpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp = buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return isJpeg || isPng || isWebp;
}

@Injectable()
export class AttachmentsService {
  private readonly uploadDir = path.resolve(process.cwd(), 'uploads');

  async uploadFiles(
    shipmentId: string,
    files: Express.Multer.File[],
    user: { id: string; role: UserRole },
  ) {
    const shipment = shipmentsStore.get(shipmentId);
    if (shipment === undefined) throw new NotFoundException('Shipment not found');
    if (user.role === 'sender' && shipment.senderId !== user.id) {
      throw new ForbiddenException('Cannot attach files to another sender shipment');
    }
    if (files === undefined || files.length === 0) {
      throw new BadRequestException('At least one image file is required');
    }

    const existing = attachmentsByShipmentStore.get(shipmentId) || [];
    if (existing.length + files.length > MAX_FILES) {
      throw new BadRequestException('Maximum ' + MAX_FILES + ' attachments allowed per shipment');
    }

    fs.mkdirSync(this.uploadDir, { recursive: true });
    const saved: AttachmentRecord[] = [];

    for (const file of files) {
      if (file.size > MAX_SIZE_BYTES) {
        throw new BadRequestException('File ' + file.originalname + ' exceeds 5MB limit');
      }
      if (!hasValidImageMagicBytes(file.buffer)) {
        throw new BadRequestException('Invalid image magic bytes in ' + file.originalname);
      }

      const id = uuidv4();
      const storedFileName = id + '.webp';
      const outPath = path.join(this.uploadDir, storedFileName);
      const webpBuffer = await sharp(file.buffer).webp({ quality: 82 }).toBuffer();
      fs.writeFileSync(outPath, webpBuffer);

      const record: AttachmentRecord = {
        id,
        shipmentId,
        uploaderId: user.id,
        originalName: file.originalname,
        storedFileName,
        mimeType: 'image/webp',
        sizeBytes: webpBuffer.length,
        createdAt: new Date().toISOString(),
      };
      existing.push(record);
      saved.push(record);
    }

    attachmentsByShipmentStore.set(shipmentId, existing);
    return saved;
  }

  listFiles(shipmentId: string, user: { id: string; role: UserRole }) {
    const shipment = shipmentsStore.get(shipmentId);
    if (shipment === undefined) throw new NotFoundException('Shipment not found');
    if (user.role === 'sender' && shipment.senderId !== user.id) {
      throw new ForbiddenException('Access denied');
    }
    return attachmentsByShipmentStore.get(shipmentId) || [];
  }
}
