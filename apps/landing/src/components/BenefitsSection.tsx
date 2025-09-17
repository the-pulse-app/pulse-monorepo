import { Lightbulb, RotateCcw, TrendingUp } from 'lucide-react';

export function BenefitsSection() {
  return (
    <div className="min-h-screen text-white relative border-b-2 border-green-500">
      {/* Section content without background */}

      <div className="relative z-10 flex items-center justify-center px-6 py-20 max-w-7xl mx-auto min-h-screen">
        {/* Benefits Grid - Horizontal Layout */}
        <div className="flex flex-row justify-between items-start gap-16 w-full max-w-6xl">
          {/* FACILIDAD */}
          <div className="text-center flex-1">
            <div className="mb-8">
              <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <Lightbulb className="w-16 h-16 text-white stroke-[1.5]" />
              </div>
              <h3
                className="text-3xl font-bold mb-6 tracking-wide uppercase"
                style={{
                  fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                  fontSize: '36px',
                  lineHeight: '46px',
                }}
              >
                FACILIDAD
              </h3>
              <div className="space-y-2">
                <p
                  className="text-lg text-white"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '20px',
                    lineHeight: '24px',
                  }}
                >
                  Gestión de pago
                </p>
                <p
                  className="text-lg text-white"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '20px',
                    lineHeight: '24px',
                  }}
                >
                  Descubrimiento
                </p>
              </div>
            </div>
          </div>

          {/* FLEXIBILIDAD */}
          <div className="text-center flex-1">
            <div className="mb-8">
              <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <RotateCcw className="w-16 h-16 text-white stroke-[1.5]" />
              </div>
              <h3
                className="text-3xl font-bold mb-6 tracking-wide uppercase"
                style={{
                  fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                  fontSize: '36px',
                  lineHeight: '46px',
                }}
              >
                FLEXIBILIDAD
              </h3>
              <div className="space-y-2">
                <p
                  className="text-lg text-white"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '20px',
                    lineHeight: '24px',
                  }}
                >
                  Tickets transferibles
                </p>
                <p
                  className="text-lg text-white"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '20px',
                    lineHeight: '24px',
                  }}
                >
                  Reembolso automático
                </p>
              </div>
            </div>
          </div>

          {/* ESCALABILIDAD */}
          <div className="text-center flex-1">
            <div className="mb-8">
              <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <TrendingUp className="w-16 h-16 text-white stroke-[1.5]" />
              </div>
              <h3
                className="text-3xl font-bold mb-6 tracking-wide uppercase"
                style={{
                  fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                  fontSize: '36px',
                  lineHeight: '46px',
                }}
              >
                ESCALABILIDAD
              </h3>
              <div className="space-y-2">
                <p
                  className="text-lg text-white"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '20px',
                    lineHeight: '24px',
                  }}
                >
                  Comunidad
                </p>
                <p
                  className="text-lg text-white"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '20px',
                    lineHeight: '24px',
                  }}
                >
                  wellness
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
