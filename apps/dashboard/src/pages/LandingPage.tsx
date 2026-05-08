import { useEffect, useRef, useState } from 'react';
import appMerchImage from '@/assets/app-merch.png';
import dashboardActivitiesImage from '@/assets/dashboard-activities.png';
import dashboardHeroImage from '@/assets/dashboard-hero.png';
import dashboardMerchImage from '@/assets/dashboard-merch.png';
import dashboardOrdersImage from '@/assets/dashboard-orders.png';
import dashboardPaymentMethodsImage from '@/assets/dashboard-payment-methods.png';
import { AuthForm } from '@/components/auth/LoginForm';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  Activity,
  ArrowRight,
  ChevronDown,
  ClipboardList,
  BarChart3,
  ShoppingBag,
  ShoppingCart,
  X,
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
    imageSrc: dashboardActivitiesImage,
    imageAlt: 'Vista de gestión de actividades en Pulse',
    screenshotLabel: 'Activity creation form with preview card',
    align: 'left' as const,
  },
  {
    eyebrow: 'Ingresos extra',
    title: 'Venta de Items',
    description:
      'Vendé merch y productos complementarios desde la misma app. Sumá items a tu oferta, controlá stock y generá ingresos adicionales sin salir de Pulse.',
    icon: ShoppingBag,
    imageSrc: dashboardMerchImage,
    secondaryImageSrc: appMerchImage,
    imageAlt: 'Vista de catálogo de merch en Pulse',
    secondaryImageAlt: 'Vista de compra de merch en Pulse',
    screenshotLabel: 'Merch and add-on sales management',
    align: 'right' as const,
  },
  {
    eyebrow: 'Cobrá sin fricción',
    title: 'Venta y Órdenes',
    description:
      'Vendé online sin intermediarios. Recibí pagos por transferencia o MercadoPago. Visualizá cada orden, aprobá transferencias y controlá tus ingresos en tiempo real.',
    icon: ShoppingCart,
    imageSrc: dashboardOrdersImage,
    secondaryImageSrc: dashboardPaymentMethodsImage,
    imageAlt: 'Vista de órdenes en Pulse',
    secondaryImageAlt: 'Vista de métodos de pago en Pulse',
    screenshotLabel: 'Orders table with status badges and revenue chart',
    align: 'left' as const,
  },
  // {
  //   eyebrow: 'Todo centralizado',
  //   title: 'Gestión de Participantes',
  //   description:
  //     'Sabé quién viene a cada actividad. Lista de participantes, datos de contacto, estado de pago — todo en un solo lugar.',
  //   icon: Users,
  //   screenshotLabel: 'Participant list with avatars and status indicators',
  //   align: 'right' as const,
  // },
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
      'Recibí reservas, vendé productos complementarios y controlá tus ingresos desde el dashboard.',
    icon: BarChart3,
  },
];

