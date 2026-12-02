import { cn } from '@/lib/utils';

export function Section({
  id,
  className,
  children,
  flip,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
  /** Paint the panel in the opposite colour scheme. */
  flip?: boolean;
}) {
  return (
    <section id={id} className={cn('panel relative scroll-mt-3', flip && 'flip', className)}>
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-10 sm:py-32">{children}</div>
    </section>
  );
}
