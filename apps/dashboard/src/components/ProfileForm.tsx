import { useEffect, useState } from 'react';
import {
  CreateProfileDtoType,
  UpdateProfileDtoStatus,
  type CreateProfileDto,
  type ProfileSerializer,
  type UpdateProfileDto,
} from '@pulse/api-client/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type ProfileFormMode = 'create' | 'edit';

type ProfileFormValues = {
  userId: string;
  type: CreateProfileDto['type'];
  name: string;
  firstName: string;
  lastName: string;
  avatar: string;
  documentNumber: string;
  phone: string;
  status: NonNullable<UpdateProfileDto['status']>;
};

type ProfileFormProps = {
  mode: ProfileFormMode;
  initialProfile?: (ProfileSerializer & { status?: string | null }) | null;
  isSubmitting?: boolean;
  isDeleting?: boolean;
  onCancel?: () => void;
  onDelete?: () => void;
  onSubmit: (data: CreateProfileDto | UpdateProfileDto) => Promise<void> | void;
};

const PROFILE_TYPES = Object.values(CreateProfileDtoType);
const PROFILE_STATUSES = Object.values(UpdateProfileDtoStatus);

function buildInitialValues(
  profile?: (ProfileSerializer & { status?: string | null }) | null,
): ProfileFormValues {
  return {
    userId: profile?.userId ?? '',
    type: profile?.type ?? CreateProfileDtoType.customer,
    name: profile?.name ?? '',
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    avatar: profile?.avatar ?? '',
    documentNumber: profile?.documentNumber ?? '',
    phone: profile?.phone ?? '',
    status:
      (profile?.status as NonNullable<UpdateProfileDto['status']>) ??
      UpdateProfileDtoStatus.active,
  };
}

function normalizeOptionalString(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function ProfileForm({
  mode,
  initialProfile,
  isSubmitting = false,
  isDeleting = false,
  onCancel,
  onDelete,
  onSubmit,
}: ProfileFormProps) {
  const [values, setValues] = useState<ProfileFormValues>(
    buildInitialValues(initialProfile),
  );

  useEffect(() => {
    setValues(buildInitialValues(initialProfile));
  }, [initialProfile]);

  return (
    <Card className="border-white/10 bg-black/20">
      <CardHeader>
        <CardTitle className="text-white">
          {mode === 'create' ? 'Nuevo perfil' : 'Detalle del perfil'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-6"
          onSubmit={async (event) => {
            event.preventDefault();

            if (mode === 'create') {
              await onSubmit({
                userId: values.userId.trim(),
                type: values.type,
                name: values.name.trim(),
                firstName: normalizeOptionalString(values.firstName),
                lastName: normalizeOptionalString(values.lastName),
                avatar: normalizeOptionalString(values.avatar),
                documentNumber: normalizeOptionalString(values.documentNumber),
                phone: normalizeOptionalString(values.phone),
              });
              return;
            }

            await onSubmit({
              type: values.type,
              status: values.status,
              name: values.name.trim(),
              firstName: normalizeOptionalString(values.firstName),
              lastName: normalizeOptionalString(values.lastName),
              avatar: normalizeOptionalString(values.avatar),
              documentNumber: normalizeOptionalString(values.documentNumber),
              phone: normalizeOptionalString(values.phone),
            });
          }}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="profile-user-id" className="text-sm font-medium">
                Auth User ID
              </label>
              <Input
                id="profile-user-id"
                value={values.userId}
                disabled={mode === 'edit' || isSubmitting}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    userId: event.target.value,
                  }))
                }
                placeholder="UUID del usuario auth"
                required={mode === 'create'}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-type" className="text-sm font-medium">
                Tipo
              </label>
              <select
                id="profile-type"
                value={values.type}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    type: event.target.value as CreateProfileDto['type'],
                  }))
                }
                disabled={isSubmitting}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              >
                {PROFILE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label htmlFor="profile-name" className="text-sm font-medium">
                Nombre público
              </label>
              <Input
                id="profile-name"
                value={values.name}
                disabled={isSubmitting}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                placeholder="Nombre visible en Pulse"
                required
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="profile-first-name"
                className="text-sm font-medium"
              >
                Nombre
              </label>
              <Input
                id="profile-first-name"
                value={values.firstName}
                disabled={isSubmitting}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    firstName: event.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="profile-last-name"
                className="text-sm font-medium"
              >
                Apellido
              </label>
              <Input
                id="profile-last-name"
                value={values.lastName}
                disabled={isSubmitting}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    lastName: event.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="profile-document-number"
                className="text-sm font-medium"
              >
                Documento
              </label>
              <Input
                id="profile-document-number"
                value={values.documentNumber}
                disabled={isSubmitting}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    documentNumber: event.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-phone" className="text-sm font-medium">
                Celular de contacto
              </label>
              <Input
                id="profile-phone"
                value={values.phone}
                disabled={isSubmitting}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    phone: event.target.value,
                  }))
                }
                required={
                  values.type === CreateProfileDtoType.customer ||
                  values.type === CreateProfileDtoType.ambassador
                }
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-avatar" className="text-sm font-medium">
                Avatar URL
              </label>
              <Input
                id="profile-avatar"
                value={values.avatar}
                disabled={isSubmitting}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    avatar: event.target.value,
                  }))
                }
                placeholder="https://..."
              />
            </div>

            {mode === 'edit' ? (
              <div className="space-y-2">
                <label htmlFor="profile-status" className="text-sm font-medium">
                  Estado
                </label>
                <select
                  id="profile-status"
                  value={values.status}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      status: event.target.value as NonNullable<
                        UpdateProfileDto['status']
                      >,
                    }))
                  }
                  disabled={isSubmitting}
                  className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                >
                  {PROFILE_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:justify-between">
            <div className="flex gap-3">
              {onCancel ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isSubmitting || isDeleting}
                >
                  Cancelar
                </Button>
              ) : null}
              <Button type="submit" disabled={isSubmitting || isDeleting}>
                {isSubmitting
                  ? 'Guardando...'
                  : mode === 'create'
                    ? 'Crear perfil'
                    : 'Guardar cambios'}
              </Button>
            </div>

            {mode === 'edit' && onDelete ? (
              <Button
                type="button"
                variant="destructive"
                onClick={onDelete}
                disabled={isSubmitting || isDeleting}
              >
                {isDeleting ? 'Eliminando...' : 'Eliminar perfil'}
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
