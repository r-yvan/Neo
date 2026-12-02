import { AppShowcase } from '@/components/marketing/app-showcase';
import { Categories } from '@/components/marketing/categories';
import { Faq } from '@/components/marketing/faq';
import { Features } from '@/components/marketing/features';
import { FinalCta } from '@/components/marketing/final-cta';
import { Hero } from '@/components/marketing/hero';
import { Mission } from '@/components/marketing/mission';
import { Owners } from '@/components/marketing/owners';
import { Problem } from '@/components/marketing/problem';
import { RentCheck } from '@/components/marketing/rent-check';
import { SiteFooter } from '@/components/marketing/site-footer';
import { SiteNav } from '@/components/marketing/site-nav';

export default function HomePage() {
  return (
    <>
      <SiteNav />
      <main className="flex flex-col gap-3 p-3">
        <Hero />
        <AppShowcase />
        <Problem />
        <Mission />
        <Categories />
        <RentCheck />
        <Features />
        <Owners />
        <Faq />
        <FinalCta />
        <SiteFooter />
      </main>
    </>
  );
}
