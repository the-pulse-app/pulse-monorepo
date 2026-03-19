type RippleGridProps = {
  enableRainbow?: boolean;
  gridColor?: string;
  rippleIntensity?: number;
  gridSize?: number;
  gridThickness?: number;
  fadeDistance?: number;
  vignetteStrength?: number;
  glowIntensity?: number;
  opacity?: number;
  gridRotation?: number;
  mouseInteraction?: boolean;
  mouseInteractionRadius?: number;
  className?: string;
};

export default function RippleGrid({
  gridColor = '#4d4d4d',
  gridSize = 11,
  gridThickness = 41,
  fadeDistance = 1.7,
  vignetteStrength = 5,
  glowIntensity = 0.05,
  opacity = 1,
  gridRotation = 35,
  className = '',
}: RippleGridProps) {
  const spacing = `${gridSize * 16}px`;
  const thickness = `${Math.max(1, Math.round(gridThickness / 10))}px`;
  const glowAlpha = Math.max(0.015, Math.min(0.14, glowIntensity));
  const fadeStop = `${Math.max(45, Math.min(88, fadeDistance * 38))}%`;
  const vignetteAlpha = Math.max(0.35, Math.min(0.88, vignetteStrength / 7));

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <div
        className="absolute inset-[-22%]"
        style={{
          opacity,
          transform: `rotate(${gridRotation}deg) scale(1.18)`,
          backgroundImage: `
            linear-gradient(to right, rgba(77,77,77,0.26) ${thickness}, transparent ${thickness}),
            linear-gradient(to bottom, rgba(77,77,77,0.26) ${thickness}, transparent ${thickness}),
            radial-gradient(circle at center, rgba(255,255,255,${glowAlpha}) 0%, transparent 58%)
          `,
          backgroundSize: `${spacing} ${spacing}, ${spacing} ${spacing}, 100% 100%`,
          backgroundPosition: 'center center',
          boxShadow: 'inset 0 0 120px rgba(0,0,0,0.22)',
          filter: `drop-shadow(0 0 1px ${gridColor})`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.24) ${fadeStop}, rgba(0,0,0,${vignetteAlpha}) 100%)`,
        }}
      />
    </div>
  );
}
