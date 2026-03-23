import { useEffect, useRef, useState } from 'react';
import { AuthForm } from '@/components/auth/LoginForm';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  QrCode,
  BarChart3,
  ShoppingCart,
  Users,
  X,
  Check,
  Star,
  Mountain,
  Zap,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from '@tanstack/react-router';

const features = [
  {
    eyebrow: 'Publicá en minutos',
    title: 'Gestión de Actividades',
    description:
      'Creá experiencias en minutos. Título, descripción, ubicación, fotos, horarios y cupos — todo configurable. Publicá y compartí con un link.',
    icon: Activity,
    screenshotLabel: 'Activity creation form with preview card',
    align: 'left' as const,
  },
  {
    eyebrow: 'Cobrá sin fricción',
    title: 'Venta y Órdenes',
    description:
      'Vendé online sin intermediarios. Recibí pagos por transferencia o MercadoPago. Visualizá cada orden, aprobá transferencias y controlá tus ingresos en tiempo real.',
    icon: ShoppingCart,
    screenshotLabel: 'Orders table with status badges and revenue chart',
    align: 'right' as const,
  },
  {
    eyebrow: 'Todo centralizado',
    title: 'Gestión de Participantes',
    description:
      'Sabé quién viene a cada actividad. Lista de participantes, datos de contacto, estado de pago — todo en un solo lugar.',
    icon: Users,
    screenshotLabel: 'Participant list with avatars and status indicators',
    align: 'left' as const,
  },
  {
    eyebrow: 'Check-in instantáneo',
    title: 'Scanner QR',
    description:
      'Validá entradas en segundos. Escaneá el QR de cada participante desde tu celular y llevá el control de asistencia en tiempo real.',
    icon: QrCode,
    screenshotLabel: 'Mobile QR scanner interface',
    align: 'right' as const,
  },
  {
    eyebrow: 'Organizá tu agenda',
    title: 'Calendario y Reservas',
    description:
      'Vista de calendario con todas tus experiencias programadas, capacidad disponible y reservas confirmadas.',
    icon: CalendarDays,
    screenshotLabel: 'Calendar view with color-coded events',
    align: 'left' as const,
  },
  {
    eyebrow: 'Decisiones con datos',
    title: 'Analíticas e Informes',
    description:
      'Revenue total, experiencias activas, participantes, valoración promedio — entendé tu negocio con datos reales desde tu panel.',
    icon: BarChart3,
    screenshotLabel: 'Analytics dashboard with KPI cards and charts',
    align: 'right' as const,
  },
];

const steps = [
  {
    step: '01',
    title: 'Creá tu perfil de organizador',
    description:
      'Configurá tu organización, métodos de pago y categorías en minutos.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Publicá tu primera actividad',
    description:
      'Agregá fotos, horarios, precios y cupos. Compartí el link con tu audiencia.',
    icon: Activity,
  },
  {
    step: '03',
    title: 'Gestioná y cobrá',
    description:
      'Recibí reservas, validá asistencia con QR y controlá tus ingresos desde el dashboard.',
    icon: BarChart3,
  },
];

const faqs = [
  {
    question: '¿Cuánto cuesta Pulse?',
    answer:
      'Pulse es gratis para empezar. El plan Pro tiene un costo mensual accesible pensado para organizadores que quieren escalar.',
  },
  {
    question: '¿Qué métodos de pago aceptan mis clientes?',
    answer:
      'Transferencia bancaria y MercadoPago. Vos controlás qué opciones habilitar.',
  },
  {
    question: '¿Puedo usar Pulse para cualquier tipo de actividad?',
    answer:
      'Sí — senderismo, escalada, surf, trail running, cabalgatas, mountain bike y cualquier experiencia al aire libre.',
  },
  {
    question: '¿Cómo funciona el scanner QR?',
    answer:
      'Cada orden genera un QR único. Desde tu celular escaneás y validás la entrada en tiempo real.',
  },
  {
    question: '¿Necesito conocimientos técnicos?',
    answer:
      'No. Pulse está diseñado para que cualquier organizador pueda publicar y vender en minutos.',
  },
];

