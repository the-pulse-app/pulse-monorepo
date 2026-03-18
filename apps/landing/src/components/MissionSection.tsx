import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';

const carouselData = [
  {
    title: '¿QUÉ ES',
    highlight: 'PULSE',
    suffix: '?',
    description:
      'La plataforma que te conecta con las grandes aventuras de tu vida.',
    image: '/mockup.png',
    alt: 'Pulse app home screen',
  },
  {
    title: 'DESCUBRÍ',
    highlight: 'EVENTOS',
    suffix: '',
    description:
      'Encontrá las mejores actividades outdoor cerca de vos y unite a la comunidad.',
    image: '/mockup-2.png',
    alt: 'Pulse app events screen',
  },
  {
    title: 'TU',
    highlight: 'PERFIL',
    suffix: '',
    description:
      'Personalizá tu experiencia y conectá con otros aventureros como vos.',
    image: '/mockup-3.png',
    alt: 'Pulse app profile screen',
  },
];

interface MissionSectionProps {
  onCtaClick: (title: string) => void;
}

export function MissionSection({ onCtaClick }: MissionSectionProps) {
  void onCtaClick;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentSlide((prev) => (prev + 1) % carouselData.length);
        setIsTransitioning(false);
      }, 250);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselData.length);
      setIsTransitioning(false);
    }, 300);
  };

  const prevSlide = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentSlide(
        (prev) => (prev - 1 + carouselData.length) % carouselData.length,
      );
      setIsTransitioning(false);
    }, 300);
  };

  const currentData = carouselData[currentSlide];

  return (
    <div className="text-white relative">
      {/* Bottom decorative image - outside hero section to overlap with next section */}
      <div className="absolute pointer-events-none z-2 w-full -top-[100px] lg:-top-[800px]">
        <img
          src="/text1.png"
          alt="Decorative text"
          className="w-full h-auto mx-auto opacity-50 lg:opacity-30"
        />
      </div>
      {/* Section content without background */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between px-4 lg:px-6 max-w-7xl mx-auto">
        {/* Left Side - Text Content */}
        <div className="w-full lg:flex-1 lg:max-w-2xl lg:pr-12 text-center lg:text-left mb-8 lg:mb-0">
          <div
            className={`transition-all duration-500 ${isTransitioning ? 'opacity-0 transform translate-x-8' : 'opacity-100 transform translate-x-0'}`}
          >
            <h2
              className="text-6xl font-bold mb-8 uppercase"
              style={{
                fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                fontSize: 'clamp(28px, 7vw, 64px)',
                lineHeight: 'clamp(32px, 8vw, 82px)',
              }}
            >
              <span className="text-white">{currentData.title} </span>
              <span className="text-[#CDDC2A]">{currentData.highlight}</span>
              <span className="text-white">{currentData.suffix}</span>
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
              {currentData.description}
            </p>
          </div>
        </div>

        {/* Right Side - Phone Mockup Carousel */}
        <div className="flex-1 flex justify-center items-center">
          <div className="relative w-full max-w-2xl overflow-hidden">
            <div
              className={`flex transition-all duration-700 ease-in-out`}
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {carouselData.map((slide, index) => (
                <div
                  key={index}
                  className="w-full flex-shrink-0 flex justify-center items-center"
                >
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    className="h-full w-auto object-contain max-h-[550px] md:max-h-[800px]"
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
              ))}
            </div>
          </div>
        </div>

        {/* Carousel Indicators */}
        <div className="flex space-x-2 mt-8 md:hidden">
          {carouselData.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide ? 'bg-[#CDDC2A]' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-20">
        <button
          onClick={prevSlide}
          className="text-white/70 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-12 h-12" />
        </button>
      </div>

      <div className="absolute right-6 top-1/2 transform -translate-y-1/2 z-20">
        <button
          onClick={nextSlide}
          className="text-white/70 hover:text-white transition-colors"
        >
          <ChevronRight className="w-12 h-12" />
        </button>
      </div>
    </div>
  );
}
