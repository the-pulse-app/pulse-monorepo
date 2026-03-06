import { useEffect, useRef, useState } from 'react';
import {
  useProfileAdminControllerGetMyProfile,
  useOrganizationControllerCreate,
  useOrganizationControllerFindMyOrganization,
  useOrganizationControllerUpdate,
  useCategoryControllerFindAllCategories,
  useUploadsControllerUploadImage,
  useProfileAdminControllerUpdateProfile,
} from '@pulse/api-client/react';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ImageCropper, type FileWithPreview } from '@/components/ui/image-crop';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ProfileSetupStep } from '@/components/onboarding/ProfileSetupStep';
import { OrganizerSetupStep } from '@/components/onboarding/OrganizerSetupStep';
import { PaymentSettings } from '@/components/PaymentSettings';
import { useAuth } from '@/contexts/AuthContext';
import { ChevronDownIcon } from 'lucide-react';
import type { OnboardingFormData } from '@/components/onboarding/types';
import { useLocalDraft } from '@/hooks/useLocalDraft';
import {
  getImageUploadErrorMessage,
  normalizeImageForUpload,
} from '@/lib/image-upload';

interface StatusMessage {
  type: 'success' | 'error';
  title: string;
  message: string;
}

const DEFAULT_FORM_DATA: OnboardingFormData = {
  userType: 'organizer',
  displayName: '',
  avatar: '',
  organizationName: '',
  organizationAvatar: '',
  organizationPhone: '',
  organizationEmail: '',
  organizationWebsite: '',
  organizationAddress: '',
  organizationDescription: '',
  organizationSocialLinks: {
    instagram: '',
    facebook: '',
    twitter: '',
    linkedin: '',
  },
  favoriteCategoryId: '',
  searchQuery: '',
  skipSearch: false,
};

const ORGANIZATION_DRAFT_KEY = 'dashboard:organization-form:settings';

const getOrganizationDraftFromFormData = (formData: OnboardingFormData) => ({
  organizationName: formData.organizationName || '',
  organizationAvatar: formData.organizationAvatar || '',
  organizationPhone: formData.organizationPhone || '',
  organizationEmail: formData.organizationEmail || '',
  organizationWebsite: formData.organizationWebsite || '',
  organizationAddress: formData.organizationAddress || '',
  organizationDescription: formData.organizationDescription || '',
  organizationSocialLinks: {
    instagram: formData.organizationSocialLinks?.instagram || '',
    facebook: formData.organizationSocialLinks?.facebook || '',
    twitter: formData.organizationSocialLinks?.twitter || '',
    linkedin: formData.organizationSocialLinks?.linkedin || '',
  },
  favoriteCategoryId: formData.favoriteCategoryId || '',
});

const parseErrorMessage = (error: unknown): string => {
  if (error && typeof error === 'object') {
    const maybeError = error as {
      response?: { data?: { message?: string | string[] } };
      message?: string;
    };

    const apiMessage = maybeError.response?.data?.message;
    if (apiMessage) {
      return Array.isArray(apiMessage) ? apiMessage.join(', ') : apiMessage;
    }

    if (maybeError.message) {
      return maybeError.message;
    }
  }

  return 'Ocurrió un error inesperado. Intenta de nuevo.';
};

