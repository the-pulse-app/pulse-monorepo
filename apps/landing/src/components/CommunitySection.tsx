export function CommunitySection() {
  return (
    <div className="text-white relative overflow-hidden">
      {/* Section content without background */}

      <div className="flex  max-w-7xl">
        {/* Left Side - Community Image - Exactly Half Screen */}
        <div className="w-1/2 h-2/3 relative">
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
        <div className="flex-1 px-12 py-20">
          <div className="max-w-xl">
            <h2
              className="text-5xl font-bold leading-tight mb-8"
              style={{
                fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                // fontSize: '40px',
                lineHeight: '40px',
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
                // fontSize: '36px',
                lineHeight: '44px',
                fontWeight: '700',
              }}
            >
              Se parte de nuestra comunidad,
              <br />
              se parte del cambio.
            </p>

            <button
              className="text-black px-10 py-4 rounded-full font-bold text-lg hover:opacity-90 transition-all transform hover:scale-105 uppercase"
              style={{
                background: '#D5FF2C',
                fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                fontSize: '16px',
                boxShadow: '0px 2px 10px rgba(101, 100, 219, 0.52)',
              }}
            >
              UNITE A LA LISTA DE ESPERA{' '}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
