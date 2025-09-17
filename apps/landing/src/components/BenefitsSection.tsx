import { Lightbulb, RotateCcw, TrendingUp } from 'lucide-react';
import { BenefitItem } from './BenefitItem';

export function BenefitsSection() {
  return (
    <div className="text-white relative py-40">
      {/* Section content without background */}
      <div className="text-center w-[100vw] flex flex-col items-center justify-center mb-10 md:mb-20 px-2">
        <h2
          className="text-5xl font-bold mb-6 uppercase"
          style={{
            fontFamily: "'Montserrat', 'Futura PT', sans-serif",
            fontSize: 'clamp(32px, 6vw, 48px)',
            lineHeight: 'clamp(36px, 7vw, 58px)',
          }}
        >
          Transforma tus experiencias en valor
        </h2>
        <p
          className="text-xl text-white/90"
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '20px',
            lineHeight: '24px',
            fontWeight: '400',
          }}
        >
          Pulse conecta experiencias y comunidad en un solo lugar.
        </p>
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center px-6 max-w-7xl mx-auto">
        <div className="flex flex-col items-center lg:flex-row justify-between md:items-start gap-8 lg:gap-16 w-full max-w-6xl">
          <BenefitItem
            icon={Lightbulb}
            title="FACILIDAD"
            features={['Gestión de pago', 'Descubrimiento']}
          />

          <BenefitItem
            icon={RotateCcw}
            title="FLEXIBILIDAD"
            features={['Tickets transferibles', 'Reembolso automático']}
          />

          <BenefitItem
            icon={TrendingUp}
            title="ESCALABILIDAD"
            features={['Comunidad', 'wellness']}
          />
        </div>
      </div>
    </div>
  );
}
