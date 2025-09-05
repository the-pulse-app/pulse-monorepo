import { createFileRoute } from '@tanstack/react-router';

function Clients() {
  return (
    <div className="space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
        <p className="text-sm text-gray-600 mt-1">
          Gestiona tus clientes y su información
        </p>
      </div>
      <div className="text-center py-12">
        <p className="text-gray-500">Página de clientes en construcción</p>
      </div>
    </div>
  );
}

export const Route = createFileRoute('/clients')({
  component: Clients,
});
