import { IsString, MinLength, MaxLength, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { UpdateVisibility } from '../updates.types.js';

export class CreateUpdateDto {
  @ApiProperty({ example: 'Package arrived at sorting hub' })
  @IsString()
  @MinLength(2)
  @MaxLength(1000)
  message: string;

  @ApiPropertyOptional({ enum: ['public', 'internal'], default: 'public' })
  @IsOptional()
  @IsIn(['public', 'internal'])
  visibility?: UpdateVisibility;
}
