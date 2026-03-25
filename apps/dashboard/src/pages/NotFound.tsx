import { Link } from '@tanstack/react-router';
import { Compass } from 'lucide-react';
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

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center overflow-hidden px-4">
      {/* Floating orbs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <motion.div
          animate={{
            x: [0, 40, -40, 0],
            y: [0, 20, -20, 0],
            rotate: [0, 8, -8, 0],
          }}
          transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
          className="absolute left-1/3 top-1/3 h-72 w-72 rounded-full bg-primary/[0.07] blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, -30, 30, 0], y: [0, -25, 25, 0] }}
          transition={{ repeat: Infinity, duration: 9, ease: 'easeInOut' }}
          className="absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full bg-[#8FDAFF]/[0.05] blur-[100px]"
        />
      </div>

      {/* 404 watermark */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="pointer-events-none absolute select-none"
      >
        <span
          className="text-[160px] font-black leading-none text-foreground/[0.03] sm:text-[220px]"
          style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
          aria-hidden="true"
        >
          404
        </span>
      </motion.div>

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
            animate={{ y: [-6, 6] }}
            transition={{
              repeat: Infinity,
              repeatType: 'reverse',
              duration: 3,
              ease: 'easeInOut',
            }}
            className="flex h-32 w-32 items-center justify-center rounded-full bg-muted"
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
            >
              <Compass
                className="h-16 w-16 text-primary opacity-80"
                strokeWidth={1.5}
              />
            </motion.div>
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
          RUTA NO ENCONTRADA
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={2}
          className="mb-8 text-[15px] leading-relaxed text-muted-foreground"
        >
          La página que buscás no existe o fue movida. Puede que el link esté
          roto o que la actividad ya no esté disponible.
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={3}
        >
          <Link
            to="/"
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:scale-[1.02] hover:bg-primary/90"
            style={{
              fontFamily: "'Barlow Condensed', Impact, sans-serif",
              letterSpacing: '0.06em',
            }}
          >
            VOLVER AL INICIO
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
