import CircularGallery from './CircularGallery';

// Partner images - formatted for CircularGallery component
const partnerImages = [
  { image: '/partners/image 89.png', text: '' },
  { image: '/partners/image 90.png', text: '' },
  { image: '/partners/image 91.png', text: '' },
  { image: '/partners/image 94.png', text: '' },
  { image: '/partners/image 95.png', text: '' },
  { image: '/partners/image 96.png', text: '' },
  { image: '/partners/image 97.png', text: '' },
  { image: '/partners/image 99.png', text: '' },
  { image: '/partners/image 100.png', text: '' },
  { image: '/partners/image 101.png', text: '' },
  { image: '/partners/image 102.png', text: '' },
  { image: '/partners/image 103.png', text: '' },
  { image: '/partners/image 104.png', text: '' },
  { image: '/partners/image 127.png', text: '' },
];

export function TrustUsSection() {
  return (
    <div className="bg-black text-white py-20 mb-4 md:py-32 overflow-hidden">
      <div className="relative flex items-center justify-center mb-4 md:mb-8">
        <CircularGallery
          items={partnerImages}
          bend={5}
          textColor="#ffffff"
          borderRadius={0.0}
          scrollEase={0.02}
        />
      </div>
      {/* Section title */}
      <div className="text-center mb-2 md:mb-4 px-4">
        <h2
          className="font-bold uppercase"
          style={{
            fontFamily: "'Montserrat', 'Futura PT', sans-serif",
            fontSize: 'clamp(28px, 5vw, 48px)',
            lineHeight: 'clamp(32px, 6vw, 58px)',
            letterSpacing: '0.02em',
          }}
        >
          +30 EMPRESAS CONFIAN EN NOSOTROS
        </h2>
      </div>
    </div>
  );
}
