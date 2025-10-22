import { useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { MissionSection } from './components/MissionSection';
import { BenefitsSection } from './components/BenefitsSection';
import { TrustUsSection } from './components/TrustUsSection';
import { CommunitySection } from './components/CommunitySection';
import { Modal } from './components/Modal';
import { useAppControllerSubscribeToWaitlist } from '@pulse/api-client/react';

function AppContent() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');

  const mutate = useAppControllerSubscribeToWaitlist();

  const openModal = (title: string) => {
    setModalTitle(title);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleWaitlistSubmit = (email: string) => {
    mutate.mutate({ data: { email } });
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Content sections with relative positioning */}
      <div className="relative z-10">
        <HeroSection onCtaClick={openModal} />
        <MissionSection onCtaClick={openModal} />
        <BenefitsSection />
        <TrustUsSection />
        <CommunitySection onCtaClick={openModal} />
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={modalTitle}
        onSubmit={handleWaitlistSubmit}
        isLoading={mutate.isPending}
        error={mutate.error ? String(mutate.error) : undefined}
      />
    </div>
  );
}

export default AppContent;