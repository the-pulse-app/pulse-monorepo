import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ActivityForm } from '../components/ActivityForm';

export const Route = createFileRoute('/activities/new')({
  component: NewActivity,
});

function NewActivity() {
  const navigate = useNavigate();

  const handleFormSubmit = (data: any) => {
    console.log('Activity created:', data);
    // Here you would typically send the data to your API
    navigate({ to: '/activities' });
  };

  const handleFormCancel = () => {
    navigate({ to: '/activities' });
  };

  return (
    <div className="container mx-auto max-w-2xl p-4">
      <ActivityForm
        onSubmit={handleFormSubmit}
        onCancel={handleFormCancel}
      />
    </div>
  );
}