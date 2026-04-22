export type EmailTemplatePreviewScenarioDefinition = {
  id: string;
  label: string;
  description: string;
  data: Record<string, unknown>;
};

export type EmailTemplatePreviewDefinition = {
  id: string;
  title: string;
  description: string;
  scenarios: EmailTemplatePreviewScenarioDefinition[];
};

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function createBannerDataUri(
  headline: string,
  accentColor: string,
  backgroundColor: string,
): string {
  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520" role="img" aria-label="${headline}">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${backgroundColor}" />
          <stop offset="100%" stop-color="#0c0c0c" />
        </linearGradient>
      </defs>
      <rect width="1200" height="520" fill="url(#bg)" />
      <circle cx="950" cy="80" r="160" fill="${accentColor}" fill-opacity="0.22" />
      <circle cx="180" cy="420" r="220" fill="${accentColor}" fill-opacity="0.14" />
      <text x="72" y="228" fill="#ffffff" font-family="Arial, sans-serif" font-size="68" font-weight="700">${headline}</text>
      <text x="72" y="294" fill="${accentColor}" font-family="Arial, sans-serif" font-size="28">Preview con datos de ejemplo</text>
    </svg>
  `);
}

const sharedLinks = {
  unsubscribeUrl: 'https://pulse.app/preferencias/notificaciones',
};

export const emailTemplatePreviewDefinitions: EmailTemplatePreviewDefinition[] =
  [
    {
      id: 'customer-invitation',
      title: 'Te invitaron a Pulse',
      description:
        'Invitación inicial enviada cuando una empresa suma a una persona a su programa.',
      scenarios: [
        {
          id: 'default',
          label: 'Invitación con créditos',
          description:
            'Muestra la invitación con el saldo inicial disponible para reservar.',
          data: {
            company: {
              name: 'Banco Delta',
            },
            ledger: {
              credits: '18.000',
            },
            signupUrl: 'https://app.thepulseapp.com.ar/sign-in?mode=sign-up',
            ...sharedLinks,
          },
        },
      ],
    },
    {
      id: 'onboarding-customer',
      title: 'Tu aventura empieza acá — Pulse',
      description:
        'Bienvenida para clientes finales una vez que ya tienen acceso a Pulse.',
      scenarios: [
        {
          id: 'default',
          label: 'Alta orgánica',
          description:
            'Versión sin créditos, para personas que entran sin una invitación corporativa con saldo.',
          data: {
            company: {
              name: 'Banco Delta',
            },
            customer: {
              name: 'Lucía Fernández',
            },
            exploreUrl: 'https://pulse.app/actividades',
            ...sharedLinks,
          },
        },
        {
          id: 'credits',
          label: 'Invitada con créditos',
          description:
            'Incluye el bloque de créditos cuando la persona fue invitada con saldo corporativo.',
          data: {
            company: {
              name: 'Banco Delta',
            },
            customer: {
              name: 'Lucía Fernández',
            },
            ledger: {
              credits: '18.000',
            },
            exploreUrl: 'https://pulse.app/actividades',
            ...sharedLinks,
          },
        },
      ],
    },
    {
      id: 'onboarding-employer',
      title: 'Bienvenido a Pulse MOVE',
      description:
        'Email de activación para la persona de contacto de una empresa en MOVE.',
      scenarios: [
        {
          id: 'default',
          label: 'Empresa activada',
          description:
            'Resume la activación del programa y los próximos pasos para RRHH.',
          data: {
            company: {
              name: 'Banco Delta',
            },
            employer: {
              contactName: 'Martín Acosta',
            },
            moveDashboardUrl: 'https://dashboard.pulse.app/move',
            ...sharedLinks,
          },
        },
      ],
    },
    {
      id: 'onboarding-organizer',
      title: 'Bienvenido a Pulse — Organizador',
      description:
        'Bienvenida inicial para organizadores que ya pueden publicar actividades.',
      scenarios: [
        {
          id: 'default',
          label: 'Organizador activo',
          description:
            'Comunica que la cuenta de organizador quedó lista para usar.',
          data: {
            organizer: {
              name: 'Andes Nomad',
            },
            dashboardUrl: 'https://dashboard.pulse.app/actividades',
            ...sharedLinks,
          },
        },
      ],
    },
    {
      id: 'organizer-sale-notification',
      title: 'Nueva venta — Pulse',
      description:
        'Aviso transaccional para organizadores cuando entra una nueva reserva.',
      scenarios: [
        {
          id: 'approved',
          label: 'Pago aprobado',
          description:
            'Muestra la venta confirmada con estado aprobado y el detalle de los ítems.',
          data: {
            activity: {
              title: 'Kayak al atardecer en Tigre',
              soldCount: '28',
              remainingSlots: '7',
              totalRevenue: '1.380.000',
            },
            buyer: {
              initial: 'L',
              name: 'Lucía Fernández',
              email: 'lucia.fernandez@example.com',
            },
            order: {
              isApproved: true,
              items: [
                {
                  sellable: {
                    name: 'Entrada general',
                  },
                  quantity: '2',
                  totalPrice: '96.000',
                },
                {
                  sellable: {
                    name: 'Alquiler de remo premium',
                  },
                  quantity: '1',
                  totalPrice: '18.000',
                },
              ],
              total: '114.000',
              paymentMethod: 'Visa terminada en 4242',
            },
            orderDetailUrl: 'https://dashboard.pulse.app/orders/PULSE-847291',
            ...sharedLinks,
          },
        },
      ],
    },
    {
      id: 'purchase-confirmation',
      title: 'Compra Confirmada — Pulse',
      description:
        'Confirmación de compra para participantes después de reservar una actividad.',
      scenarios: [
        {
          id: 'default',
          label: 'Compra confirmada',
          description:
            'Resumen de orden sin QR, con datos de fecha, ubicación y participantes.',
          data: {
            activity: {
              bannerUrl: createBannerDataUri(
                'KAYAK EN TIGRE',
                '#8fdaff',
                '#143240',
              ),
              title: 'Kayak al atardecer en Tigre',
              date: 'Sáb 26 Abr · Tigre',
              formattedDate: 'Sábado 26 de abril',
              locationName: 'Tigre, Buenos Aires',
              timeRange: '16:30 a 19:30',
            },
            order: {
              externalReference: 'PULSE-847291',
              items: [
                {
                  sellable: {
                    name: 'Entrada general',
                  },
                  quantity: '2',
                  totalPrice: '96.000',
                },
                {
                  sellable: {
                    name: 'Seguro de lluvia',
                  },
                  quantity: '2',
                  totalPrice: '4.000',
                },
              ],
              subtotal: '96.000',
              service: '4.000',
              total: '100.000',
              paymentMethod: 'Visa terminada en 4242',
              totalParticipants: '2',
              pluralSuffix: 's',
            },
            dashboardOrderUrl:
              'https://dashboard.pulse.app/orders/PULSE-847291',
            ...sharedLinks,
          },
        },
      ],
    },
  ];

export function getEmailTemplatePreviewDefinition(templateId: string) {
  return emailTemplatePreviewDefinitions.find(
    (definition) => definition.id === templateId,
  );
}

export function getEmailTemplatePreviewScenario(
  templateId: string,
  scenarioId?: string,
) {
  const definition = getEmailTemplatePreviewDefinition(templateId);

  if (!definition) {
    return undefined;
  }

  if (!scenarioId) {
    return definition.scenarios[0];
  }

  return definition.scenarios.find((scenario) => scenario.id === scenarioId);
}
