export function CommunitySection() {
  return (
    <div className="min-h-screen text-white relative overflow-hidden border-b-2 border-yellow-500">
      {/* Section content without background */}

      <div className="flex items-center justify-between max-w-7xl mx-auto min-h-screen">
        {/* Left Side - Dynamic Image */}
        <div className="flex-1 relative">
          <div className="w-full h-screen relative overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80"
              alt="Running community action shot"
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
            {/* Motion blur overlay effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12"></div>
            {/* Dark overlay for better text contrast */}
            <div className="absolute inset-0 bg-black/20"></div>

            {/* Fallback content when image doesn't load */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-600 via-gray-500 to-gray-400 opacity-0 transition-opacity duration-300">
              {/* Base runners silhouettes */}
              <div className="absolute inset-0">
                {/* Multiple runner figures with motion blur effect */}
                <div className="absolute top-1/3 left-1/4 w-16 h-20 bg-gray-800 rounded-full opacity-70 blur-sm transform -skew-x-12"></div>
                <div className="absolute top-1/2 left-1/3 w-14 h-18 bg-gray-700 rounded-full opacity-80 blur-sm transform -skew-x-12"></div>
                <div className="absolute top-2/5 right-1/3 w-18 h-22 bg-gray-900 rounded-full opacity-60 blur-sm transform -skew-x-12"></div>
                <div className="absolute bottom-1/3 left-1/2 w-15 h-19 bg-gray-800 rounded-full opacity-75 blur-sm transform -skew-x-12"></div>

                {/* Lime green accents for running shoes/gear */}
                <div className="absolute top-1/3 left-1/4 w-4 h-3 bg-[#CDDC2A] rounded opacity-90 blur-sm transform translate-y-16 -skew-x-12"></div>
                <div className="absolute top-1/2 left-1/3 w-3 h-2 bg-[#CDDC2A] rounded opacity-85 blur-sm transform translate-y-14 -skew-x-12"></div>
                <div className="absolute top-2/5 right-1/3 w-4 h-3 bg-[#CDDC2A] rounded opacity-80 blur-sm transform translate-y-18 -skew-x-12"></div>
                <div className="absolute bottom-1/3 left-1/2 w-3 h-2 bg-[#CDDC2A] rounded opacity-90 blur-sm transform translate-y-15 -skew-x-12"></div>
              </div>

              {/* Motion streaks */}
              <div className="absolute inset-0">
                <div className="absolute top-1/3 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-45"></div>
                <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/15 to-transparent transform -skew-x-45"></div>
                <div className="absolute bottom-1/3 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/25 to-transparent transform -skew-x-45"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Text Content */}
        <div className="flex-1 px-12 py-20">
          <div className="max-w-xl">
            <h2
              className="text-6xl font-bold leading-tight mb-8"
              style={{
                fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                fontSize: '40px',
                lineHeight: '51px',
              }}
            >
              <div className="flex items-center mb-2">
                <span className="text-white">THE </span>
                <div className="w-4 h-4 bg-[#CDDC2A] rounded-full mx-3 animate-pulse"></div>
              </div>
              <div className="text-[#CDDC2A] mb-2">PULSE</div>
              <div className="text-white">COMMUNITY</div>
            </h2>

            <p
              className="text-2xl text-white mb-12 leading-relaxed"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: '36px',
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
              ANOTA TU CORREO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
