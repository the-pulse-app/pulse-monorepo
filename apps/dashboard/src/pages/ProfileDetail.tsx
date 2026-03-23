import { useNavigate, useParams } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  getProfileAdminControllerGetProfileByIdQueryKey,
  getUserAdminControllerSearchQueryKey,
  useProfileAdminControllerCreateProfile,
  useProfileAdminControllerDeleteProfile,
  useProfileAdminControllerGetProfileById,
  useProfileAdminControllerUpdateProfile,
  type CreateProfileDto,
  type UpdateProfileDto,
} from '@pulse/api-client/react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/PageHeader';
import { ProfileForm } from '@/components/ProfileForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getApiErrorMessage } from '@/lib/api-error';

type ProfileDetailProps = {
  mode: 'create' | 'edit';
};

function MetadataItem({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="space-y-1 rounded-2xl border border-white/10 bg-black/20 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-white/45">
        {label}
      </p>
      <p className="break-all font-medium text-white/90">{value || '-'}</p>
    </div>
  );
}

function formatCompletionStatus(status?: string | null) {
  if (status === 'completed') return 'Completo';
  if (status === 'pending') return 'Pendiente';
  return status || '-';
}

export function ProfileDetail({ mode }: ProfileDetailProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const params = useParams({ strict: false });
  const profileId =
    mode === 'edit' ? (params as { profileId: string }).profileId : '';

  const profileQuery = useProfileAdminControllerGetProfileById(profileId, {
    query: {
      enabled: mode === 'edit' && profileId.length > 0,
      queryKey: getProfileAdminControllerGetProfileByIdQueryKey(profileId),
    },
  });

  const createProfileMutation = useProfileAdminControllerCreateProfile();
  const updateProfileMutation = useProfileAdminControllerUpdateProfile();
  const deleteProfileMutation = useProfileAdminControllerDeleteProfile();
  const profile = profileQuery.data as
    | (typeof profileQuery.data & { status?: string | null })
    | undefined;
  const shouldShowHealthDetails =
    profile?.type === 'customer' || profile?.type === 'ambassador';
  const hasMedicalCertificate = Boolean(
    profile?.medicalCertificatePath ||
      profile?.medicalCertificateUrl ||
      profile?.medicalCertificateUploadedAt ||
      profile?.medicalCertificateOriginalName ||
      profile?.medicalCertificateStatus === 'completed',
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={mode === 'create' ? 'Crear perfil' : profile?.name || 'Perfil'}
        description={
          mode === 'create'
            ? 'Creá un perfil administrado para un usuario existente.'
            : 'Editá el perfil y eliminálo si ya no debe seguir activo.'
        }
        actions={
          <Button
            variant="outline"
            onClick={() => navigate({ to: '/profiles' })}
          >
            Volver
          </Button>
        }
      />

      {mode === 'edit' && profileQuery.isPending ? (
        <Card className="border-white/10 bg-black/20">
          <CardContent className="p-6 text-white/70">
            Cargando perfil...
          </CardContent>
        </Card>
      ) : mode === 'edit' && profileQuery.error ? (
        <Card className="border-white/10 bg-black/20">
          <CardContent className="p-6 text-white/70">
            No se pudo cargar el perfil.
          </CardContent>
        </Card>
      ) : (
        <>
          {mode === 'edit' ? (
            <div className="grid gap-4 md:grid-cols-4">
              <MetadataItem label="Profile ID" value={profile?.id} />
              <MetadataItem label="User ID" value={profile?.userId} />
              <MetadataItem label="Tipo" value={profile?.type} />
              <MetadataItem label="Estado" value={profile?.status} />
            </div>
          ) : null}

          <ProfileForm
            mode={mode}
            initialProfile={profile ?? null}
            isSubmitting={
              createProfileMutation.isPending || updateProfileMutation.isPending
            }
            isDeleting={deleteProfileMutation.isPending}
            onCancel={() => navigate({ to: '/profiles' })}
            onDelete={
              mode === 'edit'
                ? async () => {
                    if (
                      !profileId ||
                      !window.confirm(
                        '¿Seguro que querés eliminar este perfil?',
                      )
                    ) {
                      return;
                    }

                    try {
                      await deleteProfileMutation.mutateAsync({
                        id: profileId,
                      });
                      await queryClient.invalidateQueries({
                        queryKey: getUserAdminControllerSearchQueryKey(),
                      });
                      toast.success('Perfil eliminado');
                      navigate({ to: '/profiles' });
                    } catch (error) {
                      toast.error(
                        getApiErrorMessage(error) ||
                          'No se pudo eliminar el perfil.',
                      );
                    }
                  }
                : undefined
            }
            onSubmit={async (data) => {
              try {
                if (mode === 'create') {
                  const createdProfile =
                    await createProfileMutation.mutateAsync({
                      data: data as CreateProfileDto,
                    });
                  await queryClient.invalidateQueries({
                    queryKey: getUserAdminControllerSearchQueryKey(),
                  });
                  toast.success('Perfil creado');
                  navigate({
                    to: '/profiles/$profileId',
                    params: { profileId: createdProfile.id },
                  });
                  return;
                }

                await updateProfileMutation.mutateAsync({
                  id: profileId,
                  data: data as UpdateProfileDto,
                });
                await queryClient.invalidateQueries({
                  queryKey:
                    getProfileAdminControllerGetProfileByIdQueryKey(profileId),
                });
                await profileQuery.refetch();
                toast.success('Perfil actualizado');
              } catch (error) {
                toast.error(
                  getApiErrorMessage(error) ||
                    'No se pudieron guardar los cambios.',
                );
              }
            }}
          />

          {mode === 'edit' && shouldShowHealthDetails ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="border-white/10 bg-black/20">
                <CardContent className="space-y-4 p-6">
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.18em] text-white/45">
                      Contacto de emergencia
                    </p>
                    <p className="text-sm text-white/60">
                      Datos cargados para contacto en caso de incidente.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <MetadataItem
                      label="Nombre"
                      value={profile?.emergencyContactName}
                    />
                    <MetadataItem
                      label="Relación"
                      value={profile?.emergencyContactRelationship}
                    />
                    <MetadataItem
                      label="Teléfono"
                      value={profile?.emergencyContactPhone}
                    />
                    <MetadataItem
                      label="Estado"
                      value={formatCompletionStatus(
                        profile?.emergencyContactStatus,
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-black/20">
                <CardContent className="space-y-4 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/45">
                        Certificado médico
                      </p>
                      <p className="text-sm text-white/60">
                        Estado de carga y metadata del archivo.
                      </p>
                    </div>
                    <Badge
                      className={
                        hasMedicalCertificate
                          ? 'bg-green-100 text-green-800'
                          : 'bg-slate-200 text-slate-800'
                      }
                    >
                      {hasMedicalCertificate ? 'Subido' : 'No subido'}
                    </Badge>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <MetadataItem
                      label="Estado"
                      value={formatCompletionStatus(
                        profile?.medicalCertificateStatus,
                      )}
                    />
                    <MetadataItem
                      label="Fecha de carga"
                      value={
                        profile?.medicalCertificateUploadedAt
                          ? new Date(
                              profile.medicalCertificateUploadedAt,
                            ).toLocaleString('es-AR')
                          : null
                      }
                    />
                    <MetadataItem
                      label="Archivo"
                      value={profile?.medicalCertificateOriginalName}
                    />
                    <MetadataItem
                      label="Mime type"
                      value={profile?.medicalCertificateMimeType}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