const pricingPlans = [
  {
    name: 'Gratis',
    price: '$0',
    period: '/mes',
    description: 'Para organizadores que están empezando',
    features: [
      'Hasta 3 actividades activas',
      'Gestión básica de órdenes',
      'Scanner QR de check-in',
      'Perfil de organizador',
    ],
    cta: 'Empezá gratis',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$4.990',
    period: '/mes',
    description: 'Para organizadores que quieren escalar',
    features: [
      'Actividades ilimitadas',
      'Analíticas avanzadas',
      'Gestión de embajadores',
      'Mensajería con clientes',
      'Soporte prioritario',
      'Calendario y reservas',
    ],
    cta: 'Comenzar con Pro',
    highlighted: true,
  },
];

const painPoints = [
  {
    icon: Mountain,
    title: 'Publicar debería ser tan fácil como organizar',
    description:
      'Pasás más tiempo armando flyers y respondiendo mensajes que planificando la aventura.',
  },
  {
    icon: Zap,
    title: 'Cobrar no debería ser un dolor de cabeza',
    description:
      'Transferencias sin confirmar, pagos perdidos, Excel interminable. Suena familiar?',
  },
  {
    icon: Shield,
    title: 'Gestionar clientes no debería ser manual',
    description:
      'Listas en WhatsApp, check-in a mano, sin datos de quién vino y quién no.',
  },
];

