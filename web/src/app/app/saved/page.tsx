'use client';

import { Heart } from 'lucide-react';
import { EquipmentCard, EquipmentCardSkeleton } from '@/components/app/equipment-card';
import { LinkButton } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/display';
import { PageHeader } from '@/components/ui/layout';
import { useFavorites } from '@/lib/queries';

export default function SavedPage() {
  const favorites = useFavorites();
  const items = (favorites.query.data?.data ?? []).filter((f) => f.equipment?.title);

  return (
    <div>
      <PageHeader title="Saved" description="Gear you’ve shortlisted. Prices and availability stay live." />
      {favorites.query.isLoading ? (
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <EquipmentCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Heart className="size-6" />}
          title="Nothing saved yet"
          body="Tap the heart on any listing to keep it here while you compare."
          action={<LinkButton href="/app">Explore equipment</LinkButton>}
        />
      ) : (
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((f) => (
            <EquipmentCard key={f.id} item={f.equipment} saved onToggleSave={() => favorites.toggle(f.equipment.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
