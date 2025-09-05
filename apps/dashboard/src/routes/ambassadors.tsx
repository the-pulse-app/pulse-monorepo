import { createFileRoute } from '@tanstack/react-router';

function Ambassadors() {
  return (
    <div className="space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Embajadores</h1>
        <p className="text-sm text-gray-600 mt-1">
          Gestiona tus embajadores y representantes
        </p>
      </div>
      <div className="text-center py-12">
        <p className="text-gray-500">Página de embajadores en construcción</p>
      </div>
    </div>
  );
}

export const Route = createFileRoute('/ambassadors')({
  component: Ambassadors,
});
