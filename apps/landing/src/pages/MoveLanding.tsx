import {
  ArrowRight,
  ChevronDown,
  HandCoins,
  Landmark,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getPulseAPI } from '@pulse/api-client';
import ColorBends from '../components/ColorBends';
import { Footer } from '../components/Footer';
import { Modal } from '../components/Modal';

const workflows = [
  {
    step: '01',
    eyebrow: 'La empresa carga créditos',
    subtitle:
      'Créditos mensuales no remunerativos (Art. 103 bis LCT). Sin cargas sociales.',
    icon: Landmark,
  },
  {
    step: '02',
    eyebrow: 'El empleado elige su aventura',
    subtitle:
      'Kitesurf, Trekking, Escalada, Funcional... +200 experiencias activas.',
    icon: HandCoins,
  },
  {
    step: '03',
    eyebrow: 'Los créditos nunca se pierden',
    subtitle:
      'Lo no utilizado se acumula en un Fondo de Team Building para eventos grupales o premios internos.',
    icon: Users,
  },
];

const faqs = [
  {
    question: '¿Qué pasa con los créditos que un empleado no usa?',
    answer:
      'A diferencia de los vouchers tradicionales, los créditos no utilizados nunca se pierden. Se acumulan automáticamente en un Fondo de Team Building que la empresa puede usar para eventos grupales, premios internos o redistribuir entre otros empleados.',
  },
  {
    question: '¿Cómo se encuadra legalmente el beneficio?',
    answer:
      'Pulse MOVE se encuadra bajo el Art. 103 bis de la Ley de Contrato de Trabajo (LCT). Esto significa que es un beneficio no remunerativo: 0% de cargas sociales para la empresa, 100% deducible de Ganancias, y no tributa para el empleado.',
  },
  {
    question: '¿Qué tipo de experiencias pueden elegir los empleados?',
    answer:
      'Los empleados acceden a más de 200 experiencias activas: kitesurf, trekking, escalada, funcional, surf, paracaidismo, mountain bike y mucho más. Todas enfocadas en salud activa y bienestar real, no consumo pasivo.',
  },
  {
    question: '¿Cómo se implementa en mi empresa?',
    answer:
      'La implementación es simple y rápida. Agendás una charla de validación con nuestro equipo, definimos el plan y cantidad de empleados, y en menos de una semana tu equipo ya puede empezar a usar sus créditos. Incluimos onboarding completo y soporte dedicado.',
  },
];

