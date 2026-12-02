'use client';

import { AnimatePresence, motion } from 'motion/react';

export type AuthScene = 'send' | 'code' | 'profile' | 'password';

const line = 'stroke-[var(--line-strong)]';

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <g>
      <rect x="110" y="40" width="140" height="250" rx="24" className={`fill-[var(--surface)] ${line}`} strokeWidth="1.5" />
      <rect x="160" y="52" width="40" height="5" rx="2.5" className="fill-[var(--surface-3)]" />
      {children}
    </g>
  );
}

function SendScene() {
  return (
    <g>
      <motion.path
        d="M70 170 C 110 70, 250 50, 296 120"
        fill="none"
        className={line}
        strokeWidth="1.5"
        strokeDasharray="5 6"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
      />
      <g className="animate-plane" style={{ transformOrigin: '300px 116px' }}>
        <path d="M284 104 L318 96 L304 128 L298 114 Z" className="fill-[var(--surface)] stroke-[#F4442E]" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M298 114 L318 96" className="stroke-[#F4442E]" strokeWidth="1.5" />
      </g>
      <PhoneFrame>
        <rect x="126" y="86" width="108" height="64" rx="12" className="fill-[var(--surface-2)]" />
        <rect x="138" y="98" width="48" height="6" rx="3" className="fill-[var(--line-strong)]" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.rect
            key={i}
            x={138 + i * 15}
            y="114"
            width="10"
            height="14"
            rx="2.5"
            fill="#F4442E"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, 0] }}
            transition={{ duration: 3.2, times: [0, 0.15, 0.85, 1], delay: 0.6 + i * 0.12, repeat: Infinity, repeatDelay: 0.6 }}
          />
        ))}
        <rect x="126" y="162" width="80" height="10" rx="5" className="fill-[var(--surface-3)]" />
        <rect x="126" y="180" width="60" height="10" rx="5" className="fill-[var(--surface-3)]" />
        <rect x="126" y="250" width="108" height="24" rx="12" className="fill-[var(--surface-3)]" />
      </PhoneFrame>
      <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.1, type: 'spring', stiffness: 400, damping: 14 }} style={{ transformOrigin: '246px 84px' }}>
        <circle cx="246" cy="84" r="11" fill="#F4442E" />
        <text x="246" y="88.5" textAnchor="middle" className="fill-white text-[12px] font-bold">1</text>
      </motion.g>
    </g>
  );
}

function CodeScene({ filled, verified }: { filled: number; verified: boolean }) {
  return (
    <g>
      <PhoneFrame>
        <rect x="126" y="76" width="108" height="36" rx="10" className="fill-[var(--surface-2)]" />
        <rect x="138" y="88" width="64" height="5" rx="2.5" className="fill-[var(--line-strong)]" />
        <rect x="138" y="98" width="40" height="5" rx="2.5" className="fill-[var(--surface-3)]" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={126 + i * 18.4} y="132" width="14" height="18" rx="3.5" className={`fill-[var(--surface)] ${i < filled ? 'stroke-[#F4442E]' : line}`} strokeWidth="1.3" />
            {i < filled && <circle cx={133 + i * 18.4} cy="141" r="3" fill="#F4442E" />}
          </g>
        ))}
        <AnimatePresence>
          {verified && (
            <motion.g
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
              style={{ transformOrigin: '180px 214px' }}
            >
              <circle cx="180" cy="214" r="38" className="fill-[var(--accent-soft)]" />
              <path d="M180 188 L202 196 V214 C202 228 192 238 180 242 C168 238 158 228 158 214 V196 Z" fill="#F4442E" />
              <path d="M170 214 L177 221 L191 207" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </motion.g>
          )}
        </AnimatePresence>
        {!verified && (
          <g>
            <circle cx="180" cy="214" r="30" fill="none" className={line} strokeWidth="1.5" strokeDasharray="4 6" />
            <circle cx="180" cy="214" r="30" fill="none" className="animate-pulse-ring stroke-[#F4442E]" strokeWidth="1.2" style={{ transformOrigin: '180px 214px' }} />
          </g>
        )}
      </PhoneFrame>
    </g>
  );
}

function ProfileScene() {
  return (
    <g>
      <motion.g initial={{ rotate: -6, y: 10, opacity: 0 }} animate={{ rotate: -4, y: 0, opacity: 1 }} transition={{ duration: 0.6 }} style={{ transformOrigin: '180px 165px' }}>
        <rect x="80" y="95" width="200" height="130" rx="18" className={`fill-[var(--surface)] ${line}`} strokeWidth="1.5" />
        <circle cx="122" cy="145" r="22" className="fill-[var(--accent-soft)]" />
        <circle cx="122" cy="139" r="8" fill="#F4442E" />
        <path d="M108 160 Q122 148 136 160" fill="#F4442E" />
        <rect x="156" y="128" width="96" height="8" rx="4" className="fill-[var(--line-strong)]" />
        <rect x="156" y="146" width="70" height="7" rx="3.5" className="fill-[var(--surface-3)]" />
        <rect x="156" y="161" width="54" height="7" rx="3.5" className="fill-[var(--surface-3)]" />
        <rect x="98" y="190" width="164" height="18" rx="9" className="fill-[var(--surface-2)]" />
        <path d="M108 199 l5 5 l9 -9" fill="none" stroke="#F4442E" strokeWidth="2" strokeLinecap="round" />
      </motion.g>
      {[
        [70, 80, '#F4442E'],
        [292, 74, 'var(--line-strong)'],
        [300, 230, '#F4442E'],
        [60, 236, 'var(--line-strong)'],
        [180, 60, '#F4442E'],
      ].map(([x, y, c], i) => (
        <motion.rect
          key={i}
          x={x as number}
          y={y as number}
          width="9"
          height="4"
          rx="1.5"
          style={{ fill: c as string, transformOrigin: `${x}px ${y}px` }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1, rotate: 40 + i * 30 }}
          transition={{ delay: 0.4 + i * 0.08, type: 'spring' }}
        />
      ))}
    </g>
  );
}

function PasswordScene() {
  return (
    <g>
      <rect x="110" y="120" width="140" height="110" rx="20" className={`fill-[var(--surface)] ${line}`} strokeWidth="1.5" />
      <path d="M140 120 V100 a40 40 0 0 1 80 0 V120" fill="none" className={line} strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => (
        <motion.circle
          key={i}
          cx={147 + i * 22}
          cy="175"
          r="6"
          fill="#F4442E"
          initial={{ opacity: 0.2 }}
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 1.6, delay: i * 0.18, repeat: Infinity }}
        />
      ))}
    </g>
  );
}

export function AuthIllustration({ scene, filled = 0, verified = false }: { scene: AuthScene; filled?: number; verified?: boolean }) {
  return (
    <AnimatePresence mode="wait">
      <motion.svg
        key={scene}
        viewBox="40 30 290 280"
        className="h-auto w-full max-w-[360px]"
        initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -8, filter: 'blur(8px)' }}
        transition={{ duration: 0.45 }}
        aria-hidden
      >
        {scene === 'send' && <SendScene />}
        {scene === 'code' && <CodeScene filled={filled} verified={verified} />}
        {scene === 'profile' && <ProfileScene />}
        {scene === 'password' && <PasswordScene />}
      </motion.svg>
    </AnimatePresence>
  );
}
