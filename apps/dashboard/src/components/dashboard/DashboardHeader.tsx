import { Button } from '../ui/button';
import { Plus } from 'lucide-react';

interface DashboardHeaderProps {
  onCreateExperience?: () => void;
  userName?: string;
}

export function DashboardHeader({ onCreateExperience, userName }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Hola {userName || 'Usuario'}
        </h1>
        <p className="text-muted-foreground">
          Aquí tienes el resumen de tu actividad.
        </p>
      </div>
      {/* 
      <Button
        onClick={onCreateExperience}
        className="bg-lime-500 hover:bg-lime-600 text-white shadow-sm shrink-0"
        size="default"
      >
        <Plus className="h-4 w-4" />
        Crear Experiencia
      </Button> */}
    </div>
  );
}
