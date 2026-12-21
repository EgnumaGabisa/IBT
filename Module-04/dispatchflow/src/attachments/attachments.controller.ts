import {
  Controller,
  Post,
  Get,
  Param,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  ApiTags,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';
import { AttachmentsService } from './attachments.service.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserRole } from '../common/decorators/roles.decorator.js';

@ApiTags('Attachments')
@ApiBearerAuth()
@Controller('shipments/:id/attachments')
export class AttachmentsController {
  constructor(private readonly attachmentsService: AttachmentsService) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['files'],
      properties: {
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          maxItems: 3,
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Files validated, processed, and saved' })
  @ApiResponse({ status: 400, description: 'Missing, oversized, or invalid file type' })
  @UseInterceptors(
    FilesInterceptor('files', 3, {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  upload(
    @Param('id') shipmentId: string,
    @UploadedFiles() files: Express.Multer.File[] | undefined,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }
    return this.attachmentsService.uploadFiles(shipmentId, files, user);
  }

  @Get()
  @ApiResponse({ status: 200, description: 'List shipment attachments' })
  list(
    @Param('id') shipmentId: string,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.attachmentsService.listFiles(shipmentId, user);
  }
}