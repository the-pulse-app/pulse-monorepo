import { BenefitItem } from './BenefitItem';

export function BenefitsSection() {
  return (
    <div className="text-white relative pt-20 md:pb-4 md:pt-20 bg-black">
      {/* Section header */}
      <div className="text-center w-full flex flex-col items-center justify-center mb-12 md:mb-12 px-4">
        <h2
          className="font-bold mb-6 uppercase"
          style={{
            fontFamily: "'Montserrat', 'Futura PT', sans-serif",
            fontSize: 'clamp(28px, 5vw, 48px)',
            lineHeight: 'clamp(32px, 6vw, 58px)',
            letterSpacing: '0.02em',
          }}
        >
          ¿POR QUÉ ELEGIR <span style={{ color: '#BFFF00' }}>PULSE</span>?
        </h2>
      </div>

      {/* Benefits flex */}
      <div className="relative z-10 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:flex-wrap lg:flex-row lg:flex-wrap justify-center gap-8 [&>*]:lg:basis-[calc(25.25%-1rem)]">
          {/* First row */}
          <BenefitItem
            iconSrc="/icons/pinpoint.png"
            title="DESCUBRÍ"
            description="Explorá cientos de actividades outdoor curadas por expertos locales en toda LATAM."
          />

          <BenefitItem
            iconSrc="/icons/lightning.png"
            title="RESERVA"
            description="Sistema de reservas ultra-rápido. Desde la búsqueda hasta la confirmación en menos de 2 minutos"
          />

          <BenefitItem
            iconSrc="/icons/security.png"
            title="100% SEGURO"
            description="Pagos protegidos, reembolsos claros y organizadores verificados para tu tranquilidad."
          />

          {/* Second row */}
          <BenefitItem
            iconSrc="/icons/community.png"
            title="COMUNIDAD"
            description="Conectá con otros aventureros, compartí experiencias y formá grupos para nuevas aventuras."
          />

          <BenefitItem
            iconSrc="/icons/ticket.png"
            title="TICKET DIGITAL"
            description="Tickets transferibles, recordatorios automáticos y toda la info que necesitás en tu celular."
          />
          {/*
          <BenefitItem
            iconSrc="/icons/card.png"
            title="PRECIOS JUSTOS"
            description="Ofrecemos experiencias a distintos precios, sin comisiones abusivas y con valor real para partners y usuarios."
          /> */}
        </div>
      </div>
    </div>
  );
}
