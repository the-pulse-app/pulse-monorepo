import { useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { MissionSection } from './components/MissionSection';
import { CategoriesSection } from './components/CategoriesSection';
import { BenefitsSection } from './components/BenefitsSection';
import { TrustUsSection } from './components/TrustUsSection';
import { CommunitySection } from './components/CommunitySection';
import { Footer } from './components/Footer';
import { Modal } from './components/Modal';
import { getPulseAPI } from '@pulse/api-client';

function AppContent() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');

  const openModal = (title: string) => {
    setModalTitle(title);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleWaitlistSubmit = async (email: string) => {
    await getPulseAPI().appControllerSubscribeToWaitlist({ email });
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Content sections with relative positioning */}
      <div className="relative z-10">
        <HeroSection onCtaClick={openModal} />
        <MissionSection onCtaClick={openModal} />
        <BenefitsSection />
        <CategoriesSection />
        {/* <TrustUsSection /> */}
        <CommunitySection onCtaClick={openModal} />
        <Footer />
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={modalTitle}
        onSubmit={handleWaitlistSubmit}
        // isLoading={mutate.isPending}
        // error={mutate.error ? String(mutate.error) : undefined}
      />
    </div>
  );
}

export default AppContent;
