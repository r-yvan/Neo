import { BadRequestException, Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { boundingBox, coarsen, haversineKm } from '../common/utils/geo.js';
import { NearbyMapQueryDto, UpdateMapPresenceDto } from './dto/map.dto.js';

/** Borrower pins disappear when their location has not been refreshed. */
const BORROWER_PRESENCE_DAYS = 30;
const MAX_PINS = 200;

const PRESENCE_SELECT = {
  latitude: true,
  longitude: true,
  locationLabel: true,
  showOnMap: true,
  mapNote: true,
  locationUpdatedAt: true,
} as const;

@Injectable()
export class MapService {
  constructor(private prisma: PrismaService) {}

  /**
   * Lenders are owners with live listings near the point. An owner gets one
   * pin per ~1 km area their gear is in (so pickup spots stay accurate);
   * listing coordinates are already public.
   * Borrowers are renters who opted in; their position is published rounded
   * to ~1 km and never more precisely.
   */
  async nearby(userId: string, query: NearbyMapQueryDto) {
    const radiusKm = query.radiusKm ?? 15;
    const layer = query.layer ?? 'all';
    const { latitude: lat, longitude: lng } = query;
    const box = boundingBox(lat, lng, radiusKm);

    const [lenders, borrowers] = await Promise.all([
      layer === 'borrowers' ? [] : this.lenders(userId, lat, lng, radiusKm, box),
      layer === 'lenders' ? [] : this.borrowers(userId, lat, lng, radiusKm, box),
    ]);

    return {
      center: { latitude: lat, longitude: lng },
      radiusKm,
      lenders,
      borrowers,
    };
  }

  private async lenders(
    userId: string,
    lat: number,
    lng: number,
    radiusKm: number,
    box: ReturnType<typeof boundingBox>,
  ) {
    const listings = await this.prisma.equipment.findMany({
      where: {
        deletedAt: null,
        isApproved: true,
        isAvailable: true,
        ownerId: { not: userId },
        latitude: { gte: box.minLat, lte: box.maxLat },
        longitude: { gte: box.minLng, lte: box.maxLng },
        owner: { isBanned: false, deletedAt: null },
      },
      select: {
        id: true,
        title: true,
        images: true,
        category: true,
        pricePerDay: true,
        location: true,
        latitude: true,
        longitude: true,
        isBoosted: true,
        owner: {
          select: {
            id: true,
            fullName: true,
            profileImage: true,
            averageRating: true,
            totalReviews: true,
            isVerified: true,
          },
        },
      },
      orderBy: [{ isBoosted: 'desc' }, { averageRating: 'desc' }],
      take: 1000,
    });

    type Group = {
      owner: (typeof listings)[number]['owner'];
      items: typeof listings;
    };
    const pins = new Map<string, Group>();
    for (const item of listings) {
      if (item.latitude == null || item.longitude == null) continue;
      if (haversineKm(lat, lng, item.latitude, item.longitude) > radiusKm) {
        continue;
      }
      const key = `${item.owner.id}:${coarsen(item.latitude, 2)},${coarsen(item.longitude, 2)}`;
      const group = pins.get(key) ?? { owner: item.owner, items: [] };
      group.items.push(item);
      pins.set(key, group);
    }

    return [...pins.entries()]
      .map(([pinId, { owner, items }]) => {
        const pinLat = items.reduce((s, i) => s + (i.latitude ?? 0), 0) / items.length;
        const pinLng = items.reduce((s, i) => s + (i.longitude ?? 0), 0) / items.length;
        const prices = items.map((i) => Number(i.pricePerDay));
        return {
          ...owner,
          pinId,
          latitude: coarsen(pinLat, 3),
          longitude: coarsen(pinLng, 3),
          distanceKm: coarsen(haversineKm(lat, lng, pinLat, pinLng), 1),
          locationLabel: items[0].location,
          listingCount: items.length,
          categories: [...new Set(items.map((i) => i.category))],
          minPricePerDay: Math.min(...prices),
          listings: items.slice(0, 3).map((i) => ({
            id: i.id,
            title: i.title,
            image: i.images[0] ?? null,
            category: i.category,
            pricePerDay: Number(i.pricePerDay),
          })),
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, MAX_PINS);
  }

  private async borrowers(
    userId: string,
    lat: number,
    lng: number,
    radiusKm: number,
    box: ReturnType<typeof boundingBox>,
  ) {
    const since = new Date(Date.now() - BORROWER_PRESENCE_DAYS * 86_400_000);
    const users = await this.prisma.user.findMany({
      where: {
        id: { not: userId },
        showOnMap: true,
        isBanned: false,
        deletedAt: null,
        roles: { has: UserRole.RENTER },
        locationUpdatedAt: { gte: since },
        latitude: { gte: box.minLat, lte: box.maxLat },
        longitude: { gte: box.minLng, lte: box.maxLng },
      },
      select: {
        id: true,
        fullName: true,
        profileImage: true,
        averageRating: true,
        totalReviews: true,
        isVerified: true,
        latitude: true,
        longitude: true,
        locationLabel: true,
        mapNote: true,
        locationUpdatedAt: true,
      },
      take: 1000,
    });

    return users
      .map((u) => {
        // Publish and measure from the coarse position only, so repeated
        // queries can't be used to triangulate someone's exact location.
        const cLat = coarsen(u.latitude as number, 2);
        const cLng = coarsen(u.longitude as number, 2);
        return {
          id: u.id,
          fullName: u.fullName,
          profileImage: u.profileImage,
          averageRating: u.averageRating,
          totalReviews: u.totalReviews,
          isVerified: u.isVerified,
          latitude: cLat,
          longitude: cLng,
          distanceKm: coarsen(haversineKm(lat, lng, cLat, cLng), 1),
          locationLabel: u.locationLabel,
          note: u.mapNote,
          activeAt: u.locationUpdatedAt,
        };
      })
      .filter((b) => b.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, MAX_PINS);
  }

  getPresence(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: PRESENCE_SELECT,
    });
  }

  async updatePresence(userId: string, dto: UpdateMapPresenceDto) {
    if ((dto.latitude == null) !== (dto.longitude == null)) {
      throw new BadRequestException('Send latitude and longitude together');
    }
    const current = await this.getPresence(userId);
    const hasCoords =
      dto.latitude != null || (current.latitude != null && current.longitude != null);
    if (dto.showOnMap === true && !hasCoords) {
      throw new BadRequestException('Share your location before appearing on the map');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.latitude != null
          ? {
              latitude: dto.latitude,
              longitude: dto.longitude,
              locationUpdatedAt: new Date(),
            }
          : {}),
        ...(dto.locationLabel !== undefined ? { locationLabel: dto.locationLabel || null } : {}),
        ...(dto.mapNote !== undefined ? { mapNote: dto.mapNote || null } : {}),
        ...(dto.showOnMap !== undefined
          ? {
              showOnMap: dto.showOnMap,
              // Turning visibility on refreshes the 30-day presence window.
              ...(dto.showOnMap ? { locationUpdatedAt: new Date() } : {}),
            }
          : {}),
      },
      select: PRESENCE_SELECT,
    });
  }

  /** Hide from the map and forget the stored location entirely. */
  clearPresence(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        showOnMap: false,
        latitude: null,
        longitude: null,
        locationLabel: null,
        mapNote: null,
        locationUpdatedAt: null,
      },
      select: PRESENCE_SELECT,
    });
  }
}
