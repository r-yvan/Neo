'use client';

import { useState } from 'react';
import { BookingList } from '@/components/app/booking-ui';
import { PageHeader, Segmented } from '@/components/ui/layout';
import { useAuth } from '@/lib/auth';

export default function BookingsPage() {
  const { hasRole } = useAuth();
  const [view, setView] = useState<'renter' | 'owner'>('renter');
  const owner = hasRole('OWNER');

  return (
    <div>
      <PageHeader
        title="Bookings"
        description={view === 'renter' ? 'Everything you’ve rented, its status and its receipt.' : 'Requests and rentals for your listings.'}
        actions={
          owner ? (
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { value: 'renter', label: 'Renting' },
                { value: 'owner', label: 'My items' },
              ]}
            />
          ) : undefined
        }
      />
      <BookingList key={view} as={view} />
    </div>
  );
}
