interface BenefitItemProps {
  icon: any;
  title: string;
  features: string[];
}

export function BenefitItem({ icon: Icon, title, features }: BenefitItemProps) {
  return (
    <div className="text-center flex-1 m-0">
      <div className="w-24 h-24 mx-auto mb-4 md:mb-6 flex items-center justify-center">
        <Icon className="w-16 h-16 text-white stroke-[1.5]" />
      </div>
      <h3
        className="text-4xl font-bold mb-2 md:mb-6 tracking-wide uppercase"
        style={{
          fontFamily: "'Montserrat', 'Futura PT', sans-serif",
          lineHeight: '46px',
        }}
      >
        {title}
      </h3>
      <div className="md:space-y-2">
        {features.map((feature, index) => (
          <p
            key={index}
            className="text-lg text-white"
            style={{
              fontFamily: "'Inter', sans-serif",
              lineHeight: '24px',
            }}
          >
            {feature}
          </p>
        ))}
      </div>
    </div>
  );
}
