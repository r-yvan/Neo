'use client';

import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ItemArt } from '@/components/item-art';
import { BlurText, CountUp, Reveal } from '@/components/motion';
import { Button, LinkButton } from '@/components/ui/button';
import { GridFrame } from '@/components/ui/layout';
import { useCopy } from '@/lib/i18n';
import { Section } from './section';

type Answers = Record<string, number>;

/** How strongly each answer points towards renting; the words live in lib/copy. */
const SCORES = [
  { id: 'what', score: [0, 0, 0, 0] },
  { id: 'length', score: [30, 28, 22, 12] },
  { id: 'again', score: [30, 22, 10, 0] },
  { id: 'space', score: [15, 10, 5, 3] },
  { id: 'budget', score: [25, 20, 8, 0] },
];
const ART = ['bike', 'camera', 'suit', 'drill'] as const;
const STORAGE_KEY = 'rentit.rent-check.v1';

const scoreOf = (answers: Answers) => SCORES.reduce((sum, q) => sum + (q.score[answers[q.id]] ?? 0), 0);
const verdictOf = (score: number) => (score >= 70 ? 0 : score >= 45 ? 1 : 2);

export function RentCheck() {
  const t = useCopy().check;
  const [saved, setSaved] = useState<Answers | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Answers | null;
      if (stored && SCORES.every((q) => stored[q.id] in q.score)) setSaved(stored);
    } catch {
      /* nothing usable saved */
    }
  }, []);

  const store = (next: Answers | null) => {
    setSaved(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage blocked: the result lasts for this visit */
    }
  };

  const finished = saved !== null;
  const score = saved ? scoreOf(saved) : 0;
  const [verdict, verdictBody] = t.verdicts[verdictOf(score)];

  const choose = (index: number) => {
    const q = SCORES[step];
    const next = { ...answers, [q.id]: index };
    setAnswers(next);
    if (step === SCORES.length - 1) store(next);
    else setStep(step + 1);
  };

  const restart = () => {
    store(null);
    setAnswers({});
    setStep(0);
  };

  const q = t.questions[step];
  const progress = finished ? 100 : Math.round((step / SCORES.length) * 100);

  return (
    <Section id="check">
      <p className="eyebrow">{t.eyebrow}</p>
      <BlurText
        className="mt-5 display text-[clamp(34px,4.2vw,64px)]"
        parts={[{ text: t.title1 }, { text: t.title2, className: 'text-faint' }]}
      />

      <Reveal className="mt-12">
        <GridFrame className="!border-0 bg-surface-2 p-6 sm:p-10">
          <div className="flex items-center justify-between text-[11px] text-muted">
            <span>{finished ? t.yourResult : `${t.question} ${step + 1} ${t.of} ${SCORES.length}`}</span>
            <span>{progress}% {t.done}</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-3">
            <motion.div className="h-2 rounded-full bg-accent" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
          </div>

          <div className="min-h-[260px]">
            <AnimatePresence mode="wait">
              {!finished ? (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
                  transition={{ duration: 0.35 }}
                >
                  <h3 className="mt-8 text-[clamp(21px,2.5vw,31px)] leading-none font-light tracking-[-0.07em]">{q.title}</h3>
                  <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {q.options.map((label, i) => (
                      <button
                        key={label}
                        onClick={() => choose(i)}
                        className="group flex min-h-[120px] items-end justify-between gap-3 rounded-3xl bg-surface p-5 text-left text-[18px] font-bold leading-[1.05] tracking-[-0.045em] text-fg transition-colors hover:bg-fg hover:text-bg"
                      >
                        <span>{label}</span>
                        <ArrowRight className="size-4 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[12.5px] text-faint">
                    <span>{t.private}</span>
                    {step > 0 && (
                      <button onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 text-muted hover:text-fg">
                        <ArrowLeft className="size-3.5" /> {t.back}
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
                >
                  <div>
                    <p className="mono-label tracking-[-0.01em]">{t.scoreLabel}</p>
                    <p className="mt-2 text-[96px] font-light leading-none tracking-[-0.07em] text-fg">
                      <CountUp value={score} />
                      <span className="text-[32px] text-faint">/100</span>
                    </p>
                    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-surface-3">
                      <motion.div
                        className="h-full rounded-full bg-accent"
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    <h3 className="mt-6 text-[26px] font-light leading-none tracking-[-0.06em]">{verdict}</h3>
                    <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">{verdictBody}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      <LinkButton href="/app" size="lg" pill>
                        {t.find} <ArrowRight className="size-4" />
                      </LinkButton>
                      <Button variant="ghost" size="lg" pill onClick={restart}>
                        <RotateCcw className="size-4" /> {t.retake}
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flip flex items-center justify-between gap-4 rounded-3xl p-6">
                      <div>
                        <p className="text-[13px] text-muted">{t.bestRate}</p>
                        <p className="mt-2 text-[34px] font-light leading-none tracking-[-0.06em]">{t.rates[saved.length]}</p>
                      </div>
                      <ItemArt kind={ART[saved.what]} className="size-24" />
                    </div>
                    <div className="flex-1 rounded-3xl bg-surface p-6">
                      <p className="text-[15px] font-bold tracking-[-0.03em]">{t.tipsTitle}</p>
                      <ul className="mt-4 flex flex-col gap-3 text-[15px] text-fg-2">
                        {t.tips.map((tip) => (
                          <li key={tip} className="flex items-start gap-3">
                            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-white">
                              <Check className="size-3.5" strokeWidth={3} />
                            </span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </GridFrame>
      </Reveal>
    </Section>
  );
}
