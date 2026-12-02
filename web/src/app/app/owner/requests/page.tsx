'use client';

import { BookingList } from '@/components/app/booking-ui';
import { PageHeader } from '@/components/ui/layout';

export default function OwnerRequestsPage() {
  return (
    <div>
      <PageHeader title="Requests" description="Booking requests and rentals for your listings. Fast replies rank you higher." />
      <BookingList as="owner" />
    </div>
  );
}
