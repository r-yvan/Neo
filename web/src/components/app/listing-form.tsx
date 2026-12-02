'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Crosshair, LoaderCircle, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/form';
import { Card } from '@/components/ui/layout';
import { api, errorMessage } from '@/lib/api';
import { CATEGORIES, category } from '@/lib/categories';
import { num, rwf } from '@/lib/format';
import { useLocations } from '@/lib/queries';
import type { CategoryCode, Equipment } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PhotoUploader } from './photo-uploader';

function splitLocation(loc?: string) {
  if (!loc) return { district: '', area: '' };
  const [district, ...rest] = loc.split(' - ');
  return { district: district.trim(), area: rest.join(' - ').trim() };
}

export function ListingForm({ initial }: { initial?: Equipment }) {
  const router = useRouter();
  const qc = useQueryClient();
  const locations = useLocations();
  const start = splitLocation(initial?.location);

  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [cat, setCat] = useState<CategoryCode>(initial?.category ?? 'CHAIRS');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [price, setPrice] = useState(initial ? String(num(initial.pricePerDay)) : '');
  const [deposit, setDeposit] = useState(initial?.depositAmount ? String(num(initial.depositAmount)) : '');
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 1));
  const [district, setDistrict] = useState(start.district);
  const [area, setArea] = useState(start.area);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(
    initial?.latitude != null && initial?.longitude != null ? { latitude: initial.latitude, longitude: initial.longitude } : null,
  );
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const locate = () => {
    if (!navigator.geolocation) return toast.error('Location isn’t available in this browser.');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: Number(pos.coords.latitude.toFixed(5)), longitude: Number(pos.coords.longitude.toFixed(5)) });
        setLocating(false);
        toast.success('Pickup point pinned');
      },
      () => {
        setLocating(false);
        toast.error('We couldn’t get your location. You can still save without it.');
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (title.trim().length < 3) e.title = 'Give it a clear name, like “Pagoda tent 10 × 20 m”.';
    if (!(Number(price) > 0)) e.price = 'Set a daily price.';
    if (!(Number(quantity) >= 1)) e.quantity = 'At least 1.';
    if (!district) e.district = 'Choose where renters pick it up.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    setSaving(true);
    const location = area.trim() ? `${district} - ${area.trim()}` : district;
    const body = {
      title: title.trim(),
      description: description.trim() || undefined,
      category: cat,
      quantity: Number(quantity),
      pricePerDay: Number(price),
      ...(deposit ? { depositAmount: Number(deposit) } : {}),
      location,
      ...(coords ?? {}),
    };
    try {
      if (!initial) {
        const created = await api<Equipment>('/equipment', { body: { ...body, images } });
        toast.success('Your listing is live');
        qc.invalidateQueries({ queryKey: ['equipment'] });
        router.replace(`/app/owner/listings/${created.id}`);
        return;
      }
      await api<Equipment>(`/equipment/${initial.id}`, { method: 'PATCH', body });
      // Photos have their own endpoints and no reorder call, so when the set or
      // the order changed, clear the old list and re-add the new one in order.
      const changed = images.length !== initial.images.length || images.some((u, i) => u !== initial.images[i]);
      if (changed) {
        for (const url of initial.images) {
          await api(`/equipment/${initial.id}/images/${encodeURIComponent(url)}`, { method: 'DELETE' });
        }
        if (images.length) await api(`/equipment/${initial.id}/images`, { body: { urls: images } });
      }
      toast.success('Listing saved');
      qc.invalidateQueries({ queryKey: ['equipment'] });
      qc.invalidateQueries({ queryKey: ['owner-listing', initial.id] });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const meta = category(cat);

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-5 sm:p-6">
        <h2 className="text-[15px] font-bold">Photos</h2>
        <p className="mb-4 mt-0.5 text-[13px] text-muted">Bright, honest photos get booked first. Show the real thing, set up if you can.</p>
        <PhotoUploader value={images} onChange={setImages} />
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="text-[15px] font-bold">What are you listing?</h2>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => setCat(c.code)}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-[12.5px] font-medium transition-colors',
                  cat === c.code ? 'border-accent bg-accent-soft text-accent' : 'border-line text-fg-2 hover:border-line-strong',
                )}
              >
                <Icon className="size-5" /> {c.label}
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex flex-col gap-4">
          <Field label="Title" error={errors.title}>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`e.g. ${meta.code === 'CHAIRS' ? 'White chiavari chairs (100 pcs)' : meta.plural}`} maxLength={90} invalid={Boolean(errors.title)} />
          </Field>
          <Field label="Description" optional hint="Size, condition, what’s included, setup help, pickup times.">
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} />
          </Field>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="text-[15px] font-bold">Price and stock</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Price per day (RWF)" error={errors.price} hint={!errors.price ? `Typical: ${rwf(meta.typicalPrice)}` : undefined}>
            <Input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} placeholder="15000" invalid={Boolean(errors.price)} />
          </Field>
          <Field label="Deposit (RWF)" optional hint="Refunded on return.">
            <Input inputMode="numeric" value={deposit} onChange={(e) => setDeposit(e.target.value.replace(/\D/g, ''))} placeholder="0" />
          </Field>
          <Field label="Units available" error={errors.quantity}>
            <Input inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value.replace(/\D/g, ''))} invalid={Boolean(errors.quantity)} />
          </Field>
        </div>
        {Number(price) > 0 && (
          <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3 text-[13px] text-muted">
            A 2-day rental of 1 unit earns you <span className="font-medium text-fg">{rwf(Number(price) * 2 * 0.9)}</span> after RentIt’s 10% commission.
          </p>
        )}
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="text-[15px] font-bold">Pickup location</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="District" error={errors.district}>
            <Select value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">Choose a district</option>
              {(locations.data ?? []).map((p) => (
                <optgroup key={p.province} label={p.province}>
                  {p.districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </optgroup>
              ))}
              {district && !(locations.data ?? []).some((p) => p.districts.includes(district)) && <option value={district}>{district}</option>}
            </Select>
          </Field>
          <Field label="Neighbourhood" optional>
            <Input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Kicukiro Centre" leading={<MapPin className="size-4" />} />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" size="sm" onClick={locate} disabled={locating}>
            {locating ? <LoaderCircle className="size-3.5 animate-spin" /> : <Crosshair className="size-3.5" />}
            {coords ? 'Update pin' : 'Use my current location'}
          </Button>
          <span className="text-[12.5px] text-muted">
            {coords ? `Pinned at ${coords.latitude}, ${coords.longitude}. Shown to renters as an area, never an exact address.` : 'Optional. Puts you on the Nearby map.'}
          </span>
        </div>
      </Card>

      <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface/90 p-3 pl-5 shadow-pop backdrop-blur-xl">
        <p className="hidden text-[13px] text-muted sm:block">{initial ? 'Changes go live as soon as you save.' : 'Listings go live right away.'}</p>
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {initial ? 'Save changes' : 'Publish listing'}
          </Button>
        </div>
      </div>
    </div>
  );
}
