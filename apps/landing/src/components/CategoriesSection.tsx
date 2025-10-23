import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from './ui/carousel';

// Hardcoded categories with local images
const categories = [
  { id: 1, name: 'Kite', image: '/activities/kyte.jpg' },
  { id: 2, name: 'Ciclismo', image: '/activities/ciclismo.jpg' },
  { id: 3, name: 'Social Running', image: '/activities/social running.jpg' },
  { id: 4, name: 'Trekking', image: '/activities/trecking.png' },
  { id: 5, name: 'Yoga', image: '/activities/yoga.png' },
  { id: 6, name: 'Cabalgatas', image: '/activities/cabalgatas.png' },
  { id: 7, name: 'Surf', image: '/activities/surf.png' },
  { id: 8, name: 'Paracaidismo', image: '/activities/paracaidismo.jpg' },
  { id: 9, name: 'Running', image: '/activities/running.jpg' },
  { id: 10, name: 'Ski', image: '/activities/ski.png' },
];

export function CategoriesSection() {
  return (
    <section
      id="explorar"
      className="py-12 md:py-20 px-4 md:px-6 bg-black relative z-10"
    >
      <div className="container mx-auto max-w-6xl">
        <div className="text-left">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-center mb-3 md:mb-6 tracking-tight leading-[0.95] text-white">
            EXPLORÁ LO QUE ESTÁ
          </h2>
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-center mb-8 md:mb-16 tracking-tight leading-[0.95] text-white">
            PASANDO CERCA TUYO
          </h2>
        </div>

        <Carousel
          opts={{
            align: 'start',
            loop: true,
          }}
          className="w-full max-w-5xl mx-auto mb-8"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {categories.map((category) => (
              <CarouselItem
                key={category.id}
                className="pl-2 md:pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
              >
                <div className="relative overflow-hidden rounded-xl aspect-square group cursor-pointer">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300"></div>

                  {/* Category name label */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-4 flex items-center justify-center">
                    <p className="text-white text-lg lg:text-base font-bold tracking-wide ">
                      {category.name?.toUpperCase()}
                    </p>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    </section>
  );
}
