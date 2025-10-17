interface BenefitItemProps {
  iconSrc: string;
  title: string;
  description: string;
}

export function BenefitItem({ iconSrc, title, description }: BenefitItemProps) {
  return (
    <div className="text-center flex flex-col items-center">
      {/* Icon container */}
      <div className="w-20 h-20 md:w-24 md:h-24 mb-4 md:mb-6 flex items-center justify-center relative">
        <img
          src={iconSrc}
          alt={title}
          className="w-16 h-16 md:w-20 md:h-20 object-contain filter brightness-0 invert"
        />
      </div>

      {/* Title */}
      <h3
        className="font-bold mb-3 md:mb-4 tracking-wider uppercase"
        style={{
          fontFamily: "'Montserrat', 'Futura PT', sans-serif",
          fontSize: 'clamp(20px, 3vw, 28px)',
          lineHeight: '1.2',
          letterSpacing: '0.05em',
        }}
      >
        {title}
      </h3>

      {/* Description */}
      <p
        className="text-white/90 px-2 md:px-4"
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 'clamp(14px, 1.5vw, 16px)',
          lineHeight: '1.5',
          fontWeight: '400',
        }}
      >
        {description}
      </p>
    </div>
  );
}
