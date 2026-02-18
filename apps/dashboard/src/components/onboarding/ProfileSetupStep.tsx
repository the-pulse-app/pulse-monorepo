import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import type { OnboardingFormData, UserType } from './types';

interface ProfileSetupStepProps {
  formData: OnboardingFormData;
  isUploading: boolean;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onDisplayNameChange: (value: string) => void;
  onUserTypeChange: (value: UserType) => void;
  onAvatarChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onCancel?: () => void;
  title?: string;
  description?: string;
  submitLabel?: string;
}

export function ProfileSetupStep({
  formData,
  isUploading,
  onSubmit,
  onDisplayNameChange,
  onUserTypeChange,
  onAvatarChange,
  onCancel,
  title,
  description,
  submitLabel = 'Continuar',
}: ProfileSetupStepProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">
          {title ?? 'Configura tu perfil'}
        </h2>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>

      <div className="flex justify-center">
        <div className="relative">
          <div
            className="w-24 h-24 rounded-full cursor-pointer border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-colors flex items-center justify-center overflow-hidden"
            onClick={handleAvatarClick}
          >
            {isUploading ? (
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-1" />
                <span className="text-xs text-muted-foreground">
                  Subiendo...
                </span>
              </div>
            ) : formData.avatar ? (
              <img
                src={formData.avatar}
                alt="Avatar de perfil"
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <div className="flex flex-col items-center">
                <Upload className="w-6 h-6 text-muted-foreground mb-1" />
                <span className="text-xs text-muted-foreground text-center">
                  Toca para agregar foto
                </span>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onAvatarChange}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="displayName">Tu nombre</Label>
        <Input
          id="displayName"
          value={formData.displayName}
          onChange={(event) => onDisplayNameChange(event.target.value)}
          placeholder="Ingresa tu nombre completo"
          required
        />
      </div>

      {/* <div className="space-y-4">
        <Label>How will you use Pulse?</Label>
        <RadioGroup
          value={formData.userType}
          onValueChange={(value) => onUserTypeChange(value as UserType)}
          className="space-y-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="organizer" id="organizer" />
            <Label htmlFor="organizer" className="cursor-pointer">
              <div className="font-medium">Organizer</div>
              <p className="text-sm text-muted-foreground">
                I want to create and manage activities
              </p>
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="collaborator" id="collaborator" />
            <Label htmlFor="collaborator" className="cursor-pointer">
              <div className="font-medium">Collaborator</div>
              <p className="text-sm text-muted-foreground">
                I want to help promote and support activities
              </p>
            </Label>
          </div>
        </RadioGroup>
      </div> */}

      <div className="flex justify-between">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" className={onCancel ? '' : 'w-full'}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
