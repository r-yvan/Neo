'use client';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo } from 'react';
import { Circle, MapContainer, Marker, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { initials } from '@/lib/format';
import type { MapBorrower, MapLender } from '@/lib/types';

export type Pin = { kind: 'lender'; data: MapLender } | { kind: 'borrower'; data: MapBorrower };

function pinIcon(pin: Pin, active: boolean) {
  const lender = pin.kind === 'lender';
  const label = lender ? String((pin.data as MapLender).listingCount || '') : initials(pin.data.fullName);
  const bg = lender ? '#F4442E' : '#0a0a0a';
  const size = active ? 40 : 32;
  return L.divIcon({
    className: '',
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size + 6],
    html: `<div style="position:relative;width:${size}px;height:${size + 8}px;transition:transform .2s">
      <div style="width:${size}px;height:${size}px;border-radius:999px;background:${bg};color:#fff;display:grid;place-items:center;font:700 ${active ? 13 : 11}px var(--font-satoshi);box-shadow:0 0 0 ${active ? 5 : 3}px rgba(255,255,255,.95),0 8px 18px -6px rgba(0,0,0,.45)">${label}</div>
      <div style="position:absolute;left:50%;bottom:0;width:8px;height:8px;margin-left:-4px;border-radius:4px;background:${bg};transform:rotate(45deg)"></div>
    </div>`,
  });
}

function Fly({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [center, zoom, map]);
  return null;
}

export default function NearbyMap({
  center,
  radiusKm,
  pins,
  activeKey,
  onSelect,
  me,
}: {
  center: [number, number];
  radiusKm: number;
  pins: Pin[];
  activeKey: string | null;
  onSelect: (key: string) => void;
  me: [number, number] | null;
}) {
  const zoom = radiusKm <= 5 ? 13 : radiusKm <= 10 ? 12 : radiusKm <= 25 ? 11 : 10;
  const active = pins.find((p) => keyOf(p) === activeKey);
  const focus: [number, number] = useMemo(
    () => (active ? [active.data.latitude, active.data.longitude] : center),
    [active, center],
  );
  const meIcon = useMemo(
    () =>
      L.divIcon({
        className: '',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
        html: '<div style="width:18px;height:18px;border-radius:999px;background:#f4442e;box-shadow:0 0 0 4px rgba(244,68,46,.25),0 0 0 2px #fff inset"></div>',
      }),
    [],
  );

  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom className="size-full" zoomControl={false} attributionControl>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Fly center={focus} zoom={active ? Math.max(zoom, 13) : zoom} />
      <Circle
        center={center}
        radius={radiusKm * 1000}
        pathOptions={{ color: '#F4442E', weight: 1, opacity: 0.5, fillColor: '#F4442E', fillOpacity: 0.04 }}
      />
      {me && <Marker position={me} icon={meIcon} />}
      {pins.map((p) => {
        const k = keyOf(p);
        return (
          <Marker
            key={k}
            position={[p.data.latitude, p.data.longitude]}
            icon={pinIcon(p, k === activeKey)}
            zIndexOffset={k === activeKey ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(k) }}
          >
            <Tooltip direction="top" offset={[0, -36]}>
              {p.data.fullName}
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export function keyOf(p: Pin) {
  return p.kind === 'lender' ? `l-${(p.data as MapLender).pinId ?? p.data.id}` : `b-${p.data.id}`;
}
