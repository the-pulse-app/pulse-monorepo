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
        Find organizations to collaborate with
      </h2>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="searchOrg">Search for organizations</Label>
          <Input
            id="searchOrg"
            value={formData.searchQuery || ''}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by organization name or activity type..."
          />
          <p className="text-sm text-muted-foreground">
            This feature is coming soon! You can skip for now and explore
            organizations later.
          </p>
        </div>
      </div>

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <div className="space-x-2">
          <Button type="button" variant="outline" onClick={onSkip}>
            Skip for now
          </Button>
          <Button type="submit">Continue</Button>
        </div>
      </div>
    </form>
  );
}
