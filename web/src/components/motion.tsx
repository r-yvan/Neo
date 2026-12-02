'use client';

import { animate, motion, useInView, useReducedMotion, type Variants } from 'motion/react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------ blur words */

export type TextPart = string | { text: string; className?: string } | { br: true };

const wordVariants: Variants = {
  hidden: { opacity: 0, filter: 'blur(12px)', y: '0.25em' },
  shown: { opacity: 1, filter: 'blur(0px)', y: '0em', transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
};

interface BlurTextProps {
  parts: TextPart[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  immediate?: boolean;
  stagger?: number;
  delay?: number;
}

/**
 * Splits text into words that blur-and-rise into place, the headline effect
 * from the reference site. `immediate` animates on mount instead of on scroll.
 */
export function BlurText(props: BlurTextProps) {
  // a new sentence (e.g. another language) is a new animation
  const key = props.parts.map((p) => (typeof p === 'string' ? p : 'br' in p ? '/' : p.text)).join('|');
  return <BlurWords key={key} {...props} />;
}

function BlurWords({
  parts,
  as: Tag = 'h2',
  className,
  immediate,
  stagger = 0.06,
  delay = 0,
}: BlurTextProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const MotionTag = motion[Tag];
  const show = reduce || immediate || inView;

  return (
    <MotionTag
      ref={ref as never}
      className={className}
      initial={reduce ? 'shown' : 'hidden'}
      animate={show ? 'shown' : 'hidden'}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
    >
      {parts.map((part, pi) => {
        if (typeof part !== 'string' && 'br' in part) return <br key={pi} />;
        const text = typeof part === 'string' ? part : part.text;
        const cls = typeof part === 'string' ? undefined : part.className;
        const words = text.split(' ').filter(Boolean);
        return (
          <Fragment key={pi}>
            {words.map((word, wi) => (
              <Fragment key={wi}>
                <motion.span variants={wordVariants} className={cn('inline-block will-change-[filter,transform]', cls)}>
                  {word}
                </motion.span>{' '}
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </MotionTag>
  );
}

/* ---------------------------------------------------------------- reveal */

export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  as = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: 'div' | 'section' | 'li';
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  );
}

/* -------------------------------------------------------------- scramble */

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/$@';

/** Decodes text from random glyphs, left to right (the mono status pills). */
export function Scramble({
  text,
  className,
  duration = 900,
  trigger,
}: {
  text: string;
  className?: string;
  duration?: number;
  trigger?: unknown;
}) {
  const [shown, setShown] = useState(text);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) {
      setShown(text);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const settled = Math.floor(p * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < settled || ch === ' ' || ch === '·') out += ch;
        else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setShown(out);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, duration, trigger, reduce]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}

/* --------------------------------------------------------------- count up */

export function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString('en-US'),
  duration = 0.9,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduce) {
      node.textContent = format(value);
      prev.current = value;
      return;
    }
    const controls = animate(prev.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        node.textContent = format(v);
      },
    });
    prev.current = value;
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, reduce]);

  return (
    <span ref={ref} className={cn('tabular', className)}>
      {format(value)}
    </span>
  );
}
