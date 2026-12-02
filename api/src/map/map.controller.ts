import { Body, Controller, Delete, Get, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { MapService } from './map.service.js';
import { NearbyMapQueryDto, UpdateMapPresenceDto } from './dto/map.dto.js';

@ApiTags('Map')
@ApiBearerAuth()
@Controller('map')
export class MapController {
  constructor(private mapService: MapService) {}

  @Get('nearby')
  @ApiOperation({
    summary:
      'Lenders (owners with live listings) and opted-in borrowers around a point',
  })
  nearby(@CurrentUser('id') userId: string, @Query() query: NearbyMapQueryDto) {
    return this.mapService.nearby(userId, query);
  }

  @Get('me')
  @ApiOperation({ summary: 'My map presence settings' })
  me(@CurrentUser('id') userId: string) {
    return this.mapService.getPresence(userId);
  }

  @Patch('me')
  @ApiOperation({
    summary: 'Update my location, note and whether I appear on the map',
  })
  update(@CurrentUser('id') userId: string, @Body() dto: UpdateMapPresenceDto) {
    return this.mapService.updatePresence(userId, dto);
  }

  @Delete('me')
  @ApiOperation({ summary: 'Hide me from the map and delete my stored location' })
  clear(@CurrentUser('id') userId: string) {
    return this.mapService.clearPresence(userId);
  }
}
