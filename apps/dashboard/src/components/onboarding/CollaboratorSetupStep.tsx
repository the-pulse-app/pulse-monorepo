import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import type { OnboardingFormData } from './types';

interface CollaboratorSetupStepProps {
  formData: OnboardingFormData;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
  onSkip: () => void;
  onSearchChange: (value: string) => void;
}

export function CollaboratorSetupStep({
  formData,
  onSubmit,
  onBack,
  onSkip,
  onSearchChange,
}: CollaboratorSetupStepProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <h2 className="text-xl font-semibold">
        Encuentra organizaciones para colaborar
      </h2>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="searchOrg">Buscar organizaciones</Label>
          <Input
            id="searchOrg"
            value={formData.searchQuery || ''}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Busca por nombre de organización o tipo de actividad..."
          />
          <p className="text-sm text-muted-foreground">
            ¡Esta funcionalidad llegará pronto! Puedes omitir este paso por
            ahora y explorar organizaciones más tarde.
          </p>
        </div>
      </div>

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          Atrás
        </Button>
        <div className="space-x-2">
          <Button type="button" variant="outline" onClick={onSkip}>
            Omitir por ahora
          </Button>
          <Button type="submit">Continuar</Button>
        </div>
      </div>
    </form>
  );
}