export default function NewLandingPage() {
  const [showAuth, setShowAuth] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(-1);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const prefersReducedMotion = useRef(false);
  const navigator = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
  }, []);

  useEffect(() => {
    if (user) {
      navigator({ to: '/' });
    }
  }, [user]);

  useEffect(() => {
    if (prefersReducedMotion.current) return;
    const interval = window.setInterval(() => {
      setActiveStepIndex((current) => (current + 1) % steps.length);
    }, 2500);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen overflow-y-auto scroll-smooth bg-[#0c0c0c] text-white">
      {/* Auth Dialog */}
      <Dialog open={showAuth} onOpenChange={setShowAuth}>
        <DialogContent className="max-w-md border-0 bg-transparent p-0 shadow-none dark">
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowAuth(false)}
              className="absolute -right-0 -top-12 z-50 text-foreground hover:bg-accent"
            >
              <X className="h-4 w-4" />
            </Button>
            <AuthForm />
          </div>
        </DialogContent>
      </Dialog>

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6 lg:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/[0.06] bg-[#141414]/80 px-5 py-3 backdrop-blur-xl sm:px-6 sm:py-4">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-[#CDDC2A]" />
            <span
              className="text-xl font-bold tracking-[-0.03em]"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              PULSE
            </span>
          </div>

          <div className="flex items-center gap-3 lg:gap-5">
            <a
              href="#features"
              className="hidden text-sm text-white/70 transition hover:text-white md:inline"
            >
              Funcionalidades
            </a>
            <a
              href="#how-it-works"
              className="hidden text-sm text-white/70 transition hover:text-white md:inline"
            >
              Cómo funciona
            </a>
            <a
              href="#pricing"
              className="hidden text-sm text-white/70 transition hover:text-white md:inline"
            >
              Precios
            </a>
            <a
              href="#faq"
              className="hidden text-sm text-white/70 transition hover:text-white md:inline"
            >
              FAQ
            </a>
            <button
              onClick={() => setShowAuth(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#CDDC2A] px-5 py-2.5 text-sm font-semibold text-[#0c0c0c] transition hover:scale-[1.02] hover:shadow-[0_0_24px_rgba(205,220,42,0.35)]"
            >
              Empezá gratis
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 pb-20 pt-20 sm:px-6 sm:pt-28 lg:px-12 lg:pt-36">
          {/* Background glow */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 rounded-full bg-[#CDDC2A] opacity-[0.04] blur-[120px]" />
          </div>

          <div className="relative z-10 mx-auto max-w-7xl">
            <div className="mx-auto max-w-5xl text-center">
              <h1
                className="text-[2.65rem] font-black leading-[0.92] tracking-[-0.05em] sm:text-6xl sm:leading-[0.95] lg:text-7xl"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                <span className="bg-gradient-to-r from-[#CDDC2A] to-[#8FDAFF] bg-clip-text text-transparent">
                  PUBLICÁ TU AVENTURA.
                </span>
                <br />
                <span className="text-white">GESTIONÁ TUS CLIENTES.</span>
                <br />
                <span className="text-white/90">COBRÁ SIN FRICCIÓN.</span>
              </h1>
              <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-[#c4c4c4] sm:text-xl">
                La plataforma todo-en-uno para organizadores de actividades al
                aire libre. Creá experiencias, vendé online, gestioná
                participantes y cobrá — todo desde un solo lugar.
              </p>
              <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                <button
                  onClick={() => setShowAuth(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#CDDC2A] px-8 py-4 text-lg font-semibold text-[#0c0c0c] transition hover:scale-[1.02] hover:shadow-[0_8px_32px_rgba(205,220,42,0.35)]"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  CREÁ TU PRIMERA ACTIVIDAD
                  <ArrowRight className="h-5 w-5" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#CDDC2A] px-8 py-4 text-lg font-medium text-[#CDDC2A] transition hover:bg-[rgba(205,220,42,0.08)] hover:shadow-[0_8px_24px_rgba(205,220,42,0.15)]"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  VER CÓMO FUNCIONA
                </a>
              </div>
            </div>

            {/* Hero product screenshot placeholder */}
            <div className="mx-auto mt-16 max-w-5xl">
              <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#141414] shadow-[0_30px_120px_rgba(0,0,0,0.6)]">
                <div className="flex h-[350px] items-center justify-center sm:h-[450px] lg:h-[550px]">
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CDDC2A]/10">
                      <Activity className="h-8 w-8 text-[#CDDC2A]" />
                    </div>
                    <p className="text-lg font-medium text-white/40">
                      Product Screenshot
                    </p>
                    <p className="mt-1 text-sm text-white/25">
                      Dashboard overview — activities, revenue, upcoming events
                    </p>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#0c0c0c]" />
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof */}
        <section className="border-y border-white/[0.06] bg-[#141414] px-4 py-8 sm:px-6 lg:px-12">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <p className="text-sm font-medium tracking-wide text-white/40">
              Usado por{' '}
              <span className="text-[#CDDC2A]">+200 organizadores</span> en
              Argentina
            </p>
            <div className="flex -space-x-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#141414] bg-[#262626] text-[10px] font-bold text-white/50"
                >
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#141414] bg-[#CDDC2A]/20 text-[10px] font-bold text-[#CDDC2A]">
                +
              </div>
            </div>
          </div>
        </section>

        {/* Pain Points / Problem Statement */}
        <section className="px-4 py-24 sm:px-6 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-16 max-w-3xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#F26922]">
                El problema
              </p>
              <h2
                className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                ORGANIZAR AVENTURAS ES INCREÍBLE.
                <br />
                <span className="text-[#c4c4c4]">
                  ADMINISTRARLAS, NO TANTO.
                </span>
              </h2>
            </div>

            <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
              {painPoints.map((point) => {
                const Icon = point.icon;
                return (
                  <div
                    key={point.title}
                    className="rounded-[1.5rem] border border-white/[0.08] bg-[#141414] p-6"
                  >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F26922]/10">
                      <Icon className="h-6 w-6 text-[#F26922]" />
                    </div>
                    <h3 className="text-lg font-bold">{point.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-[#c4c4c4]">
                      {point.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Feature Showcase */}
        <section id="features" className="px-4 py-24 sm:px-6 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-20 max-w-3xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#CDDC2A]">
                Funcionalidades
              </p>
              <h2
                className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                TODO LO QUE NECESITÁS PARA ORGANIZAR AVENTURAS
              </h2>
              <p className="mt-6 text-lg leading-8 text-[#c4c4c4]">
                Desde la creación hasta el check-in, Pulse cubre cada paso del
                proceso.
              </p>
            </div>

            <div className="space-y-32">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                const isLeft = feature.align === 'left';

                return (
                  <div
                    key={feature.title}
                    className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${
                      !isLeft ? 'lg:[direction:rtl]' : ''
                    }`}
                  >
                    <div className={!isLeft ? 'lg:[direction:ltr]' : ''}>
                      <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#CDDC2A]">
                        {feature.eyebrow}
                      </p>
                      <h3
                        className="mt-4 text-2xl font-black tracking-[-0.03em] sm:text-4xl"
                        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                      >
                        {feature.title.toUpperCase()}
                      </h3>
                      <p className="mt-5 text-base leading-8 text-[#c4c4c4] sm:text-lg">
                        {feature.description}
                      </p>
                    </div>

                    <div className={!isLeft ? 'lg:[direction:ltr]' : ''}>
                      <div className="overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-[#141414]">
                        <div className="flex h-[280px] items-center justify-center sm:h-[340px]">
                          <div className="text-center">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#CDDC2A]/10">
                              <Icon className="h-6 w-6 text-[#CDDC2A]" />
                            </div>
                            <p className="text-sm font-medium text-white/30">
                              {feature.screenshotLabel}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="relative overflow-hidden bg-[#141414] px-4 py-24 sm:px-6 lg:px-12"
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/2 top-1/2 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#CDDC2A] opacity-[0.03] blur-[150px]" />
          </div>

          <div className="relative z-10 mx-auto max-w-7xl">
            <div className="mx-auto mb-16 max-w-3xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#CDDC2A]">
                En 3 pasos
              </p>
              <h2
                className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                EMPEZÁ EN MINUTOS
              </h2>
              <p className="mt-5 text-lg leading-8 text-[#c4c4c4]">
                Publicar tu primera actividad y recibir reservas nunca fue tan
                simple.
              </p>
            </div>

            <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-3">
              {steps.map((step, index) => {
                const isActive = activeStepIndex === index;
                const Icon = step.icon;

                return (
                  <div
                    key={step.step}
                    className={`rounded-[1.8rem] px-6 py-8 text-center transition-all duration-500 ${
                      isActive
                        ? '-translate-y-2 bg-[#1a1919]'
                        : 'translate-y-0 bg-transparent'
                    }`}
                  >
                    <div
                      className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border transition-all duration-500 ${
                        isActive
                          ? 'border-[#CDDC2A] bg-[#CDDC2A] text-[#0c0c0c] shadow-[0_0_30px_rgba(205,220,42,0.35)]'
                          : 'border-white/10 bg-[#1a1919] text-white'
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <p className="mt-5 text-sm font-bold uppercase tracking-[0.22em] text-[#CDDC2A]">
                      Paso {step.step}
                    </p>
                    <h3
                      className={`mt-3 text-xl font-black transition-colors duration-500 ${
                        isActive ? 'text-[#CDDC2A]' : 'text-white'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p
                      className={`mt-3 text-sm leading-7 transition-colors duration-500 ${
                        isActive ? 'text-white' : 'text-[#c4c4c4]'
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="px-4 py-24 sm:px-6 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-16 max-w-3xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#CDDC2A]">
                Precios
              </p>
              <h2
                className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                SIMPLE Y TRANSPARENTE
              </h2>
              <p className="mt-5 text-lg leading-8 text-[#c4c4c4]">
                Empezá gratis. Escalá cuando estés listo.
              </p>
            </div>

            <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
              {pricingPlans.map((plan) => (
                <div
                  key={plan.name}
                  className={`relative overflow-hidden rounded-[1.5rem] p-8 ${
                    plan.highlighted
                      ? 'border border-[#CDDC2A]/30 bg-[#141414] shadow-[0_0_60px_rgba(205,220,42,0.06)]'
                      : 'border border-white/[0.08] bg-[#141414]'
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute right-4 top-4">
                      <div className="flex items-center gap-1 rounded-full bg-[#CDDC2A]/10 px-3 py-1 text-xs font-bold text-[#CDDC2A]">
                        <Star className="h-3 w-3" />
                        Popular
                      </div>
                    </div>
                  )}
                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  <p className="mt-1 text-sm text-white/50">
                    {plan.description}
                  </p>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-black tracking-tight">
                      {plan.price}
                    </span>
                    <span className="text-sm text-white/40">{plan.period}</span>
                  </div>
                  <ul className="mt-8 space-y-3">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-center gap-3 text-sm text-[#c4c4c4]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#CDDC2A]" />
                        {feat}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setShowAuth(true)}
                    className={`mt-8 w-full cursor-pointer rounded-full py-3 text-sm font-semibold transition hover:scale-[1.01] ${
                      plan.highlighted
                        ? 'bg-[#CDDC2A] text-[#0c0c0c] hover:shadow-[0_8px_32px_rgba(205,220,42,0.35)]'
                        : 'border-2 border-[#CDDC2A] text-[#CDDC2A] hover:bg-[rgba(205,220,42,0.08)]'
                    }`}
                  >
                    {plan.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="relative bg-[#141414] px-4 py-24 sm:px-6 lg:px-12"
        >
          <div className="relative z-10 mx-auto max-w-4xl">
            <div className="mb-12 text-center">
              <h2
                className="text-3xl font-black tracking-[-0.04em] sm:text-5xl"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                PREGUNTAS <span className="text-[#CDDC2A]">FRECUENTES</span>
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;

                return (
                  <div
                    key={faq.question}
                    className={`overflow-hidden rounded-[1.2rem] border border-white/[0.08] px-6 py-1 transition-all duration-300 ${
                      isOpen ? 'bg-[#1a1919]' : 'bg-[#141414]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${index}`}
                      onClick={() =>
                        setOpenFaqIndex((current) =>
                          current === index ? -1 : index,
                        )
                      }
                      className={`flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-lg font-medium transition-colors ${
                        isOpen ? 'text-[#CDDC2A]' : 'text-white'
                      }`}
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 transition-all duration-300 ${
                          isOpen ? 'rotate-180 text-[#CDDC2A]' : 'text-white/50'
                        }`}
                      />
                    </button>
                    <div
                      id={`faq-answer-${index}`}
                      role="region"
                      aria-labelledby={`faq-question-${index}`}
                      className={`grid transition-all duration-300 ease-out ${
                        isOpen
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-70'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p
                          className={`max-w-3xl text-sm leading-8 text-[#c4c4c4] transition-all duration-300 ${
                            isOpen
                              ? 'translate-y-0 pb-5'
                              : '-translate-y-2 pb-0'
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

        {/* Final CTA */}
        <section className="px-4 py-24 sm:px-6 lg:px-12">
          <div className="mx-auto max-w-4xl text-center">
            <h2
              className="text-[2.35rem] font-black leading-[0.95] tracking-[-0.05em] sm:text-5xl"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              TU PRÓXIMA AVENTURA
              <br />
              <span className="bg-gradient-to-r from-[#CDDC2A] to-[#8FDAFF] bg-clip-text text-transparent">
                EMPIEZA ACÁ.
              </span>
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[#c4c4c4]">
              Unite a los organizadores que ya gestionan sus actividades con
              Pulse. Publicá, vendé y cobrá — todo en un solo lugar.
            </p>
            <div className="mt-10">
              <button
                onClick={() => setShowAuth(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#CDDC2A] px-8 py-4 text-lg font-semibold text-[#0c0c0c] transition hover:scale-[1.02] hover:shadow-[0_8px_32px_rgba(205,220,42,0.35)]"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                CREÁ TU CUENTA GRATIS
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] bg-[#0c0c0c] px-4 py-12 sm:px-6 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#CDDC2A]" />
              <span
                className="text-lg font-bold"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                PULSE
              </span>
            </div>
            <nav className="flex flex-wrap gap-6 text-sm text-white/40">
              <a href="#features" className="transition hover:text-white">
                Funcionalidades
              </a>
              <a href="#how-it-works" className="transition hover:text-white">
                Cómo funciona
              </a>
              <a href="#pricing" className="transition hover:text-white">
                Precios
              </a>
              <a href="#faq" className="transition hover:text-white">
                FAQ
              </a>
            </nav>
          </div>
          <div className="mt-8 border-t border-white/[0.06] pt-6">
            <p className="text-sm text-white/30">
              © 2025 Pulse. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
