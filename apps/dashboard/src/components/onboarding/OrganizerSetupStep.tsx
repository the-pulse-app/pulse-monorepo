import type { Dispatch, SetStateAction } from 'react';
import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import type { OnboardingFormData } from './types';

interface OrganizerSetupStepProps {
  formData: OnboardingFormData;
  categories?: Array<{ id: string; name: string }>;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onBack?: () => void;
  onClear?: () => void;
  onFormDataChange: Dispatch<SetStateAction<OnboardingFormData>>;
  onAvatarChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isUploading?: boolean;
  title?: string;
  description?: string;
  submitLabel?: string;
}

export function OrganizerSetupStep({
  formData,
  categories,
  onSubmit,
  onBack,
  onClear,
  onFormDataChange,
  onAvatarChange,
  isUploading = false,
  title,
  description,
  submitLabel = 'Continuar',
}: OrganizerSetupStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">
            {title ?? 'Contanos sobre tu organización'}
          </h2>
          <p className="text-sm text-muted-foreground">
            {description ??
              'Compartí detalles de tu organización para ayudar a las personas a descubrir y conectar con tus actividades.'}
          </p>
        </div>
        {onClear && (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={onClear}
          >
            Limpiar formulario
          </Button>
        )}
      </div>

      <Separator />

      <div className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Información Básica</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orgName">Nombre de la organización *</Label>
              <Input
                id="orgName"
                value={formData.organizationName || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationName: event.target.value,
                  }))
                }
                placeholder="Ej.: Club Aventuras de Montaña"
                required
              />
            </div>

            {onAvatarChange && (
              <div className="space-y-2">
                <Label>Logo de la organización</Label>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage
                      src={formData.organizationAvatar}
                      alt="Logo de la organización"
                    />
                    <AvatarFallback className="text-lg">
                      {formData.organizationName?.charAt(0)?.toUpperCase() ||
                        'O'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      {isUploading ? 'Subiendo...' : 'Subir logo'}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      JPG, PNG hasta 5MB
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={onAvatarChange}
                    className="hidden"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="orgDescription">Descripción</Label>
              <Textarea
                id="orgDescription"
                value={formData.organizationDescription || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationDescription: event.target.value,
                  }))
                }
                placeholder="Contanos sobre tu organización..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="favoriteCategory">
                Categoría de actividad favorita
              </Label>
              <Select
                value={formData.favoriteCategoryId || ''}
                onValueChange={(value) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    favoriteCategoryId: value,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Información de Contacto</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="orgPhone">Teléfono</Label>
              <Input
                id="orgPhone"
                value={formData.organizationPhone || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationPhone: event.target.value,
                  }))
                }
                placeholder="+1234567890"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="orgEmail">Correo de contacto</Label>
              <Input
                id="orgEmail"
                type="email"
                value={formData.organizationEmail || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationEmail: event.target.value,
                  }))
                }
                placeholder="contacto@ejemplo.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="orgWebsite">Sitio web</Label>
            <Input
              id="orgWebsite"
              value={formData.organizationWebsite || ''}
              onChange={(event) =>
                onFormDataChange((prev) => ({
                  ...prev,
                  organizationWebsite: event.target.value,
                }))
              }
              placeholder="https://example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="orgAddress">Dirección</Label>
            <Input
              id="orgAddress"
              value={formData.organizationAddress || ''}
              onChange={(event) =>
                onFormDataChange((prev) => ({
                  ...prev,
                  organizationAddress: event.target.value,
                }))
              }
              placeholder="Calle Principal 123, Ciudad, País"
            />
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Redes Sociales</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                value={formData.organizationSocialLinks?.instagram || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationSocialLinks: {
                      ...prev.organizationSocialLinks,
                      instagram: event.target.value,
                    },
                  }))
                }
                placeholder="https://instagram.com/yourorg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="facebook">Facebook</Label>
              <Input
                id="facebook"
                value={formData.organizationSocialLinks?.facebook || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationSocialLinks: {
                      ...prev.organizationSocialLinks,
                      facebook: event.target.value,
                    },
                  }))
                }
                placeholder="https://facebook.com/yourorg"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        {onBack ? (
          <Button type="button" variant="outline" onClick={onBack}>
            Atrás
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
