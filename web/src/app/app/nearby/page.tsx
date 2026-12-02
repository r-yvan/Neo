'use client';

import { useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Eye, EyeOff, LocateFixed, MapPin, MessageCircle, Store } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { Pin } from '@/components/app/nearby-map';
import { Button, LinkButton } from '@/components/ui/button';
import { Avatar, Badge, EmptyState, Skeleton } from '@/components/ui/display';
import { Field, Input, Select, Switch } from '@/components/ui/form';
import { Card, PageHeader, Segmented } from '@/components/ui/layout';
import { Modal } from '@/components/ui/overlay';
import { api, errorMessage } from '@/lib/api';
import { category } from '@/lib/categories';
import { rwf, timeAgo } from '@/lib/format';
import { useApiQuery } from '@/lib/queries';
import type { MapBorrower, MapLender, MapNearby, MapPresence } from '@/lib/types';
import { cn } from '@/lib/utils';

const NearbyMap = dynamic(() => import('@/components/app/nearby-map'), {
  ssr: false,
  loading: () => <div className="skeleton size-full" />,
});

const KIGALI: [number, number] = [-1.9441, 30.0619];
type Layer = 'all' | 'lenders' | 'borrowers';

function keyOf(p: Pin) {
  return p.kind === 'lender' ? `l-${(p.data as MapLender).pinId ?? p.data.id}` : `b-${p.data.id}`;
}

