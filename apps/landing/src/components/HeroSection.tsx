export function HeroSection() {
  return (
    <div className="min-h-[60vh] text-white relative">
      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-16 max-w-7xl mx-auto">
        {/* Logo */}
        <div className="flex items-center">
          <img
            src="/logo.svg"
            alt="Pulse Logo"
            className="w-auto"
            style={{ height: '32px', width: 'auto' }}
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
        <div className="flex items-center space-x-8 px-10">
          <a
            href="#"
            className="text-white hover:text-[#CDDC2A] transition-colors"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '16px',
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
            className="text-black px-6 py-2 rounded-full font-bold hover:opacity-90 transition-all"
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
      <div className="relative z-10 flex items-center justify-between px-6 max-w-7xl mx-auto mt-18">
        {/* Left Side - Text Content */}
        <div className="flex-1 max-w-2xl">
          <h1
            className="text-6xl font-bold leading-tight mb-8 uppercase"
            style={{
              fontFamily: "'Montserrat', 'Futura PT', sans-serif",
              fontSize: '64px',
              lineHeight: '82px',
            }}
          >
            <div className="text-white">DESCUBRÍ TU</div>
            <div className="text-white">PRÓXIMA</div>
            <div className="text-[#CDDC2A]">AVENTURA</div>
          </h1>

          <button
            className="text-black px-8 py-4 rounded-full font-bold text-lg hover:opacity-90 transition-all uppercase"
            style={{
              background: '#D5FF2C',
              fontFamily: "'Montserrat', 'Futura PT', sans-serif",
              fontSize: '16px',
              boxShadow: '0px 2px 10px rgba(101, 100, 219, 0.33)',
            }}
          >
            UNITE A LA LISTA DE ESPERA
          </button>
        </div>

        {/* Right Side - Image */}
        <div className="flex-1 flex justify-end">
          <div className="w-full max-w-2xl h-96 bg-gray-300 rounded-3xl overflow-hidden relative">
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

      {/* Additional decorative elements */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black/50 to-transparent" />
    </div>
  );
}
