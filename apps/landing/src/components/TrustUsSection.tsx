const partnerImageModules = import.meta.glob(
  '../assets/partners/*.{png,jpg,jpeg,svg,webp,avif}',
  {
    eager: true,
    import: 'default',
  },
) as Record<string, string>;

const partnerImages = Object.entries(partnerImageModules)
  .sort(([leftPath], [rightPath]) => leftPath.localeCompare(rightPath))
  .map(([path, src]) => ({
    src,
    alt: path
      .split('/')
      .pop()
      ?.replace(/(\.[a-z0-9]+)+$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/[()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  }))
  .filter((image): image is { src: string; alt: string } => Boolean(image.alt));

export function TrustUsSection() {
  if (partnerImages.length === 0) {
    return null;
  }

  return (
    <div className="bg-black text-white py-20 mb-4 md:py-28">
      {/* Section title */}
      <div className="text-center mb-12 md:mb-16 px-4">
        <h2
          className="font-bold uppercase"
          style={{
            fontFamily: "'Montserrat', 'Futura PT', sans-serif",
            fontSize: 'clamp(28px, 5vw, 48px)',
            lineHeight: 'clamp(32px, 6vw, 58px)',
            letterSpacing: '0.02em',
          }}
        >
          EMPRESAS QUE CONFÍAN EN NOSOTROS
        </h2>
      </div>

      {/* Partners Grid */}
      <div className="container mx-auto px-4 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-10 md:gap-x-12 lg:gap-x-16">
          {partnerImages.map((image, index) => (
            <div
              key={image.src}
              className="group flex h-10 items-center justify-center md:h-12 lg:h-14"
            >
              <img
                src={image.src}
                alt={image.alt}
                className="h-full w-auto max-w-[110px] object-contain opacity-60 transition-all duration-300 ease-out
                           [filter:grayscale(1)_brightness(0)_invert(1)]
                           group-hover:scale-[1.04] group-hover:opacity-100
                           md:max-w-[130px] lg:max-w-[150px]"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
