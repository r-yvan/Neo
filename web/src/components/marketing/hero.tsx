'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { BlurText } from '@/components/motion';
import { LinkButton } from '@/components/ui/button';
import { useCopy } from '@/lib/i18n';
import { HeroMockup } from './hero-mockup';
import { HeroScene } from './hero-scene';

export function Hero() {
  const t = useCopy();
  return (
    <>
      <section className="panel grid gap-3 p-3 lg:min-h-[max(680px,calc(100dvh-24px))] lg:grid-cols-[1fr_1.06fr]">
        <div className="flex flex-col justify-center px-4 pb-8 pt-28 sm:px-9 lg:pb-10 lg:pl-[clamp(48px,5.5vw,120px)] lg:pr-4 lg:pt-28">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="eyebrow mb-6 w-fit">
            {t.hero.eyebrow}
          </motion.p>
          <BlurText
            as="h1"
            immediate
            delay={0.1}
            className="display !tracking-[-0.085em] text-[clamp(40px,11.4vw,80px)] text-fg lg:text-[clamp(42px,4.5vw,92px)]"
            parts={[{ text: t.hero.line1 }, { br: true }, { text: t.hero.line2, className: 'text-faint pr-[0.06em]' }]}
          />
          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-5 max-w-[420px] text-pretty text-[15px] leading-[1.4] tracking-[-0.04em] text-muted lg:text-[clamp(15px,1.1vw,18px)]"
          >
            {t.hero.body}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="mt-8 flex flex-wrap items-center gap-2.5"
          >
            <LinkButton href="/app" size="xl" className="group max-sm:h-12 max-sm:px-5 max-sm:text-[15px]">
              {t.hero.find}
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
            </LinkButton>
            <LinkButton href="/sign-in?new=1&intent=owner" size="xl" variant="inverse" className="max-sm:h-12 max-sm:px-5 max-sm:text-[15px]">
              {t.hero.list}
            </LinkButton>
          </motion.div>
          <motion.a
            href="#check"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.95 }}
            className="group mt-7 inline-flex w-fit flex-wrap items-center gap-x-2 rounded-full text-[15px] font-bold tracking-[-0.03em]"
          >
            <span className="font-normal text-muted">{t.hero.check}</span>
            {t.hero.checkHint}
            <ArrowUpRight className="size-4 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </motion.a>
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-[14px] tracking-[-0.04em] text-muted"
          >
            {t.hero.facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-accent" /> {fact}
              </li>
            ))}
          </motion.ul>
        </div>
        <div className="hero-tile h-[96vw] max-h-[720px] lg:h-auto lg:max-h-none">
          <HeroScene />
        </div>
      </section>

      {/* the web app inside its glowing frame */}
      <section className="panel relative isolate px-3 pb-12 pt-20 sm:px-10 sm:pb-24 sm:pt-28">
        <div className="relative z-10 mx-auto mb-12 flex max-w-[1180px] flex-col gap-6 sm:mb-16 lg:flex-row lg:items-end lg:justify-between">
          <BlurText
            className="display max-w-[760px] px-3 text-[clamp(36px,4.6vw,70px)] sm:px-0"
            parts={[{ text: t.preview.title1 }, { br: true }, { text: t.preview.title2, className: 'text-faint' }]}
          />
          <p className="max-w-[330px] px-3 text-[17px] leading-[1.35] tracking-[-0.03em] text-muted sm:px-0">
            {t.preview.body}
          </p>
        </div>
        {/* no blur filter here: it would clip the frame's glow */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-[1180px]"
        >
          <HeroMockup />
        </motion.div>
      </section>
    </>
  );
}
