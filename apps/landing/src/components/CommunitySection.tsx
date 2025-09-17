interface CommunitySectionProps {
  onCtaClick: (title: string) => void;
}

export function CommunitySection({ onCtaClick }: CommunitySectionProps) {
  return (
    <div className="text-white relative overflow-hidden">
      {/* Background Image - Mobile only */}
      <div className="absolute inset-0 md:hidden">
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
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      <div className="flex flex-col sm:flex-row max-w-7xl relative z-10 ">
        {/* Left Side - Community Image - Tablet/Desktop only */}
        <div className="hidden sm:block w-full sm:w-1/2 h-64 lg:h-2/3 relative order-2 sm:order-1">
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
        <div className="w-full sm:flex-1 px-4 lg:px-12 py-8 lg:py-20 text-left order-1 sm:order-2 h-screen sm:h-auto flex sm:block items-center sm:items-start justify-center sm:justify-start">
          <div className="max-w-xl mx-auto lg:mx-0">
            <h2
              className="text-5xl font-bold leading-tight mb-8"
              style={{
                fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                // fontSize: 'clamp(24px, 6vw, 40px)',
                lineHeight: 'clamp(28px, 7vw, 36px)',
              }}
            >
              <div className="flex items-center mb-2">
                <span className="text-white">THE </span>
                <img
                  src="/pulse-dot.png"
                  alt="Pulse dot"
                  className="w-8 h-8 mx-3"
                />
              </div>
              <div className="text-[#CDDC2A] mb-2">PULSE</div>
              <div className="text-white">COMMUNITY</div>
            </h2>

            <p
              className="text-3xl text-white mb-12 leading-relaxed"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 'clamp(18px, 4vw, 36px)',
                lineHeight: 'clamp(22px, 5vw, 44px)',
                fontWeight: '700',
              }}
            >
              Se parte de nuestra comunidad,
              <br />
              se parte del cambio.
            </p>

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