export default function MoveLanding() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveWorkflowIndex((current) => (current + 1) % workflows.length);
    }, 2000);

    return () => window.clearInterval(interval);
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

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleLeadSubmit = async (email: string) => {
    await getPulseAPI().appControllerSubscribeToWaitlist({ email });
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

            <button
              onClick={openModal}
              className="inline-flex items-center gap-2 rounded-full bg-[#d5ff2c] px-4 py-2 text-sm font-semibold text-black transition hover:scale-[1.02] hover:bg-[#e2ff69] sm:px-5 sm:py-2.5"
            >
              Agendar reunión
              <ArrowRight className="h-4 w-4" />
            </button>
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

            <div className="relative z-10 mx-auto flex min-h-[calc(100svh-6rem)] max-w-7xl flex-col">
              <div className="mx-auto w-full max-w-5xl text-left">
                <h1 className="max-w-5xl text-4xl font-black tracking-[-0.05em] sm:text-5xl lg:text-7xl">
                  <span className="bg-[linear-gradient(90deg,#CDDC2A_0%,#FFFFFF_100%)] bg-clip-text text-transparent">
                    Invertí en movimiento.
                  </span>
                  <br />
                  <span className="text-white">
                    Eficiencia y cero desperdicio.
                  </span>
                </h1>
                <p className="mt-8 max-w-3xl text-base leading-8 text-white/80 sm:mt-10 sm:text-lg lg:text-xl">
                  Dejá de pagar por beneficios que tus empleados no usan. Pulse
                  MOVE es la primera plataforma donde el 100% de tu presupuesto
                  se transforma en salud activa o vuelve a tu empresa.
                </p>
                <div className="mt-8 sm:mt-10">
                  <button
                    onClick={openModal}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d5ff2c] px-5 py-3 text-sm font-semibold text-black transition hover:scale-[1.02] hover:bg-[#e2ff69] sm:px-6 sm:text-base"
                  >
                    Reservar llamada de validación
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-8 flex flex-1 items-end justify-center overflow-hidden sm:mt-10 lg:mt-4">
                <div className="w-full max-w-[1600px] scale-[0.94] sm:scale-[0.9] lg:scale-[0.82] xl:scale-[0.78]">
                  <div
                    className="relative h-[26vh] w-full overflow-hidden transition-transform duration-150 ease-out sm:h-[30vh] md:h-[34vh] lg:h-[42vh] xl:h-[52vh]"
                    style={{
                      opacity: 1 - heroScrollProgress * 0.82,
                      transform: `translateY(-${heroScrollProgress * 120}px)`,
                      transformOrigin: 'top center',
                    }}
                  >
                    <img
                      src={heroImageSrc}
                      alt="Vista Pool del dashboard de Pulse MOVE"
                      className="w-full rounded-[1.5rem] border border-white/10 object-top shadow-[0_30px_120px_rgba(0,0,0,0.6)] sm:rounded-[2rem]"
                      onError={() => setHeroImageSrc('/mockup.png')}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent via-black/68 to-black sm:h-32 lg:h-44" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            id="product-proof"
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
                    Pulse MOVE permite distribuir créditos desde RRHH y seguir
                    su impacto hasta el wallet del colaborador. La operación
                    sigue siendo simple, pero la trazabilidad también.
                  </p>
                  <p className="mt-6 text-base font-medium text-white/48">
                    Gestión para la empresa. Claridad para el empleado.
                  </p>
                </div>

                <div className="relative mx-auto w-full max-w-4xl lg:max-w-none">
                  <div className="w-[82%] rounded-xl p-2 shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:w-[76%] sm:p-4 lg:w-[70%] xl:w-[66%]">
                    <img
                      src={creditManagementSrc}
                      alt="Vista de gestión y envío de créditos en Pulse MOVE"
                      className="w-full"
                      onError={() => setCreditManagementSrc('/mockup.png')}
                    />
                  </div>

                  <div className="relative z-10 ml-auto -mt-14 mr-3 w-[43%] max-w-[180px] rounded-[1.2rem] border border-white/10 bg-[#111111] p-2 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:-mt-20 sm:mr-5 sm:max-w-[230px] sm:p-3 lg:absolute lg:bottom-[-2.5rem] lg:right-[1.5rem] lg:mt-0 lg:mr-0 lg:w-[30%] lg:max-w-[280px] xl:right-[2rem] xl:w-[28%] xl:max-w-[300px]">
                    <img
                      src={walletSupportSrc}
                      alt="Wallet del colaborador con saldo y movimientos"
                      className="w-full rounded-[1.2rem]"
                      onError={() => setWalletSupportSrc('/mockup-2.png')}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* <section className="snap-start px-6 py-18 sm:px-8 lg:px-12 lg:py-24">
            <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
              <div className="rounded-[2rem] border border-white/10 bg-black p-8">
                <h2 className="text-3xl font-black tracking-[-0.04em] text-white sm:text-4xl">
                  Mejor control que un voucher genérico, con una operación más
                  clara para RRHH.
                </h2>
                <p className="mt-5 text-base leading-8 text-white/78">
                  El contraste de la página no depende de claims futuristas.
                  Está escrito sobre tres cosas verificables en el ticket:
                  control de distribución, visibilidad operativa y encuadre
                  legal del beneficio.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  {trustMetrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-[1.4rem] border border-white/10 bg-black p-4"
                    >
                      <p className="text-3xl font-black text-[#d5ff2c]">
                        {metric.value}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-white/70">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-white/10 bg-black p-6">
                <div className="grid gap-4">
                  {comparisonRows.map((row) => (
                    <div
                      key={row.legacy}
                      className="grid gap-4 rounded-[1.4rem] border border-white/8 bg-black p-5 md:grid-cols-2"
                    >
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-white/40">
                          Vouchers tradicionales
                        </p>
                        <p className="mt-3 text-sm leading-7 text-white/62">
                          {row.legacy}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-[#d5ff2c]">
                          Pulse MOVE
                        </p>
                        <p className="mt-3 text-sm leading-7 text-white/88">
                          {row.move}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-black p-5">
                  <div className="flex items-start gap-4">
                    <div className="rounded-2xl bg-[#d5ff2c]/12 p-3 text-[#d5ff2c]">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black">
                        Encadre legal y rollout sin dramatismo
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-white/64">
                        La sección de confianza mantiene el marco del Art. 103
                        bis, implementación rápida, soporte de onboarding y una
                        promesa prudente sobre reporting. Si aparecen logos o
                        referencias reales después, este bloque ya tiene lugar
                        para incorporarlos sin rediseño.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section> */}

          <section
            id="workflows"
            className="snap-start px-6 py-18 sm:px-8 lg:px-12 lg:py-24"
          >
            <div className="mx-auto max-w-7xl">
              <div className="mx-auto max-w-4xl text-center">
                <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#d5ff2c]">
                  Ciclo MOVE
                </p>
                <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl">
                  ¿Cómo funciona?
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-white/68">
                  Tres pasos simples: cargás créditos, los distribuís y tu
                  equipo los usa.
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
            className="snap-start px-6 py-18 sm:px-8 lg:px-12 lg:py-24"
          >
            <div className="mx-auto max-w-5xl">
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

          <section className="snap-start px-6 pb-20 pt-6 sm:px-8 lg:px-12 lg:pb-24">
            <div className="mx-auto max-w-4xl text-center">
              <h2 className="text-3xl font-black tracking-[-0.04em] text-white sm:text-5xl">
                Sumá a tu empresa a la
                <br />
                <span className="text-[#d5ff2c]">cultura del movimiento.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/68">
                Hablemos sobre cómo Pulse MOVE puede transformar los beneficios
                de tu equipo en una inversión real en salud activa.
              </p>
              <div className="mt-10">
                <button
                  onClick={openModal}
                  className="inline-flex items-center gap-2 rounded-full bg-[#d5ff2c] px-8 py-4 text-lg font-semibold text-black transition hover:scale-[1.02] hover:bg-[#e2ff69]"
                >
                  Quiero Pulse MOVE en mi equipo
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Agendar validación con Pulse MOVE"
        description="Dejanos tu email y coordinamos una conversación para revisar encaje, operación y próximos pasos."
        submitLabel="Solicitar contacto"
        successTitle="Solicitud enviada"
        successMessage="Te vamos a contactar para coordinar una llamada de validación."
        onSubmit={handleLeadSubmit}
      />
    </div>
  );
}
