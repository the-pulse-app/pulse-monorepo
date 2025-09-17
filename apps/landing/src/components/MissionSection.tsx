import { ChevronLeft, ChevronRight } from 'lucide-react';

export function MissionSection() {
  return (
    <div className="min-h-screen text-white relative border-b-2 border-blue-500">
      {/* Section content without background */}

      <div className="relative z-10 flex items-center justify-between px-6 py-20 max-w-7xl mx-auto">
        {/* Left Side - Text Content */}
        <div className="flex-1 max-w-2xl pr-12">
          <h2
            className="text-6xl font-bold mb-8 uppercase"
            style={{
              fontFamily: "'Montserrat', 'Futura PT', sans-serif",
              fontSize: '64px',
              lineHeight: '82px',
            }}
          >
            <span className="text-white">QUE ES </span>
            <span className="text-[#CDDC2A]">PULSE</span>
            <span className="text-white"> ?</span>
          </h2>

          <p
            className="text-2xl text-white mb-12 leading-relaxed"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '24px',
              lineHeight: '29px',
              fontWeight: '700',
            }}
          >
            La plataforma que te conecta con
            <br />
            las grandes aventuras de tu vida.
          </p>

          <button
            className="text-black px-8 py-4 rounded-full font-bold text-lg hover:opacity-90 transition-all duration-300 uppercase"
            style={{
              background: '#D5FF2C',
              fontFamily: "'Montserrat', 'Futura PT', sans-serif",
              fontSize: '16px',
              boxShadow: '0px 2px 10px rgba(101, 100, 219, 0.52)',
              borderRadius: '48px',
            }}
          >
            CONECTA POR MAIL
          </button>
        </div>

        {/* Navigation Arrows */}
        <div className="absolute left-6 top-1/2 transform -translate-y-1/2">
          <button className="text-white/70 hover:text-white transition-colors">
            <ChevronLeft className="w-12 h-12" />
          </button>
        </div>

        <div className="absolute right-6 top-1/2 transform -translate-y-1/2">
          <button className="text-white/70 hover:text-white transition-colors">
            <ChevronRight className="w-12 h-12" />
          </button>
        </div>

        {/* Right Side - Phone Mockup */}
        <div className="flex-1 flex justify-center items-center">
          <img
            src="/mockup.png"
            alt="Pulse app mockup"
            className="h-[800px] w-auto object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const fallback = document.createElement('div');
              fallback.className =
                'w-80 h-[640px] bg-gray-600 rounded-3xl flex items-center justify-center';
              fallback.innerHTML =
                '<span class="text-white text-lg">App Mockup</span>';
              e.currentTarget.parentElement?.appendChild(fallback);
            }}
          />
        </div>
      </div>
    </div>
  );
}
