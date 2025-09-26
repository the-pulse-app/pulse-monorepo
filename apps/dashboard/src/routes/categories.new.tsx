import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { CategoryForm } from '../components/CategoryForm';

export const Route = createFileRoute('/categories/new')({
  component: NewCategory,
});

function NewCategory() {
  const navigate = useNavigate();

  const handleFormSubmit = async () => {
    navigate({ to: '/categories' });
  };

  const handleFormCancel = () => {
    navigate({ to: '/categories' });
  };

  return (
    <div className="container mx-auto max-w-2xl p-4">
      <CategoryForm onSubmit={handleFormSubmit} onCancel={handleFormCancel} />
    </div>
  );
}