export function Settings() {
  const { user } = useAuth();
  const organizationDraft = useLocalDraft<
    ReturnType<typeof getOrganizationDraftFromFormData>
  >(ORGANIZATION_DRAFT_KEY, {
    version: 1,
    debounceMs: 400,
  });

  const [formData, setFormData] =
    useState<OnboardingFormData>(DEFAULT_FORM_DATA);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [profileStatus, setProfileStatus] = useState<StatusMessage | null>(
    null,
  );
  const [organizationStatus, setOrganizationStatus] =
    useState<StatusMessage | null>(null);
  const [isProfileSubmitting, setIsProfileSubmitting] = useState(false);
  const [isOrganizationSubmitting, setIsOrganizationSubmitting] =
    useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isOrgUploading, setIsOrgUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileWithPreview | null>(
    null,
  );
  const [selectedOrgFile, setSelectedOrgFile] =
    useState<FileWithPreview | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [orgDialogOpen, setOrgDialogOpen] = useState(false);
  const [openSections, setOpenSections] = useState({
    profile: true,
    organization: false,
    paymentSettings: false,
  });

  const profilePrefilledRef = useRef(false);
  const organizationPrefilledRef = useRef(false);

  const profileQuery = useProfileAdminControllerGetMyProfile();
  const organizationQuery = useOrganizationControllerFindMyOrganization();
  const categoriesQuery = useCategoryControllerFindAllCategories();

  const updateOrganizerProfile = useProfileAdminControllerUpdateProfile();
  const createOrganization = useOrganizationControllerCreate();
  const updateOrganization = useOrganizationControllerUpdate();
  const uploadImageMutation = useUploadsControllerUploadImage();

  useEffect(() => {
    const profile = profileQuery.data;
    if (!profile || profilePrefilledRef.current) {
      return;
    }

    profilePrefilledRef.current = true;

    setFormData((prev) => ({
      ...prev,
      displayName: profile.name || prev.displayName,
      avatar: (profile as { avatar?: string }).avatar || prev.avatar,
      userType: 'organizer',
    }));
  }, [profileQuery.data]);

  useEffect(() => {
    const organization = organizationQuery.data;
    if (!organization || organizationPrefilledRef.current) {
      return;
    }

    organizationPrefilledRef.current = true;
    setOrganizationId(organization.id);

    const socialLinks =
      (organization.socialLinks as Record<string, string> | undefined) ?? {};

    setFormData((prev) => ({
      ...prev,
      organizationName: organization.name || prev.organizationName,
      organizationAvatar: organization.avatar || prev.organizationAvatar,
      organizationPhone: organization.phone || prev.organizationPhone,
      organizationEmail: organization.contactEmail || prev.organizationEmail,
      organizationWebsite: organization.website || prev.organizationWebsite,
      organizationAddress: organization.address || prev.organizationAddress,
      organizationDescription:
        organization.description || prev.organizationDescription,
      organizationSocialLinks: {
        ...prev.organizationSocialLinks,
        instagram: socialLinks.instagram || '',
        facebook: socialLinks.facebook || '',
        twitter: socialLinks.twitter || '',
        linkedin: socialLinks.linkedin || '',
      },
    }));
  }, [organizationQuery.data]);

  useEffect(() => {
    const draft = organizationDraft.read();
    if (!draft) return;
    setFormData((prev) => ({
      ...prev,
      ...draft,
      organizationSocialLinks: {
        ...prev.organizationSocialLinks,
        ...(draft.organizationSocialLinks || {}),
      },
    }));
  }, [organizationDraft, organizationQuery.data]);

  useEffect(() => {
    organizationDraft.writeDebounced(
      getOrganizationDraftFromFormData(formData),
    );
  }, [formData, organizationDraft]);

  useEffect(() => {
    if (
      categoriesQuery.data?.categories?.length &&
      !formData.favoriteCategoryId
    ) {
      setFormData((prev) => ({
        ...prev,
        favoriteCategoryId: categoriesQuery.data!.categories[0]!.id,
      }));
    }
  }, [categoriesQuery.data, formData.favoriteCategoryId]);

  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = '';

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      setProfileStatus({
        type: 'error',
        title: 'Archivo invalido',
        message: 'Solo se permiten archivos de imagen.',
      });
      return;
    }

    const preview = URL.createObjectURL(file);
    const fileWithPreview = Object.assign(file, {
      preview,
    }) as FileWithPreview;

    setSelectedFile(fileWithPreview);
    setDialogOpen(true);
  };

  const handleImageCrop = async (croppedImage: Blob | File) => {
    try {
      setIsUploading(true);
      setDialogOpen(false);
      const file = await normalizeImageForUpload(croppedImage, {
        fileName: 'avatar.jpg',
      });

      const uploadResult = await uploadImageMutation.mutateAsync({
        data: { file },
      });

      setFormData((prev) => ({
        ...prev,
        avatar: uploadResult.publicUrl || prev.avatar,
      }));

      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
      setSelectedFile(null);
    } catch (error) {
      setProfileStatus({
        type: 'error',
        title: 'Error al subir',
        message: getImageUploadErrorMessage(error),
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleOrganizationAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = '';

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      setOrganizationStatus({
        type: 'error',
        title: 'Archivo invalido',
        message: 'Solo se permiten archivos de imagen.',
      });
      return;
    }

    const preview = URL.createObjectURL(file);
    const fileWithPreview = Object.assign(file, {
      preview,
    }) as FileWithPreview;

    setSelectedOrgFile(fileWithPreview);
    setOrgDialogOpen(true);
  };

  const handleOrganizationImageCrop = async (croppedImage: Blob | File) => {
    try {
      setIsOrgUploading(true);
      setOrgDialogOpen(false);
      const file = await normalizeImageForUpload(croppedImage, {
        fileName: 'organization-avatar.jpg',
      });

      const uploadResult = await uploadImageMutation.mutateAsync({
        data: { file },
      });

      setFormData((prev) => ({
        ...prev,
        organizationAvatar: uploadResult.publicUrl || prev.organizationAvatar,
      }));

      if (selectedOrgFile) {
        URL.revokeObjectURL(selectedOrgFile.preview);
      }
      setSelectedOrgFile(null);
    } catch (error) {
      setOrganizationStatus({
        type: 'error',
        title: 'Error al subir',
        message: getImageUploadErrorMessage(error),
      });
    } finally {
      setIsOrgUploading(false);
    }
  };

  const handleProfileSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setProfileStatus(null);

    if (!formData.displayName.trim()) {
      setProfileStatus({
        type: 'error',
        title: 'Validación',
        message: 'Ingresá un nombre para continuar.',
      });
      return;
    }

    if (!user?.id) {
      setProfileStatus({
        type: 'error',
        title: 'Sesión inválida',
        message: 'Inicia sesión nuevamente para actualizar tu perfil.',
      });
      return;
    }

    try {
      setIsProfileSubmitting(true);

      await updateOrganizerProfile.mutateAsync({
        id: user.id,
        data: {
          name: formData.displayName.trim(),
          avatar: formData.avatar || undefined,
        },
      });

      await profileQuery.refetch();

      setProfileStatus({
        type: 'success',
        title: 'Perfil actualizado',
        message: 'Guardamos tu información correctamente.',
      });
    } catch (error) {
      setProfileStatus({
        type: 'error',
        title: 'No se pudo guardar el perfil',
        message: parseErrorMessage(error),
      });
    } finally {
      setIsProfileSubmitting(false);
    }
  };

  const handleOrganizationSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setOrganizationStatus(null);

    if (!formData.organizationName?.trim()) {
      setOrganizationStatus({
        type: 'error',
        title: 'Validación',
        message: 'Ingresá el nombre de la organización para continuar.',
      });
      return;
    }

    const socialLinks: Record<string, string> = {};
    if (formData.organizationSocialLinks?.instagram?.trim()) {
      socialLinks.instagram = formData.organizationSocialLinks.instagram.trim();
    }
    if (formData.organizationSocialLinks?.facebook?.trim()) {
      socialLinks.facebook = formData.organizationSocialLinks.facebook.trim();
    }
    if (formData.organizationSocialLinks?.twitter?.trim()) {
      socialLinks.twitter = formData.organizationSocialLinks.twitter.trim();
    }
    if (formData.organizationSocialLinks?.linkedin?.trim()) {
      socialLinks.linkedin = formData.organizationSocialLinks.linkedin.trim();
    }

    try {
      setIsOrganizationSubmitting(true);

      const payload = {
        name: formData.organizationName.trim(),
        avatar: formData.organizationAvatar?.trim() || undefined,
        phone: formData.organizationPhone?.trim() || undefined,
        contactEmail: formData.organizationEmail?.trim() || undefined,
        website: formData.organizationWebsite?.trim() || undefined,
        address: formData.organizationAddress?.trim() || undefined,
        description: formData.organizationDescription?.trim() || undefined,
        socialLinks:
          Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
        favoriteCategoryId: formData.favoriteCategoryId || undefined,
      } as const;

      if (organizationId) {
        await updateOrganization.mutateAsync({
          id: organizationId,
          data: payload,
        });
      } else {
        const response = await createOrganization.mutateAsync({
          data: payload,
        });
        if (response?.id) {
          setOrganizationId(response.id);
        }
      }

      await organizationQuery.refetch();
      organizationDraft.clear();

      setOrganizationStatus({
        type: 'success',
        title: 'Organización actualizada',
        message: 'Guardamos la información de tu organización.',
      });
    } catch (error) {
      setOrganizationStatus({
        type: 'error',
        title: 'No se pudo guardar la organización',
        message: parseErrorMessage(error),
      });
    } finally {
      setIsOrganizationSubmitting(false);
    }
  };

  const handleClearOrganizationForm = () => {
    setFormData((prev) => ({
      ...prev,
      organizationName: '',
      organizationAvatar: '',
      organizationPhone: '',
      organizationEmail: '',
      organizationWebsite: '',
      organizationAddress: '',
      organizationDescription: '',
      organizationSocialLinks: {
        instagram: '',
        facebook: '',
        twitter: '',
        linkedin: '',
      },
      favoriteCategoryId: '',
    }));
    setOrganizationStatus(null);
    organizationDraft.clear();
  };

  const categoryOptions =
    categoriesQuery.data?.categories?.map((category) => ({
      id: category.id,
      name: category.name,
    })) ?? [];

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="space-y-8 lg:mx-70">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Configuración
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Actualiza tu perfil, organización y configuración de pagos.
        </p>
      </div>

      {/* Tu Perfil - Collapsible */}
      <Collapsible
        open={openSections.profile}
        onOpenChange={() => toggleSection('profile')}
      >
        <CollapsibleTrigger className="flex items-center justify-between w-full p-4 rounded-lg border bg-slate-900 text-white border-slate-800 hover:bg-slate-800 transition-colors dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700">
          <h2 className="text-lg font-semibold">Tu Perfil</h2>
          <ChevronDownIcon
            className={`w-5 h-5 transition-transform ${openSections.profile ? 'rotate-180' : ''}`}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4">
          <Card>
            <CardContent className="space-y-4 pt-6">
              {profileStatus && (
                <Alert
                  variant={
                    profileStatus.type === 'error' ? 'destructive' : 'default'
                  }
                >
                  <AlertTitle>{profileStatus.title}</AlertTitle>
                  <AlertDescription>{profileStatus.message}</AlertDescription>
                </Alert>
              )}

              <ProfileSetupStep
                formData={formData}
                isUploading={isUploading}
                onSubmit={handleProfileSubmit}
                onDisplayNameChange={(value) =>
                  setFormData((prev) => ({ ...prev, displayName: value }))
                }
                onUserTypeChange={(value) =>
                  setFormData((prev) => ({ ...prev, userType: value }))
                }
                onAvatarChange={handleAvatarUpload}
                submitLabel={
                  isProfileSubmitting ? 'Guardando...' : 'Guardar perfil'
                }
                title="Tu perfil"
                description="Define cómo te verán otros usuarios en Pulse."
              />
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {/* Organización - Collapsible */}
      <Collapsible
        open={openSections.organization}
        onOpenChange={() => toggleSection('organization')}
      >
        <CollapsibleTrigger className="flex items-center justify-between w-full p-4 rounded-lg border bg-slate-900 text-white border-slate-800 hover:bg-slate-800 transition-colors dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700">
          <h2 className="text-lg font-semibold">Organización</h2>
          <ChevronDownIcon
            className={`w-5 h-5 transition-transform ${openSections.organization ? 'rotate-180' : ''}`}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4">
          <Card>
            <CardContent className="space-y-4 pt-6">
              {organizationStatus && (
                <Alert
                  variant={
                    organizationStatus.type === 'error'
                      ? 'destructive'
                      : 'default'
                  }
                >
                  <AlertTitle>{organizationStatus.title}</AlertTitle>
                  <AlertDescription>
                    {organizationStatus.message}
                  </AlertDescription>
                </Alert>
              )}

              <OrganizerSetupStep
                formData={formData}
                categories={categoryOptions}
                onSubmit={handleOrganizationSubmit}
                onClear={handleClearOrganizationForm}
                onFormDataChange={setFormData}
                onAvatarChange={handleOrganizationAvatarUpload}
                isUploading={isOrgUploading}
                submitLabel={
                  isOrganizationSubmitting
                    ? 'Guardando...'
                    : 'Guardar organización'
                }
                title="Organización"
                description="Comparte la información clave para que las personas puedan conocerte."
              />
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {/* Cobros - Collapsible Section */}
      <Collapsible
        open={openSections.paymentSettings}
        onOpenChange={() => toggleSection('paymentSettings')}
      >
        <CollapsibleTrigger className="flex items-center justify-between w-full p-4 rounded-lg border bg-slate-900 text-white border-slate-800 hover:bg-slate-800 transition-colors dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700">
          <h2 className="text-lg font-semibold">Cobros</h2>
          <ChevronDownIcon
            className={`w-5 h-5 transition-transform ${openSections.paymentSettings ? 'rotate-180' : ''}`}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4">
          <PaymentSettings />
        </CollapsibleContent>
      </Collapsible>
      {selectedFile && (
        <ImageCropper
          selectedFile={selectedFile}
          dialogOpen={dialogOpen}
          setDialogOpen={setDialogOpen}
          setSelectedFile={setSelectedFile}
          onCrop={handleImageCrop}
          aspect={1}
        />
      )}
      {selectedOrgFile && (
        <ImageCropper
          selectedFile={selectedOrgFile}
          dialogOpen={orgDialogOpen}
          setDialogOpen={setOrgDialogOpen}
          setSelectedFile={setSelectedOrgFile}
          onCrop={handleOrganizationImageCrop}
          aspect={1}
        />
      )}
    </div>
  );
}
