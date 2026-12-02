'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { ListingForm } from '@/components/app/listing-form';
import { PageHeader } from '@/components/ui/layout';

export default function NewListingPage() {
  return (
    <div className="max-w-[860px]">
      <Link href="/app/owner/listings" className="mb-6 inline-flex items-center gap-1.5 text-[14px] text-fg-2 hover:text-fg">
        <ArrowLeft className="size-4" /> Listings
      </Link>
      <PageHeader title="New listing" description="Free to list. RentIt keeps 10% only when a rental is paid." />
      <ListingForm />
    </div>
  );
}
