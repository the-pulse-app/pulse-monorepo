import {
  ArrowRight,
  ChevronDown,
  HandCoins,
  Landmark,
  Users,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import ColorBends from '../components/ColorBends';
import { Footer } from '../components/Footer';
import RippleGrid from '../components/RippleGrid';

const workflows = [
  {
    step: '01',
    eyebrow: 'La empresa carga créditos',
    subtitle:
      'Créditos mensuales de bienestar laboral no remunerativos bajo Art. 103 bis LCT.',
    icon: Landmark,
  },
  {
    step: '02',
    eyebrow: 'El equipo elige actividades activas',
    subtitle:
      'Trail, trekking, surf, funcional y más de 200 experiencias de bienestar corporativo.',
    icon: HandCoins,
  },
  {
    step: '03',
    eyebrow: 'Lo que no se usa, no se pierde',
    subtitle: 'Se acumula para eventos grupales o se reintegra a tu empresa.',
    icon: Users,
  },
];

const faqs = [
  {
    question: '¿Qué pasa con los créditos que un empleado no usa?',
    answer:
      'Lo que no se usa en el mes vuelve al pool. Tu empresa siempre gana: podés reasignarlo para team building, premios internos o reintegrarlo según el plan acordado.',
  },
  {
    question: '¿Cómo se encuadra legalmente el beneficio?',
    answer:
      'Pulse MOVE se encuadra bajo el Art. 103 bis de la Ley de Contrato de Trabajo (LCT). Es un beneficio no remunerativo: 0% de cargas sociales para la empresa, 100% deducible de Ganancias y sin impacto salarial para el colaborador.',
  },
  {
    question: '¿Qué tipo de experiencias pueden elegir los empleados?',
    answer:
      'Tu equipo accede a más de 200 opciones de bienestar laboral: trekking, escalada, surf, funcional, mountain bike y más. Es wellness para empresas en Argentina con foco en uso real, no en vouchers que vencen.',
  },
  {
    question: '¿Cómo se implementa en mi empresa?',
    answer:
      'El alta es simple: definimos cupos, activamos usuarios y acompañamos el onboarding. Setup en 48hs, sin integración de sistemas y con soporte para RRHH.',
  },
  {
    question: '¿Cuánto cuesta Pulse MOVE?',
    answer:
      'El precio depende del tamaño de tu equipo y el presupuesto mensual que quieran destinar. Agendá una demo y te enviamos una propuesta en 24hs.',
  },
];

const historyRows = [
  {
    label: 'Retorno automático por expiración',
    detail: 'Micaela Perez · 8 créditos',
    amount: '+8 créditos',
    date: '20 Mar 2026',
    kind: 'Retorno',
    status: 'Procesado',
    tone: 'return',
  },
  {
    label: 'Retorno automático por cancelación',
    detail: 'Running Club Costanera · 6 créditos',
    amount: '+6 créditos',
    date: '18 Mar 2026',
    kind: 'Retorno',
    status: 'Procesado',
    tone: 'return',
  },
  {
    label: 'Carga de créditos mensual',
    detail: 'Banco Galicia · lote marzo',
    amount: '+160 créditos',
    date: '15 Mar 2026',
    kind: 'Carga',
    status: 'Completado',
    tone: 'neutral',
  },
  {
    label: 'Asignación a colaboradores',
    detail: '23 empleados impactados',
    amount: '-45 créditos',
    date: '14 Mar 2026',
    kind: 'Asignación',
    status: 'Completado',
    tone: 'muted',
  },
  {
    label: 'Canje confirmado',
    detail: 'Cabalgata Flow · 3 créditos',
    amount: '-3 créditos',
    date: '13 Mar 2026',
    kind: 'Canje',
    status: 'Completado',
    tone: 'muted',
  },
];

export default function MoveLanding() {
  const typeformUrl = 'https://ibx8pyh4kul.typeform.com/to/MBiDA4V2';
  const driftTransition = {
    duration: 7.5,
    repeat: Infinity,
    repeatType: 'reverse' as const,
    ease: 'easeInOut' as const,
  };
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(-1);
  const [activeWorkflowIndex, setActiveWorkflowIndex] = useState(0);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const [heroImageSrc, setHeroImageSrc] = useState('/move/move-pool-hero.png');
  const [creditManagementSrc, setCreditManagementSrc] = useState(
    '/move/send-credits-mock.png',
  );
  const [walletSupportSrc, setWalletSupportSrc] = useState(
    '/move/app-wallet-mock.png',
  );
  const [activitiesSrc, setActivitiesSrc] = useState(
    '/move/move-activities.png',
  );
  const [sendActivitySrc, setSendActivitySrc] = useState(
    '/move/send-activity-mock.png',
  );
  const [appActivitySrc, setAppActivitySrc] = useState(
    '/move/app-activity-mock.png',
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveWorkflowIndex((current) => (current + 1) % workflows.length);
    }, 2000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    const title =
      'Pulse MOVE | Beneficios de bienestar corporativo activo en Argentina';
    const description =
      'Créditos de bienestar para empresas. Tus empleados eligen su aventura — trail, surf, trekking y más. 0% cargas sociales. 100% deducible. Art. 103 bis LCT.';

    document.title = title;

    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }

    const previousDescription = metaDescription.getAttribute('content') ?? '';
    metaDescription.setAttribute('content', description);

    return () => {
      document.title = previousTitle;
      metaDescription?.setAttribute('content', previousDescription);
    };
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.scrollTo({ top: 0, behavior: 'auto' });
    setHeroScrollProgress(0);

    const handleScroll = () => {
      const progress = Math.min(container.scrollTop / 420, 1);
      setHeroScrollProgress(progress);
    };

    handleScroll();
    container.addEventListener('scroll', handleScroll, { passive: true });

    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const openTypeform = () => {
    window.open(typeformUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      ref={scrollContainerRef}
      className="h-screen overflow-y-auto snap-y snap-mandatory scroll-smooth bg-black text-white"
    >
      <div className="relative z-10">
        <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-6 lg:px-12">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-2 py-3 sm:px-5 sm:py-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <img src="/logo.svg" alt="Pulse" className="h-5 w-auto sm:h-6" />
              <span className="text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
                MOVE
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 lg:gap-5">
              <a
                href="#workflows"
                className="hidden text-sm text-white/85 transition hover:text-white md:inline"
              >
                Cómo funciona
              </a>
              <a
                href="#beneficios"
                className="hidden text-sm text-white/85 transition hover:text-white md:inline"
              >
                Beneficios
              </a>
              <a
                href="#faq"
                className="hidden text-sm text-white/85 transition hover:text-white md:inline"
              >
                FAQ
              </a>
              <a
                href="#contacto"
                className="hidden text-sm text-white/85 transition hover:text-white md:inline"
              >
                Contacto
              </a>
              <button
                onClick={openTypeform}
                className="hidden items-center gap-2 rounded-full bg-[#d5ff2c] px-5 py-2.5 text-sm font-semibold leading-tight text-black transition hover:scale-[1.02] hover:bg-[#e2ff69] sm:inline-flex"
              >
                Hablemos sobre tu empresa
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main>
          <section className="relative snap-start overflow-hidden px-4 pt-20 sm:px-6 sm:pt-24 lg:px-12 lg:pt-36">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute inset-0">
                <ColorBends
                  rotation={50}
                  speed={0.25}
                  colors={['#f2692c', '#d5ff2c']}
                  transparent
                  autoRotate={0.2}
                  scale={1.2}
                  frequency={1}
                  warpStrength={1}
                  mouseInfluence={0.3}
                  parallax={0.8}
                  noise={0.1}
                  className="h-full w-full"
                />
              </div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.08),rgba(0,0,0,0.7)_58%,rgba(0,0,0,0.96)_100%)]" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/45 to-black" />
            </div>

            <div className="relative z-10 mx-auto flex min-h-[calc(100svh-8.5rem)] max-w-7xl flex-col sm:min-h-[calc(100svh-6rem)]">
              <div className="mx-auto w-full max-w-5xl text-left">
                <h1 className="max-w-5xl text-[2.65rem] font-black leading-[0.92] tracking-[-0.065em] sm:text-5xl sm:leading-[0.98] sm:tracking-[-0.05em] lg:text-7xl">
                  <span className="bg-[linear-gradient(90deg,#CDDC2A_0%,#FFFFFF_100%)] bg-clip-text text-transparent">
                    Tu equipo merece un beneficio
                  </span>
                  <br />
                  <span className="text-white">que realmente usen.</span>
                </h1>
                <p className="mt-6 max-w-3xl text-[0.96rem] leading-7 text-white/80 sm:mt-10 sm:text-lg sm:leading-8 lg:text-xl">
                  El beneficio de bienestar corporativo donde el 100% del
                  presupuesto se usa — o vuelve a tu empresa. Ideal para RRHH
                  que busca beneficios corporativos con impacto real en
                  Argentina.
                </p>
                <p className="mt-3 max-w-3xl text-[0.92rem] leading-[1.65] text-white/65 sm:mt-4 sm:text-base sm:leading-7">
                  Diseñado para empresas de +20 colaboradores que quieren
                  mejorar su propuesta de bienestar laboral sin sumar
                  complejidad administrativa.
                </p>
                <div className="mt-6 sm:mt-10">
                  <button
                    onClick={openTypeform}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#d5ff2c] px-4 py-2.5 text-[0.86rem] font-semibold leading-tight text-black transition hover:scale-[1.02] hover:bg-[#e2ff69] sm:gap-2 sm:px-6 sm:py-3 sm:text-base"
                  >
                    Quiero una demo gratuita
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-8 flex flex-1 items-end justify-center overflow-hidden sm:mt-10 lg:mt-4">
                <div className="w-full max-w-[1600px] scale-[0.94] sm:scale-[0.9] lg:scale-[0.82] xl:scale-[0.78]">
                  <motion.div
                    className="relative h-[26vh] w-full overflow-hidden transition-transform duration-150 ease-out sm:h-[30vh] md:h-[34vh] lg:h-[42vh] xl:h-[52vh]"
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    style={{
                      opacity: 1 - heroScrollProgress * 0.82,
                      transform: `translateY(-${heroScrollProgress * 120}px)`,
                      transformOrigin: 'top center',
                    }}
                  >
                    <motion.img
                      src={heroImageSrc}
                      alt="Dashboard Pulse MOVE — panel de RRHH para gestión de créditos de bienestar corporativo"
                      className="w-full rounded-[1.5rem] border border-white/10 object-top shadow-[0_30px_120px_rgba(0,0,0,0.6)] sm:rounded-[2rem]"
                      onError={() => setHeroImageSrc('/mockup.png')}
                      animate={{ y: [0, -10, 0] }}
                      transition={driftTransition}
                      whileHover={{ scale: 1.01 }}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent via-black/68 to-black sm:h-32 lg:h-44" />
                  </motion.div>
                </div>
              </div>
            </div>
          </section>

          <section
            id="beneficios"
            className="snap-start px-4 py-18 sm:px-6 lg:px-12 lg:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <div className="grid items-center gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
                <div className="max-w-2xl">
                  <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#d5ff2c]">
                    Del crédito a la entrega
                  </p>
                  <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-4xl lg:text-5xl">
                    Asigná créditos y verificá que lleguen.
                  </h2>
                  <p className="mt-6 text-base leading-8 text-white/70 sm:text-lg">
                    Distribuís créditos desde RRHH y el colaborador los recibe
                    directo en su wallet. La empresa mantiene el control y el
                    empleado ve el saldo listo para usar.
                  </p>
                </div>

                <div className="relative mx-auto w-full max-w-4xl pb-16 sm:pb-22 lg:max-w-none lg:pb-0">
                  <motion.div
                    className="w-[82%] rounded-xl p-2 shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:w-[76%] sm:p-4 lg:w-[68%] xl:w-[64%]"
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    whileHover={{ scale: 1.01 }}
                    animate={{ y: [0, -8, 0] }}
                  >
                    <motion.img
                      src={creditManagementSrc}
                      alt="Vista de gestión y envío de créditos en Pulse MOVE"
                      className="w-full"
                      onError={() => setCreditManagementSrc('/mockup.png')}
                      transition={driftTransition}
                    />
                  </motion.div>

                  <motion.div
                    className="absolute bottom-0 right-2 z-10 w-[47%] max-w-[175px] rounded-[1.2rem] border border-white/10 bg-[#111111] p-2 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:bottom-0 sm:right-4 sm:max-w-[230px] sm:p-3 lg:bottom-[-1.5rem] lg:right-[5.5rem] lg:w-[31%] lg:max-w-[290px] xl:bottom-[-1.25rem] xl:right-[6rem] xl:w-[29%] xl:max-w-[310px]"
                    initial={{ opacity: 0, y: 34 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.7, ease: 'easeOut', delay: 0.08 }}
                    whileHover={{ scale: 1.01 }}
                    animate={{ y: [0, -12, 0] }}
                  >
                    <img
                      src={walletSupportSrc}
                      alt="Wallet del colaborador con saldo y movimientos"
                      className="w-full rounded-[1.2rem]"
                      onError={() => setWalletSupportSrc('/mockup-2.png')}
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </section>

          <section className="snap-start flex min-h-[calc(100svh-6rem)] items-center overflow-hidden px-6 pb-22 pt-22 sm:px-8 sm:pb-24 sm:pt-24 lg:px-12 lg:pb-28 lg:pt-28">
            <div className="mx-auto w-full max-w-7xl">
              <div className="grid items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
                <div className="max-w-2xl">
                  <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#d5ff2c]">
                    Actividades asignadas
                  </p>
                  <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-4xl lg:text-5xl">
                    Le mandás la actividad y Pulse resuelve la inscripción.
                  </h2>
                  <p className="mt-6 text-base leading-8 text-white/70 sm:text-lg">
                    No tenés que esperar a que cada persona vea qué hacer. Desde
                    RRHH elegís la experiencia, la asignás y Pulse se ocupa de
                    registrar al colaborador para que llegue directo a la
                    actividad.
                  </p>
                </div>

                <div className="relative mx-auto mt-2 w-full max-w-5xl pb-12 sm:mt-4 sm:pb-24 lg:mt-0 lg:pb-8">
                  <div className="hidden opacity-38 lg:block lg:opacity-30">
                    <motion.img
                      src={activitiesSrc}
                      alt="Tab de actividades de Pulse MOVE"
                      className="w-full rounded-[1.8rem] border border-white/8 shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
                      onError={() => setActivitiesSrc('/mockup.png')}
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.7, ease: 'easeOut' }}
                      animate={{ y: [0, -8, 0] }}
                    />
                  </div>

                  <motion.div
                    className="relative z-10 w-[82%] max-w-[19rem] sm:w-[72%] sm:max-w-[21rem] lg:absolute lg:left-[6%] lg:top-[20%] lg:w-[44%] lg:max-w-[24rem] xl:max-w-[26rem]"
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    whileHover={{ scale: 1.01 }}
                    animate={{ y: [0, -10, 0] }}
                  >
                    <img
                      src={sendActivitySrc}
                      alt="Flujo de envío de actividad en Pulse MOVE"
                      className="w-full rounded-[1.4rem] border border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
                      onError={() => setSendActivitySrc('/mockup.png')}
                    />
                  </motion.div>

                  <motion.div
                    className="absolute bottom-0 right-0 z-10 w-[43%] max-w-[9.75rem] sm:right-2 sm:max-w-[12rem] lg:bottom-[-8em] lg:right-[5%] lg:w-[27%] lg:max-w-[15rem] xl:max-w-[16rem]"
                    initial={{ opacity: 0, y: 38 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
                    whileHover={{ scale: 1.01 }}
                    animate={{ y: [0, -12, 0] }}
                  >
                    <img
                      src={appActivitySrc}
                      alt="Vista mobile de actividad en la app de Pulse MOVE"
                      className="w-full rounded-[1.4rem] border border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
                      onError={() => setAppActivitySrc('/mockup-2.png')}
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </section>

          <section className="snap-start flex min-h-[calc(100svh-6rem)] items-center overflow-hidden px-6 pb-18 pt-26 sm:px-8 sm:pb-20 sm:pt-28 lg:px-12 lg:pb-24 lg:pt-32">
            <div className="mx-auto w-full max-w-7xl">
              <div className="grid items-start gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
                <div className="order-2 space-y-2.5 pt-2 sm:pt-4 lg:order-1 lg:pt-6">
                  {historyRows.slice(0, 2).map((row, index) => (
                    <motion.div
                      key={`${row.label}-${index}`}
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.45 }}
                      transition={{
                        duration: 0.55,
                        ease: 'easeOut',
                        delay: index * 0.12,
                      }}
                      className="flex items-start justify-between gap-4 rounded-[1.1rem] border border-[#d5ff2c]/18 bg-[linear-gradient(135deg,rgba(213,255,44,0.1),rgba(21,26,8,0.82))] px-4 py-3.5"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#d5ff2c]/14 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#d5ff2c]">
                            {row.kind}
                          </span>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-white/34">
                            {row.date}
                          </span>
                        </div>
                        <p className="mt-2 text-[15px] font-bold text-[#d5ff2c] sm:text-base">
                          {row.label}
                        </p>
                        <p className="mt-1 text-[13px] leading-5 text-white/58 sm:text-sm sm:leading-6">
                          {row.detail}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[15px] font-bold text-[#d5ff2c] sm:text-base">
                          {row.amount}
                        </p>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-white/40">
                          {row.status}
                        </p>
                      </div>
                    </motion.div>
                  ))}

                  {historyRows.slice(2).map((row, index) => (
                    <div
                      key={`${row.label}-${index + 2}`}
                      className={`mx-auto flex w-[92%] items-center justify-between gap-3 rounded-[0.9rem] border border-white/8 bg-[#151515] px-3.5 py-2.5 sm:w-[88%] lg:w-[84%] ${
                        index === 2 ? 'hidden sm:flex' : ''
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-white/10 px-1.5 py-1 text-[9px] uppercase tracking-[0.16em] text-white/42">
                            {row.kind}
                          </span>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-white/30">
                            {row.date}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13px] font-semibold text-white">
                          {row.label}
                        </p>
                        <p className="mt-0.5 text-[12px] text-white/48">
                          {row.detail}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[13px] font-semibold text-white/78">
                          {row.amount}
                        </p>
                        <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-white/34">
                          {row.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-1 max-w-2xl lg:order-2 lg:pt-4">
                  <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#d5ff2c]">
                    Créditos recuperables
                  </p>
                  <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-4xl lg:text-5xl">
                    Lo que no se usa en el mes vuelve al pool.
                  </h2>
                  <p className="mt-6 text-base leading-8 text-white/70 sm:text-lg">
                    Lo que no se usa en el mes vuelve al pool. Tu empresa
                    siempre gana: podés reasignar créditos para team building,
                    beneficios no remunerativos o reintegrarlos según política
                    interna.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="relative bg-[#080808]">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24">
              <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)]" />
              <div className="absolute inset-0">
                <RippleGrid
                  enableRainbow={false}
                  gridColor="#4d4d4d"
                  rippleIntensity={0.01}
                  gridSize={11}
                  gridThickness={41}
                  fadeDistance={1.7}
                  vignetteStrength={5}
                  glowIntensity={0.05}
                  opacity={1}
                  gridRotation={35}
                  mouseInteraction={false}
                  mouseInteractionRadius={0.7}
                  className="h-full w-full opacity-12"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#080808] to-[#080808]" />
            </div>

            <section
              id="workflows"
              className="relative snap-start overflow-hidden px-6 py-22 sm:px-8 lg:px-12 lg:py-26"
            >
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0">
                  <RippleGrid
                    enableRainbow={false}
                    gridColor="#4d4d4d"
                    rippleIntensity={0.01}
                    gridSize={11}
                    gridThickness={41}
                    fadeDistance={1.7}
                    vignetteStrength={5}
                    glowIntensity={0.05}
                    opacity={1}
                    gridRotation={35}
                    mouseInteraction={false}
                    mouseInteractionRadius={0.7}
                    className="h-full w-full opacity-28"
                  />
                </div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.08),rgba(0,0,0,0.72)_62%,rgba(8,8,8,0.94)_100%)]" />
              </div>

              <div className="relative z-10 mx-auto max-w-7xl">
                <div className="mx-auto max-w-4xl text-center">
                  <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#d5ff2c]">
                    En 3 pasos
                  </p>
                  <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl">
                    ¿Cómo funciona?
                  </h2>
                  <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-white/68">
                    Cómo funciona Pulse MOVE: cargás créditos, el equipo elige
                    experiencias y lo no utilizado se reasigna o reintegra.
                  </p>
                </div>

                <div className="mt-14">
                  <div className="mx-auto max-w-6xl">
                    <div className="grid gap-4 md:grid-cols-3 md:items-start">
                      {workflows.map((workflow, index) => {
                        const isActive = activeWorkflowIndex === index;
                        const Icon = workflow.icon;

                        return (
                          <div
                            key={workflow.step}
                            className={`rounded-[1.8rem] px-4 py-6 text-center transition-all duration-500 ${
                              isActive
                                ? '-translate-y-3 bg-[#141414]'
                                : 'translate-y-0 bg-transparent'
                            }`}
                          >
                            <div
                              className={`mx-auto flex h-15 w-15 items-center justify-center rounded-full border transition-all duration-500 sm:h-18 sm:w-18 ${
                                isActive
                                  ? 'border-[#d5ff2c] bg-[#d5ff2c] text-black shadow-[0_0_30px_rgba(213,255,44,0.24)]'
                                  : 'border-white/12 bg-[#171717] text-white'
                              }`}
                            >
                              <Icon className="h-6 w-6" />
                            </div>
                            <p className="mt-4 text-sm font-bold uppercase tracking-[0.22em] text-[#d5ff2c]">
                              {workflow.step}
                            </p>
                            <h3
                              className={`mt-4 text-2xl font-black transition-colors duration-500 ${
                                isActive ? 'text-[#d5ff2c]' : 'text-white'
                              }`}
                            >
                              {workflow.eyebrow}
                            </h3>
                            <p
                              className={`mt-4 text-base leading-7 transition-colors duration-500 ${
                                isActive ? 'text-white' : 'text-white/72'
                              }`}
                            >
                              {workflow.subtitle}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section
              id="faq"
              className="relative snap-start overflow-hidden bg-[#080808] px-6 py-18 sm:px-8 lg:px-12 lg:py-24"
            >
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0">
                  <RippleGrid
                    enableRainbow={false}
                    gridColor="#4d4d4d"
                    rippleIntensity={0.01}
                    gridSize={11}
                    gridThickness={41}
                    fadeDistance={1.7}
                    vignetteStrength={5}
                    glowIntensity={0.05}
                    opacity={1}
                    gridRotation={35}
                    mouseInteraction={false}
                    mouseInteractionRadius={0.7}
                    className="h-full w-full opacity-18"
                  />
                </div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(8,8,8,0.2),rgba(8,8,8,0.78)_62%,rgba(8,8,8,0.96)_100%)]" />
              </div>

              <div className="relative z-10 mx-auto max-w-5xl">
                <div className="text-center">
                  <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl">
                    Todo lo que necesitás{' '}
                    <span className="text-[#d5ff2c]">saber</span>
                  </h2>
                </div>

                <div className="mx-auto mt-12 max-w-4xl space-y-4">
                  {faqs.map((faq, index) => {
                    const isOpen = openFaqIndex === index;

                    return (
                      <div
                        key={faq.question}
                        className={`group overflow-hidden rounded-[1.6rem] border border-white/12 px-6 py-1 transition-all duration-300 ${
                          isOpen ? 'bg-[#1d1d1d]' : 'bg-[#171717]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenFaqIndex((current) =>
                              current === index ? -1 : index,
                            )
                          }
                          className={`flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-lg font-medium transition-colors ${
                            isOpen ? 'text-[#d5ff2c]' : 'text-white'
                          }`}
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 transition-all duration-300 ${
                              isOpen
                                ? 'rotate-180 text-[#d5ff2c]'
                                : 'text-white/70'
                            }`}
                          />
                        </button>
                        <div
                          className={`grid transition-all duration-300 ease-out ${
                            isOpen
                              ? 'grid-rows-[1fr] opacity-100'
                              : 'grid-rows-[0fr] opacity-70'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <p
                              className={`max-w-3xl text-sm leading-8 text-white/72 transition-all duration-300 ${
                                isOpen
                                  ? 'pb-5 translate-y-0'
                                  : 'pb-0 -translate-y-2'
                              }`}
                            >
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section
              id="contacto"
              className="snap-start px-6 pb-18 pt-10 sm:px-8 sm:pb-20 sm:pt-6 lg:px-12 lg:pb-24"
            >
              <div className="mx-auto max-w-4xl text-center">
                <h2 className="text-[2.35rem] font-black leading-[0.95] tracking-[-0.05em] text-white sm:text-5xl sm:leading-none sm:tracking-[-0.04em]">
                  Implementá bienestar corporativo
                  <br />
                  <span className="text-[#d5ff2c]">con impacto real.</span>
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-[0.95rem] leading-8 text-white/68 sm:mt-6 sm:text-lg">
                  Setup en 48hs · Sin integración de sistemas · Primer mes sin
                  costo. Hablemos sobre cómo Pulse MOVE puede transformar tu
                  estrategia de bienestar laboral en resultados medibles para
                  RRHH.
                </p>
                <div className="mt-8 sm:mt-10">
                  <button
                    onClick={openTypeform}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#d5ff2c] px-6 py-3 text-[0.96rem] font-semibold text-black transition hover:scale-[1.02] hover:bg-[#e2ff69] sm:gap-2 sm:px-8 sm:py-4 sm:text-lg"
                  >
                    Quiero una demo gratuita
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