const faqs = [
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
    question: '¿Puedo vender productos además de mis experiencias?',
    answer:
      'Sí. Podés ofrecer merch y otros items complementarios desde la app para sumar ingresos en cada experiencia.',
  },
  {
    question: '¿Necesito conocimientos técnicos?',
    answer:
      'No. Pulse está diseñado para que cualquier organizador pueda publicar y vender en minutos.',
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

const installmentFees = [
  {
    installments: '2x',
    standardCommission: '9,99%',
    pulseCommission: '6,1%',
  },
  {
    installments: '3x',
    standardCommission: '12,99%',
    pulseCommission: '8,3%',
  },
];

const paymentMethodFees = [
  {
    method: 'Dinero en cuenta',
    commission: '0,6%',
    release: '10 días',
  },
  {
    method: 'Tarjeta de Débito',
    commission: '1,6%',
    release: '10 días',
  },
  {
    method: 'Tarjeta de Crédito',
    commission: '3,8%',
    release: '12 días',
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
  }, [navigator, user]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const root = document.getElementById('root');

    const previousHtmlBackground = html.style.backgroundColor;
    const previousBodyBackground = body.style.backgroundColor;
    const previousRootBackground = root?.style.backgroundColor ?? '';

    html.style.backgroundColor = '#000000';
    body.style.backgroundColor = '#000000';
    if (root) {
      root.style.backgroundColor = '#000000';
    }

    return () => {
      html.style.backgroundColor = previousHtmlBackground;
      body.style.backgroundColor = previousBodyBackground;
      if (root) {
        root.style.backgroundColor = previousRootBackground;
      }
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion.current) return;
    const interval = window.setInterval(() => {
      setActiveStepIndex((current) => (current + 1) % steps.length);
    }, 2500);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="h-screen overflow-y-auto scroll-smooth bg-black text-white">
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

      <div className="relative z-10">
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 -mb-20 px-4 pt-4 sm:-mb-24 sm:px-6 sm:pt-6 lg:px-12">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-2 py-3 sm:px-5 sm:py-4">
            <div className="flex items-center">
              <img src="/logo.svg" alt="Pulse" className="h-5 w-auto sm:h-6" />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 lg:gap-5">
              <a
                href="#features"
                className="hidden text-sm text-white/85 transition hover:text-white md:inline"
              >
                Funcionalidades
              </a>
              <a
                href="#how-it-works"
                className="hidden text-sm text-white/85 transition hover:text-white md:inline"
              >
                Cómo funciona
              </a>
              <a
                href="#faq"
                className="hidden text-sm text-white/85 transition hover:text-white md:inline"
              >
                FAQ
              </a>
              <button
                onClick={() => setShowAuth(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#d5ff2c] px-5 py-2.5 text-sm font-semibold leading-tight text-black transition hover:scale-[1.02] hover:bg-[#e2ff69] sm:inline-flex"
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

              {/* Hero product image */}
              <div className="mx-auto mt-16 max-w-5xl">
                <div className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#090909] shadow-[0_30px_120px_rgba(0,0,0,0.6)]">
                  <img
                    src={dashboardHeroImage}
                    alt="Vista del dashboard de Pulse"
                    className="block h-auto w-full"
                    loading="eager"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Social Proof */}
          {/* <section className="border-y border-white/[0.06] bg-[#141414] px-4 py-8 sm:px-6 lg:px-12">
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
        </section> */}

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
                {features.map((feature) => {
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
                          style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                          }}
                        >
                          {feature.title.toUpperCase()}
                        </h3>
                        <p className="mt-5 text-base leading-8 text-[#c4c4c4] sm:text-lg">
                          {feature.description}
                        </p>
                      </div>

                      <div className={!isLeft ? 'lg:[direction:ltr]' : ''}>
                        {feature.imageSrc ? (
                          <div className="relative">
                            <div className="overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-[#090909] shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
                              <img
                                src={feature.imageSrc}
                                alt={feature.imageAlt ?? feature.title}
                                className="block h-auto w-full"
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            </div>

                            {feature.secondaryImageSrc ? (
                              <div className="mt-4 ml-auto w-[43%] max-w-[225px] overflow-hidden rounded-[1.35rem] border border-white/[0.08] bg-[#090909] shadow-[0_24px_80px_rgba(0,0,0,0.45)] lg:absolute lg:-bottom-8 lg:right-6 lg:mt-0 lg:w-[35%] lg:max-w-[255px]">
                                <img
                                  src={feature.secondaryImageSrc}
                                  alt={
                                    feature.secondaryImageAlt ??
                                    feature.imageAlt ??
                                    feature.title
                                  }
                                  className="block h-auto w-full"
                                  loading="lazy"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              </div>
                            ) : null}
                          </div>
                        ) : (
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
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Payment Fees */}
          <section className="px-4 py-16 sm:px-6 lg:px-12">
            <div className="mx-auto max-w-5xl space-y-6">
              <div className="overflow-hidden rounded-[1.25rem] border border-white/[0.06] bg-[#070707] px-4 py-6 shadow-[0_18px_60px_rgba(0,0,0,0.4)] sm:px-6 sm:py-7 lg:px-8">
                <h2
                  className="text-sm font-black uppercase tracking-[0.28em] text-[#CDDC2A] sm:text-lg"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  Medios de pago — Mercado Pago
                </h2>

                <div className="mt-4 overflow-x-auto">
                  <table
                    className="w-full min-w-[580px] border-collapse"
                    aria-label="Comisiones y liberación de medios de pago con Mercado Pago"
                  >
                    <thead>
                      <tr className="bg-[#292929]">
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-left text-xs font-black uppercase tracking-[0.16em] text-[#9f9f9f] sm:text-base"
                          style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                          }}
                        >
                          Medio de pago
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.16em] text-[#9f9f9f] sm:text-base"
                          style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                          }}
                        >
                          Comisión
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.16em] text-[#9f9f9f] sm:text-base"
                          style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                          }}
                        >
                          Liberación
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paymentMethodFees.map((fee, index) => (
                        <tr
                          key={fee.method}
                          className={
                            index < paymentMethodFees.length - 1
                              ? 'border-b border-white/[0.09]'
                              : undefined
                          }
                        >
                          <th
                            scope="row"
                            className="px-5 py-4 text-left text-lg font-black text-[#b7b7b7]"
                            style={{
                              fontFamily: "'Barlow Condensed', sans-serif",
                            }}
                          >
                            {fee.method}
                          </th>
                          <td
                            className="px-5 py-4 text-center text-lg font-black text-[#CDDC2A]"
                            style={{
                              fontFamily: "'Barlow Condensed', sans-serif",
                            }}
                          >
                            {fee.commission}
                          </td>
                          <td
                            className="px-5 py-4 text-center text-lg font-black text-white"
                            style={{
                              fontFamily: "'Barlow Condensed', sans-serif",
                            }}
                          >
                            {fee.release}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="overflow-hidden rounded-[1.25rem] border border-white/[0.06] bg-[#070707] px-4 py-6 shadow-[0_18px_60px_rgba(0,0,0,0.4)] sm:px-6 sm:py-7 lg:px-8">
                <h2
                  className="text-sm font-black uppercase tracking-[0.28em] text-[#CDDC2A] sm:text-lg"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  Cuotas sin interés para el pagador
                </h2>

                <div className="mt-4 overflow-x-auto">
                  <table
                    className="w-full min-w-[580px] border-collapse"
                    aria-label="Comisiones de cuotas sin interés para el pagador"
                  >
                    <thead>
                      <tr className="bg-[#292929]">
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-left text-xs font-black uppercase tracking-[0.16em] text-[#9f9f9f] sm:text-base"
                          style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                          }}
                        >
                          Cuotas sin interés
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.16em] text-[#9f9f9f] sm:text-base"
                          style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                          }}
                        >
                          Comisión estándar
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.16em] text-[#CDDC2A] sm:text-base"
                          style={{
                            fontFamily: "'Barlow Condensed', sans-serif",
                          }}
                        >
                          Comisión con Pulse
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {installmentFees.map((fee, index) => (
                        <tr
                          key={fee.installments}
                          className={
                            index < installmentFees.length - 1
                              ? 'border-b border-white/[0.09]'
                              : undefined
                          }
                        >
                          <th
                            scope="row"
                            className="px-5 py-4 text-left text-lg font-black text-[#9f9f9f]"
                            style={{
                              fontFamily: "'Barlow Condensed', sans-serif",
                            }}
                          >
                            {fee.installments}
                          </th>
                          <td
                            className="px-5 py-4 text-center text-lg font-black text-white"
                            style={{
                              fontFamily: "'Barlow Condensed', sans-serif",
                            }}
                          >
                            {fee.standardCommission}
                          </td>
                          <td
                            className="px-5 py-4 text-center text-lg font-black text-[#CDDC2A]"
                            style={{
                              fontFamily: "'Barlow Condensed', sans-serif",
                            }}
                          >
                            {fee.pulseCommission}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
                            isOpen
                              ? 'rotate-180 text-[#CDDC2A]'
                              : 'text-white/50'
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
              <div className="flex items-center">
                <img
                  src="/logo.svg"
                  alt="Pulse"
                  className="h-5 w-auto sm:h-6"
                />
              </div>
              <nav className="flex flex-wrap gap-6 text-sm text-white/40">
                <a href="#features" className="transition hover:text-white">
                  Funcionalidades
                </a>
                <a href="#how-it-works" className="transition hover:text-white">
                  Cómo funciona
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
    </div>
  );
}
