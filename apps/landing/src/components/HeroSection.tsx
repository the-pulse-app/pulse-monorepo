interface HeroSectionProps {
  onCtaClick: (title: string) => void;
}

export function HeroSection({ onCtaClick }: HeroSectionProps) {
  return (
    <div className="min-h-screen md:min-h-[60vh] text-white relative md:mb-40">
      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-16 max-w-7xl mx-auto ">
        {/* Logo */}
        <div className="flex items-center">
          <img
            src="/logo.svg"
            alt="Pulse Logo"
            className="h-6 sm:h-7 lg:h-8 w-auto"
          />
        </div>

        {/* search bar
        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Busca por ciudad, parque o actividad"
              className="w-full bg-transparent border-2 border-gray-600 rounded-full py-3 pl-12 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#CDDC2A] focus:border-transparent"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: '16px',
                lineHeight: '24px',
                fontWeight: '500',
              }}
            />
          </div>
        </div> */}

        {/* Navigation Links */}
        <div className="flex items-center space-x-2 lg:space-x-8 px-2 lg:px-10">
          <a
            href="#"
            className="hidden lg:block text-white hover:text-[#CDDC2A] transition-colors"
            style={{
              fontFamily: "'Inter', sans-serif",
              lineHeight: '19px',
              fontWeight: '700',
            }}
          >
            Explorar eventos
          </a>
          <a
            href="https://dashboard.thepulseapp.com.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:text-[#CDDC2A] transition-colors"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '16px',
              lineHeight: '19px',
              fontWeight: '700',
            }}
          >
            Acceso colaborador
          </a>
          <button
            onClick={() => onCtaClick('Unirse a Pulse')}
            className="hidden lg:block text-black px-4 lg:px-6 py-2 rounded-full font-bold hover:opacity-90 transition-all text-xs lg:text-sm"
            style={{
              background: '#D5FF2C',
              fontFamily: "'Montserrat', 'Futura PT', sans-serif",
              fontSize: '16px',
              boxShadow: '0px 2px 10px rgba(101, 100, 219, 0.52)',
            }}
          >
            UNITE GRATIS
          </button>
        </div>
      </nav>

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between px-6 max-w-7xl mx-auto mt-8 lg:mt-18">
        {/* Left Side - Text Content */}
        <div className="w-full lg:flex-1 lg:max-w-2xl text-center lg:text-left mb-8 lg:mb-0">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-8 uppercase font-futura">
            <div className="text-white">DESCUBRÍ TU</div>
            <div className="text-white">PRÓXIMA</div>
            <div className="text-[#CDDC2A]">AVENTURA</div>
          </h1>

          <button
            onClick={() => onCtaClick('Lista de Espera')}
            className="text-black px-6 sm:px-8 py-3 sm:py-4 rounded-full font-bold text-sm sm:text-base lg:text-lg hover:opacity-90 transition-all uppercase bg-cta font-futura shadow-lg"
          >
            UNITE A LA LISTA DE ESPERA
          </button>
        </div>

        {/* Right Side - Image */}
        <div className="w-full lg:flex-1 flex justify-center lg:justify-end z-1">
          <div className="w-full max-w-sm lg:max-w-2xl h-64 lg:h-96 bg-gray-300 rounded-3xl overflow-hidden relative">
            {/* Hero running blur image */}
            <img
              src="/hero-running-blur.png"
              alt="Running action with motion blur"
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to gradient if image fails to load
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement?.classList.add(
                  'bg-gradient-to-br',
                  'from-gray-600',
                  'via-gray-400',
                  'to-gray-300',
                );
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
