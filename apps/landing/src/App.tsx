import { HeroSection } from './components/HeroSection';
import { MissionSection } from './components/MissionSection';
import { BenefitsSection } from './components/BenefitsSection';
import { CommunitySection } from './components/CommunitySection';
import './index.css';

function App() {
  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Content sections with relative positioning */}
      <div className="relative z-10">
        <HeroSection />
        <MissionSection />
        <BenefitsSection />
        <CommunitySection />
      </div>
    </div>
  );
}

export default App;