export default function NearbyPage() {
  const qc = useQueryClient();
  const [center, setCenter] = useState<[number, number]>(KIGALI);
  const [me, setMe] = useState<[number, number] | null>(null);
  const [radius, setRadius] = useState(25);
  const [layer, setLayer] = useState<Layer>('all');
  const [active, setActive] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [presenceOpen, setPresenceOpen] = useState(false);

  const nearby = useApiQuery<MapNearby>(['map', center[0], center[1], radius, layer], '/map/nearby', {
    latitude: center[0],
    longitude: center[1],
    radiusKm: radius,
    layer,
  });
  const presence = useApiQuery<MapPresence>(['map', 'me'], '/map/me');

  const pins: Pin[] = useMemo(() => {
    const d = nearby.data;
    if (!d) return [];
    return [
      ...d.lenders.map((x) => ({ kind: 'lender' as const, data: x })),
      ...d.borrowers.map((x) => ({ kind: 'borrower' as const, data: x })),
    ].sort((a, b) => a.data.distanceKm - b.data.distanceKm);
  }, [nearby.data]);

  const locate = () => {
    if (!navigator.geolocation) return toast.error('Location isn’t available in this browser.');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setMe(p);
        setCenter(p);
        setLocating(false);
      },
      () => {
        setLocating(false);
        toast.error('Location permission was denied. Showing Kigali.');
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div>
      <PageHeader
        title="Nearby"
        description="Lenders with gear around you, and hosts looking for equipment."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setPresenceOpen(true)}>
              {presence.data?.showOnMap ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
              {presence.data?.showOnMap ? 'You’re on the map' : 'Show me on the map'}
            </Button>
            <Button size="sm" onClick={locate} loading={locating}>
              <LocateFixed className="size-3.5" /> My location
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={layer}
          onChange={setLayer}
          size="sm"
          options={[
            { value: 'all', label: 'Everyone' },
            { value: 'lenders', label: 'Lenders', count: nearby.data?.lenders.length },
            { value: 'borrowers', label: 'Hosts', count: nearby.data?.borrowers.length },
          ]}
        />
        <Select value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-40 [&_select]:h-9 [&_select]:text-[13.5px]">
          {[5, 10, 25, 50].map((r) => (
            <option key={r} value={r}>
              Within {r} km
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="relative isolate h-[440px] overflow-hidden rounded-3xl border border-line shadow-card lg:h-[calc(100dvh-260px)] lg:min-h-[520px]">
          <NearbyMap center={center} radiusKm={radius} pins={pins} activeKey={active} onSelect={setActive} me={me} />
          {nearby.isFetching && (
            <span className="absolute left-3 top-3 z-[500] rounded-full bg-surface/90 px-3 py-1 text-[12px] text-muted shadow backdrop-blur">Updating…</span>
          )}
        </div>

        <div className="flex max-h-[calc(100dvh-260px)] min-h-[200px] flex-col gap-2 overflow-y-auto lg:pr-1">
          {nearby.isLoading ? (
            Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)
          ) : nearby.isError ? (
            <p className="rounded-2xl border border-danger/20 bg-danger-soft p-4 text-[13.5px]">{errorMessage(nearby.error)}</p>
          ) : pins.length === 0 ? (
            <EmptyState icon={<MapPin className="size-6" />} title="No one in range" body="Widen the radius or move the map to another area." />
          ) : (
            pins.map((p) => {
              const k = keyOf(p);
              const isActive = k === active;
              return (
                <Card
                  key={k}
                  className={cn('cursor-pointer p-4 transition-colors', isActive ? 'border-accent ring-4 ring-accent-soft' : 'hover:border-line-strong')}
                  onClick={() => setActive(k)}
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={p.data.fullName} src={p.data.profileImage} size={38} tone={p.kind === 'lender' ? 'accent' : 'ink'} />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-[14.5px] font-medium">
                        {p.data.fullName} {p.data.isVerified && <BadgeCheck className="size-3.5 shrink-0 text-success" />}
                      </p>
                      <p className="truncate text-[12.5px] text-muted">
                        {p.data.distanceKm.toFixed(1)} km · {p.data.locationLabel ?? 'Nearby'}
                      </p>
                    </div>
                    <Badge tone={p.kind === 'lender' ? 'accent' : 'neutral'}>{p.kind === 'lender' ? 'Lender' : 'Host'}</Badge>
                  </div>
                  {p.kind === 'lender' ? (
                    <div className="mt-3">
                      <div className="flex flex-wrap gap-1">
                        {(p.data as MapLender).categories.slice(0, 4).map((c) => (
                          <span key={c} className="rounded-full bg-surface-3 px-2 py-0.5 text-[11.5px] text-fg-2">
                            {category(c).label}
                          </span>
                        ))}
                      </div>
                      <p className="mt-2 text-[12.5px] text-muted">
                        {(p.data as MapLender).listingCount} listings · from {rwf((p.data as MapLender).minPricePerDay)}/day
                      </p>
                      {isActive && (
                        <div className="mt-3 flex gap-2">
                          <LinkButton href={`/app/u/${p.data.id}`} size="sm" variant="secondary" className="flex-1">
                            <Store className="size-3.5" /> See gear
                          </LinkButton>
                          <LinkButton href={`/app/messages?with=${p.data.id}`} size="sm" className="flex-1">
                            <MessageCircle className="size-3.5" /> Message
                          </LinkButton>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-3">
                      {(p.data as MapBorrower).note && (
                        <p className="rounded-xl bg-surface-2 px-3 py-2 text-[13px] text-fg-2">“{(p.data as MapBorrower).note}”</p>
                      )}
                      {(p.data as MapBorrower).activeAt && (
                        <p className="mt-1.5 text-[11.5px] text-faint">Active {timeAgo((p.data as MapBorrower).activeAt!)}</p>
                      )}
                      {isActive && (
                        <LinkButton href={`/app/messages?with=${p.data.id}`} size="sm" className="mt-3 w-full">
                          <MessageCircle className="size-3.5" /> Offer your gear
                        </LinkButton>
                      )}
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      </div>

      <PresenceModal
        key={presence.data ? `p-${presence.data.showOnMap}-${presence.data.locationUpdatedAt ?? ''}` : 'loading'}
        open={presenceOpen}
        onClose={() => setPresenceOpen(false)}
        presence={presence.data}
        position={me}
        onSaved={() => {
          qc.invalidateQueries({ queryKey: ['map'] });
        }}
        onLocate={locate}
      />
    </div>
  );
}

function PresenceModal({
  open,
  onClose,
  presence,
  position,
  onSaved,
  onLocate,
}: {
  open: boolean;
  onClose: () => void;
  presence?: MapPresence;
  position: [number, number] | null;
  onSaved: () => void;
  onLocate: () => void;
}) {
  const [show, setShow] = useState(presence?.showOnMap ?? false);
  const [label, setLabel] = useState(presence?.locationLabel ?? '');
  const [note, setNote] = useState(presence?.mapNote ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      if (!show) {
        await api('/map/me', { method: 'DELETE' });
        toast.success('You’re hidden and your location was erased.');
      } else {
        const lat = position?.[0] ?? presence?.latitude;
        const lng = position?.[1] ?? presence?.longitude;
        if (lat == null || lng == null) {
          toast.message('Tap “My location” first so we know where to place you.');
          setSaving(false);
          onLocate();
          return;
        }
        await api('/map/me', {
          method: 'PATCH',
          body: { latitude: lat, longitude: lng, showOnMap: true, locationLabel: label.trim() || undefined, mapNote: note.trim() || undefined },
        });
        toast.success('You’re on the map. Lenders nearby can reach you.');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={<Eye className="size-5" />}
      title="Show me on the map"
      description="Let lenders near you know you’re planning an event. Your position is rounded to about 1 km and disappears after 30 days."
      footer={
        <Button loading={saving} onClick={save}>
          Save
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between rounded-xl border border-line p-3.5">
          <span className="text-[14px] font-medium">Visible to lenders</span>
          <Switch checked={show} onChange={setShow} label="Visible to lenders" />
        </div>
        {show && (
          <>
            <Field label="Area" optional>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Kigali · Kimihurura" maxLength={80} />
            </Field>
            <Field label="What do you need?" optional hint="Shown on your pin, up to 140 characters.">
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tent and 80 chairs for a graduation, 14 Dec" maxLength={140} />
            </Field>
            <Link href="#" onClick={(e) => (e.preventDefault(), onLocate())} className="text-[13px] font-medium text-accent">
              {position ? 'Location ready ✓' : 'Use my current location'}
            </Link>
          </>
        )}
      </div>
    </Modal>
  );
}
