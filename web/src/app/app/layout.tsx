import type { Metadata } from 'next';
import { AppShell } from '@/components/app/app-shell';

export const metadata: Metadata = { title: 'RentIt' };

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
