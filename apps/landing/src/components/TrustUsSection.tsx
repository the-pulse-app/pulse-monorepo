// Partner images
const partnerImages = [
  '/partners/image 89.png',
  '/partners/image 90.png',
  '/partners/image 91.png',
  '/partners/image 94.png',
  '/partners/image 95.png',
  '/partners/image 96.png',
  '/partners/image 97.png',
  '/partners/image 99.png',
  '/partners/image 100.png',
  '/partners/image 101.png',
  '/partners/image 102.png',
  '/partners/image 103.png',
  '/partners/image 104.png',
  '/partners/image 127.png',
];

export function TrustUsSection() {
  return (
    <div className="bg-black text-white py-20 mb-4 md:py-32">
      {/* Section title */}
      <div className="text-center mb-8 md:mb-12 px-4">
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

      {/* Partners Grid */}
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 md:gap-6 lg:gap-8 items-center justify-items-center">
          {partnerImages.map((image, index) => (
            <div
              key={index}
              className="group relative w-full aspect-square max-w-[120px] flex items-center justify-center p-3 md:p-4
                         bg-white/5 backdrop-blur-sm rounded-xl border border-white/10
                         hover:bg-white/10 hover:border-white/20 hover:scale-105
                         transition-all duration-300 ease-out"
            >
              <img
                src={image}
                alt={`Partner ${index + 1}`}
                className="w-full h-full object-contain opacity-70
                           group-hover:opacity-100 transition-all duration-300
                           filter brightness-110 contrast-120"
                loading="lazy"
                onError={(e) => {
                  console.log(`Failed to load image: ${image}`);
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent
                              rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
