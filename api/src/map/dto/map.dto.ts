import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

export const MAP_LAYERS = ['all', 'lenders', 'borrowers'] as const;
export type MapLayer = (typeof MAP_LAYERS)[number];

export class NearbyMapQueryDto {
  @ApiProperty({ example: -1.9441 })
  @IsLatitude()
  latitude: number;

  @ApiProperty({ example: 30.0619 })
  @IsLongitude()
  longitude: number;

  @ApiPropertyOptional({ default: 15, minimum: 1, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  radiusKm?: number;

  @ApiPropertyOptional({ enum: MAP_LAYERS, default: 'all' })
  @IsOptional()
  @IsIn(MAP_LAYERS)
  layer?: MapLayer;
}

export class UpdateMapPresenceDto {
  @ApiPropertyOptional({ example: -1.9536 })
  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ example: 30.0921 })
  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({ example: 'Kigali - Remera', maxLength: 80 })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  locationLabel?: string;

  @ApiPropertyOptional({
    description: 'Appear on the map as a borrower (opt-in).',
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  showOnMap?: boolean;

  @ApiPropertyOptional({
    example: 'Need 100 chairs + a tent for a wedding on Saturday',
    maxLength: 140,
  })
  @IsOptional()
  @IsString()
  @MaxLength(140)
  mapNote?: string;
}
