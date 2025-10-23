interface CommunitySectionProps {
  onCtaClick: (title: string) => void;
}

export function CommunitySection({ onCtaClick }: CommunitySectionProps) {
  return (
    <div className="text-white relative overflow-hidden">
      {/* Background Image - Mobile only */}
      <div className="absolute inset-0 sm:hidden">
        <img
          src="/community.png"
          alt="Running community with motion blur"
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.parentElement?.classList.add(
              'bg-gradient-to-br',
              'from-gray-600',
              'via-gray-500',
              'to-gray-400',
            );
          }}
        />
        <div className="absolute inset-0 bg-black/50"></div>
      </div>

      <div className="flex flex-col sm:flex-row relative z-10">
        {/* Left Side - Community Image - Tablet/Desktop only */}
        <div className="hidden sm:block w-full sm:w-1/2 relative order-2 sm:order-1">
          <img
            src="/community.png"
            alt="Running community with motion blur"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement?.classList.add(
                'bg-gradient-to-br',
                'from-gray-600',
                'via-gray-500',
                'to-gray-400',
              );
            }}
          />
          {/* Subtle overlay for depth */}
          <div className="absolute inset-0 bg-black/10"></div>
        </div>

        {/* Right Side - Text Content */}
        <div className="w-full sm:w-1/2 px-8 lg:px-16 py-12 lg:py-20 text-left order-1 sm:order-2 min-h-screen sm:min-h-[600px] flex items-center sm:bg-black">
          <div className="max-w-2xl mx-auto lg:mx-0">
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-white text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                  THE
                </span>
                <img
                  src="/logo2.png"
                  alt="Pulse logo"
                  className="h-12 md:h-16 lg:h-16 w-auto"
                />
              </div>
              <div className="text-white text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                COMMUNITY
              </div>
            </div>

            <p className="text-base md:text-xl text-white mb-12 leading-tight">
              Se parte de nuestra comunidad, se parte del cambio.
            </p>

            {/* Statistics */}
            <div className="flex gap-12 md:gap-20 mb-12">
              <div>
                <p className="text-gray-400 text-lg mb-2">Empresas</p>
                <p className="text-[#CDDC2A] text-6xl md:text-7xl font-bold">
                  +30
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-lg mb-2">Embajadores</p>
                <p className="text-[#CDDC2A] text-6xl md:text-7xl font-bold">
                  +10
                </p>
              </div>
            </div>

            <button
              onClick={() => onCtaClick('Lista de Espera')}
              className="text-black px-6 py-3 md:px-10 md:py-4 rounded-full font-bold text-base md:text-lg hover:opacity-90 transition-all transform hover:scale-105 uppercase"
              style={{
                background: '#D5FF2C',
                fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                boxShadow: '0px 2px 10px rgba(101, 100, 219, 0.32)',
              }}
            >
              UNITE A LA LISTA DE ESPERA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
