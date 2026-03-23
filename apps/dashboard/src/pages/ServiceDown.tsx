import { WifiOff, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.15,
      duration: 0.7,
      ease: [0.43, 0.13, 0.23, 0.96],
    },
  }),
};

export default function ServiceDownPage({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="relative flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center overflow-hidden px-4">
      {/* Floating orbs — orange tinted for alert state */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <motion.div
          animate={{ x: [0, 35, -35, 0], y: [0, 18, -18, 0] }}
          transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
          className="absolute left-1/3 top-1/3 h-72 w-72 rounded-full bg-[#F26922]/[0.06] blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, -28, 28, 0], y: [0, -22, 22, 0] }}
          transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut' }}
          className="absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full bg-[#F26922]/[0.04] blur-[100px]"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex max-w-md flex-col items-center text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0}
          className="mb-8"
        >
          <motion.div
            animate={{ y: [-5, 5] }}
            transition={{
              repeat: Infinity,
              repeatType: 'reverse',
              duration: 3,
              ease: 'easeInOut',
            }}
            className="relative flex h-32 w-32 items-center justify-center rounded-full bg-muted"
          >
            {/* Pulsing ring */}
            <motion.div
              animate={{ scale: [1, 1.4], opacity: [0.4, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeOut' }}
              className="absolute h-full w-full rounded-full border-2 border-[#F26922]/40"
            />
            <WifiOff
              className="h-14 w-14 text-[#F26922] opacity-80"
              strokeWidth={1.5}
            />
          </motion.div>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={1}
          className="mb-4 text-3xl font-black tracking-[-0.02em] text-foreground sm:text-4xl"
          style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
        >
          SERVICIO NO DISPONIBLE
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={2}
          className="mb-8 text-[15px] leading-relaxed text-muted-foreground"
        >
          Estamos experimentando problemas técnicos. Nuestro equipo ya está
          trabajando para solucionarlo. Intentá de nuevo en unos minutos.
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={3}
        >
          <button
            onClick={onRetry}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:scale-[1.02] hover:bg-primary/90"
            style={{
              fontFamily: "'Barlow Condensed', Impact, sans-serif",
              letterSpacing: '0.06em',
            }}
          >
            <RefreshCw className="h-4 w-4" />
            REINTENTAR
          </button>
        </motion.div>
      </div>
    </div>
  );
}
