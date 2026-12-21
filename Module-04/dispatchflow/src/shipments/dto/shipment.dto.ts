import { IsString, MinLength, MaxLength, IsNumber, Min, IsOptional, IsIn, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import type { ShipmentStatus } from '../shipments.types.js';

export class CreateShipmentDto {
  @ApiProperty({ example: 'Bole, Addis Ababa' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  origin: string;

  @ApiProperty({ example: 'Adama, Oromia' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  destination: string;

  @ApiProperty({ example: 4.5, minimum: 0.1 })
  @IsNumber()
  @Min(0.1)
  weightKg: number;
}

export class UpdateShipmentDto extends PartialType(CreateShipmentDto) {}

export class AssignShipmentDto {
  @ApiProperty({ example: 'dispatcher-user-uuid' })
  @IsString()
  @IsUUID()
  dispatcherId: string;
}

export class UpdateShipmentStatusDto {
  @ApiProperty({ enum: ['DRAFT', 'PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'] })
  @IsOptional()
  @IsIn(['DRAFT', 'PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'])
  status: ShipmentStatus;
}
