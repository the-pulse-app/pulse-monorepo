import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Progress } from '../ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  useProfileAdminControllerCreateOrganizer,
  useCategoryControllerFindAllCategories,
  useOrganizationControllerCreate,
  useMPOAuthControllerGenerateMPLink,
  useMPOAuthControllerGetPaymentSettings,
  useUploadsControllerUploadImage,
  type ProfileControllerGetMyProfileQueryResult,
} from '@pulse/api-client/react';
import { ImageCropper, type FileWithPreview } from '../ui/image-crop';
import { ProfileSetupStep } from './ProfileSetupStep';
import { OrganizerSetupStep } from './OrganizerSetupStep';
import { CollaboratorSetupStep } from './CollaboratorSetupStep';
import { PaymentAccountSetupStep } from './PaymentAccountSetupStep';
import type { OnboardingFormData, UserType } from './types';
import {
  getImageUploadErrorMessage,
  normalizeImageForUpload,
} from '@/lib/image-upload';
import { useLocalDraft } from '@/hooks/useLocalDraft';

interface OnboardingFormProps {
  onComplete?: () => void;
  onCancel?: () => void;
  existingProfile?: ProfileControllerGetMyProfileQueryResult;
}

interface PaymentSettingsData {
  userId: string;
  mpIntegrationStatus: string;
  hasLinkedAccount: boolean;
  accountInfo: {
    externalUserId: string;
    tokenExpiration: string;
    isActive: boolean;
  } | null;
  platformRate?: number;
  marketplaceRate?: number;
  platformBps?: number;
  marketplaceBps?: number;
}

const ORGANIZATION_DRAFT_KEY = 'dashboard:organization-form:onboarding';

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

export function OnboardingForm({
  onComplete,
  onCancel,
  existingProfile,
}: OnboardingFormProps) {
  const { user: _user } = useAuth();
  const organizationDraft = useLocalDraft<
    ReturnType<typeof getOrganizationDraftFromFormData>
  >(ORGANIZATION_DRAFT_KEY, {
    version: 1,
    debounceMs: 400,
  });
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileWithPreview | null>(
    null,
  );
  const [selectedOrgFile, setSelectedOrgFile] =
    useState<FileWithPreview | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [orgDialogOpen, setOrgDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isOrgUploading, setIsOrgUploading] = useState(false);
  const [isPreparingOrganizerSetup, setIsPreparingOrganizerSetup] =
    useState(false);
  const [organizerSetupReady, setOrganizerSetupReady] = useState(false);
  const [hasPressedLinkButton, setHasPressedLinkButton] = useState(false);
  const [error, setError] = useState<{
    type: 'profile' | 'organization' | 'general';
    title: string;
    message: string;
  } | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState<OnboardingFormData>({
    userType: 'organizer',
    displayName: '',
    avatar: '',
    paymentChoice: undefined,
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
    favoriteCategoryId: '', // Will be set when categories load
    searchQuery: '',
    skipSearch: false,
  });

  const { mutateAsync: createProfile } =
    useProfileAdminControllerCreateOrganizer();
  const { mutateAsync: createOrganization } = useOrganizationControllerCreate();
  const { data: categories } = useCategoryControllerFindAllCategories();
  const {
    data: paymentSettings,
    isLoading: paymentSettingsLoading,
    refetch: refetchPaymentSettings,
  } = useMPOAuthControllerGetPaymentSettings<PaymentSettingsData>({
    query: {
      enabled: formData.userType === 'organizer',
    },
  });
  const linkAccountMutation = useMPOAuthControllerGenerateMPLink();
  const uploadImageMutation = useUploadsControllerUploadImage();

  const categoryOptions =
    categories?.categories?.map((category) => ({
      id: category.id,
      name: category.name,
    })) ?? [];

  // Calculate total steps and progress based on whether user has existing profile
  const organizerTotalSteps = hasExistingProfile ? 3 : 4;
  const collaboratorTotalSteps = hasExistingProfile ? 2 : 3;
  const totalSteps =
    formData.userType === 'organizer'
      ? organizerTotalSteps
      : collaboratorTotalSteps;
  const adjustedCurrentStep = hasExistingProfile
    ? currentStep - 1
    : currentStep;
  const progress = (adjustedCurrentStep / totalSteps) * 100;

  // Check for existing profile and populate form data
  useEffect(() => {
    if (existingProfile) {
      const profile = existingProfile;
      setHasExistingProfile(true);

      // Start at step 2 if user already has a profile
      setCurrentStep(2);

      // Populate form data with existing profile information
      setFormData((prev) => ({
        ...prev,
        displayName: profile.name || prev.displayName,
        userType:
          profile.type === 'customer'
            ? 'collaborator'
            : (profile.type as UserType) || prev.userType,
        // Keep other organization data as default since user might want to create new organization
      }));
    }
  }, [existingProfile]);

  // Auto-select first category when categories load
  useEffect(() => {
    if (categories?.categories?.length && !formData.favoriteCategoryId) {
      setFormData((prev) => ({
        ...prev,
        favoriteCategoryId: categories.categories[0].id,
      }));
    }
  }, [categories, formData.favoriteCategoryId]);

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
  }, [organizationDraft]);

  useEffect(() => {
    organizationDraft.writeDebounced(getOrganizationDraftFromFormData(formData));
  }, [formData, organizationDraft]);

  // Prefill avatar from Supabase user metadata (e.g. Google OAuth picture)
  useEffect(() => {
    if (!_user || formData.avatar) return;
    const metadata = (_user.user_metadata ?? {}) as Record<string, unknown>;
    const avatar = metadata.avatar_url;
    if (typeof avatar === 'string' && avatar.trim()) {
      setFormData((prev) => ({ ...prev, avatar }));
    }
  }, [_user, formData.avatar]);

  // Clear errors when navigating between steps
  const clearAlerts = () => {
    setError(null);
    setSuccess(null);
  };

  // Image upload handling functions
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = '';
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError({
          type: 'general',
          title: 'Archivo invalido',
          message: 'Solo se permiten archivos de imagen.',
        });
        return;
      }

      // Create FileWithPreview
      const preview = URL.createObjectURL(file);
      const fileWithPreview = Object.assign(file, {
        preview,
      }) as FileWithPreview;

      setSelectedFile(fileWithPreview);
      setDialogOpen(true);
    }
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

      // Update form data with uploaded URL
      setFormData((prev) => ({
        ...prev,
        avatar: uploadResult.publicUrl || prev.avatar,
      }));

      // Cleanup
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
      setSelectedFile(null);
    } catch (error) {
      setError({
        type: 'general',
        title: 'Error de subida',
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
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError({
          type: 'general',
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
    }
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
      setError({
        type: 'general',
        title: 'Error de subida',
        message: getImageUploadErrorMessage(error),
      });
    } finally {
      setIsOrgUploading(false);
    }
  };

  // Step 1: Handle user type selection and name input
  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    // Validation
    if (!formData.displayName.trim()) {
      setError({
        type: 'general',
        title: 'Error de validación',
        message: 'Ingresá tu nombre para continuar.',
      });
      return;
    }

    if (formData.displayName.trim().length < 2) {
      setError({
        type: 'general',
        title: 'Error de validación',
        message: 'El nombre debe tener al menos 2 caracteres.',
      });
      return;
    }

    setCurrentStep(2);
  };

  // Step 2A: Handle organizer form submission
  const handleOrganizerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    if (isPreparingOrganizerSetup) {
      return;
    }

    // Validation
    if (!formData.organizationName?.trim()) {
      setError({
        type: 'organization',
        title: 'Error de validación',
        message: 'Ingresá el nombre de tu organización para continuar.',
      });
      return;
    }

    if (formData.organizationName.trim().length < 2) {
      setError({
        type: 'organization',
        title: 'Error de validación',
        message: 'El nombre de la organización debe tener al menos 2 caracteres.',
      });
      return;
    }

    // Validate email format if provided
    if (formData.organizationEmail?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.organizationEmail.trim())) {
        setError({
          type: 'organization',
          title: 'Error de validación',
          message: 'Ingresá una dirección de correo válida.',
        });
        return;
      }
    }

    // Validate website format if provided
    if (formData.organizationWebsite?.trim()) {
      try {
        new URL(formData.organizationWebsite.trim());
      } catch {
        setError({
          type: 'organization',
          title: 'Error de validación',
          message: 'Ingresá una URL válida (ej.: https://ejemplo.com).',
        });
        return;
      }
    }

    try {
      setIsPreparingOrganizerSetup(true);

      if (!organizerSetupReady) {
        if (!hasExistingProfile) {
          await createProfile({
            data: {
              userId: _user?.id,
              name: formData.displayName,
              type: 'organizer',
              avatar: formData.avatar || undefined,
            },
          });
        }

        if (formData.organizationName) {
          const socialLinks: Record<string, string> = {};
          if (formData.organizationSocialLinks?.instagram?.trim()) {
            socialLinks.instagram = formData.organizationSocialLinks.instagram;
          }
          if (formData.organizationSocialLinks?.facebook?.trim()) {
            socialLinks.facebook = formData.organizationSocialLinks.facebook;
          }

          await createOrganization({
            data: {
              name: formData.organizationName,
              avatar: formData.organizationAvatar?.trim() || undefined,
              phone: formData.organizationPhone?.trim() || undefined,
              contactEmail: formData.organizationEmail?.trim() || undefined,
              website: formData.organizationWebsite?.trim() || undefined,
              address: formData.organizationAddress?.trim() || undefined,
              description:
                formData.organizationDescription?.trim() || undefined,
              socialLinks:
                Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
              favoriteCategoryId: formData.favoriteCategoryId || undefined,
            },
          });
          organizationDraft.clear();
        }

        setOrganizerSetupReady(true);
      }

      setCurrentStep(3);
    } catch (setupError) {
      setError({
        type: 'organization',
        title: 'No se pudo preparar la cuenta para cobros',
        message: parseErrorMessage(setupError),
      });
    } finally {
      setIsPreparingOrganizerSetup(false);
    }
  };

  // Step 2B: Handle collaborator form submission
  const handleCollaboratorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setCurrentStep(3);
  };

  const handlePaymentChoiceContinue = async () => {
    clearAlerts();
    if (!formData.paymentChoice) {
      setError({
        type: 'general',
        title: 'Error de validación',
        message: 'Selecciona una opción de cobro para continuar.',
      });
      return;
    }

    if (formData.paymentChoice === 'pulse_native') {
      setCurrentStep(4);
      return;
    }

    if (paymentSettings?.mpIntegrationStatus === 'linked') {
      setCurrentStep(4);
      return;
    }

    await handleLinkMercadoPago();
  };

  const handleLinkMercadoPago = async (): Promise<boolean> => {
    clearAlerts();
    setHasPressedLinkButton(true);
    let popupWindow: Window | null = null;

    if (typeof window !== 'undefined') {
      popupWindow = window.open('about:blank', '_blank');
    }

    try {
      const data = await linkAccountMutation.mutateAsync();
      const url = (data as { url?: string })?.url;

      if (!url) {
        throw new Error('No se pudo generar el enlace de MercadoPago');
      }

      if (popupWindow && !popupWindow.closed) {
        popupWindow.location.href = url;
      } else if (typeof window !== 'undefined') {
        // Safari can block popups even on user gestures; same-tab redirect avoids blocker.
        window.location.assign(url);
      }

      setTimeout(() => {
        void refetchPaymentSettings();
      }, 2500);
      setTimeout(() => {
        void refetchPaymentSettings();
      }, 5000);
      return true;
    } catch (linkError) {
      if (popupWindow && !popupWindow.closed) {
        popupWindow.close();
      }
      setError({
        type: 'general',
        title: 'Error al vincular MercadoPago',
        message: parseErrorMessage(linkError),
      });
      return false;
    }
  };

  // Helper function to parse API error messages
  const parseErrorMessage = (error: unknown): string => {
    const maybeError = error as {
      response?: { data?: { message?: string | string[] } };
      message?: string;
    };
    if (maybeError.response?.data?.message) {
      return Array.isArray(maybeError.response.data.message)
        ? maybeError.response.data.message.join(', ')
        : maybeError.response.data.message;
    }
    if (maybeError.message) {
      return maybeError.message;
    }
    return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
  };

  // Step 3: Final submission
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      if (!hasExistingProfile && formData.userType === 'collaborator') {
        try {
          await createProfile({
            data: {
              userId: _user?.id,
              name: formData.displayName,
              type:
                formData.userType === 'collaborator'
                  ? 'customer'
                  : formData.userType,
              avatar: formData.avatar || undefined,
            },
          });
        } catch (profileError) {
          setError({
            type: 'profile',
            title: 'No se pudo crear el perfil',
            message: parseErrorMessage(profileError),
          });
          return; // Stop execution if profile creation fails
        }
      }

      if (
        formData.userType === 'organizer' &&
        formData.organizationName &&
        !organizerSetupReady
      ) {
        try {
          // Prepare social links object, filtering out empty values
          const socialLinks: Record<string, string> = {};
          if (formData.organizationSocialLinks?.instagram?.trim()) {
            socialLinks.instagram = formData.organizationSocialLinks.instagram;
          }
          if (formData.organizationSocialLinks?.facebook?.trim()) {
            socialLinks.facebook = formData.organizationSocialLinks.facebook;
          }

          await createOrganization({
            data: {
              name: formData.organizationName,
              avatar: formData.organizationAvatar?.trim() || undefined,
              phone: formData.organizationPhone?.trim() || undefined,
              contactEmail: formData.organizationEmail?.trim() || undefined,
              website: formData.organizationWebsite?.trim() || undefined,
              address: formData.organizationAddress?.trim() || undefined,
              description:
                formData.organizationDescription?.trim() || undefined,
              socialLinks:
                Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
              favoriteCategoryId: formData.favoriteCategoryId || undefined,
            },
          });
          organizationDraft.clear();
          setSuccess('¡Organización creada correctamente!');
        } catch (orgError) {
          setError({
            type: 'organization',
            title: 'No se pudo crear la organización',
            message: parseErrorMessage(orgError),
          });
          return; // Stop execution if organization creation fails
        }
      }

      // Success - show final success message and complete onboarding
      setSuccess('¡Configuración de cuenta completada correctamente!');

      // Small delay to show success message before completing
      setTimeout(() => {
        if (onComplete) {
          onComplete();
        }
      }, 1500);
    } catch {
      setError({
        type: 'general',
        title: 'Error de configuración',
        message:
          'Ocurrió un error inesperado al configurar tu cuenta. Inténtalo de nuevo.',
      });
    } finally {
      setIsSubmitting(false);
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
    setError(null);
    setSuccess(null);
    organizationDraft.clear();
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">¡Bienvenido a Pulse!</CardTitle>
        <CardDescription>
          {hasExistingProfile
            ? 'Completa tu configuración'
            : 'Vamos a configurar tu cuenta'}
        </CardDescription>
        <Progress value={progress} className="mt-4" />
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{error.title}</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        {/* Success Alert */}
        {success && (
          <Alert className="border-green-400 text-green-400">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Éxito</AlertTitle>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {/* Step 1: User Profile Setup */}
        {currentStep === 1 && (
          <ProfileSetupStep
            formData={formData}
            isUploading={isUploading}
            onSubmit={handleStep1Submit}
            onDisplayNameChange={(value) =>
              setFormData((prev) => ({
                ...prev,
                displayName: value,
              }))
            }
            onUserTypeChange={(value) =>
              setFormData((prev) => ({
                ...prev,
                userType: value,
              }))
            }
            onAvatarChange={handleImageUpload}
            onCancel={onCancel}
          />
        )}

        {/* Step 2A: Organizer Flow */}
        {currentStep === 2 && formData.userType === 'organizer' && (
          <OrganizerSetupStep
            formData={formData}
            categories={categoryOptions}
            onSubmit={handleOrganizerSubmit}
            onBack={hasExistingProfile ? undefined : () => setCurrentStep(1)}
            onClear={handleClearOrganizationForm}
            onFormDataChange={setFormData}
            onAvatarChange={handleOrganizationAvatarUpload}
            isUploading={isOrgUploading}
            submitLabel={
              isPreparingOrganizerSetup ? 'Guardando...' : 'Continuar'
            }
          />
        )}
        {/* Step 2B: Collaborator Flow */}
        {currentStep === 2 && formData.userType === 'collaborator' && (
          <CollaboratorSetupStep
            formData={formData}
            onSubmit={handleCollaboratorSubmit}
            onBack={hasExistingProfile ? () => setCurrentStep(2) : () => setCurrentStep(1)}
            onSkip={() => {
              setFormData((prev) => ({ ...prev, skipSearch: true }));
              setCurrentStep(3);
            }}
            onSearchChange={(value) =>
              setFormData((prev) => ({ ...prev, searchQuery: value }))
            }
          />
        )}
        {/* Step 3A: Organizer Payment Choice */}
        {currentStep === 3 && formData.userType === 'organizer' && (
          <PaymentAccountSetupStep
            selectedChoice={formData.paymentChoice}
            platformRate={paymentSettings?.platformRate ?? 0.15}
            marketplaceRate={paymentSettings?.marketplaceRate ?? 0.05}
            mpStatus={paymentSettings?.mpIntegrationStatus ?? 'pending'}
            showManualLinkFallback={hasPressedLinkButton}
            isStatusLoading={paymentSettingsLoading}
            isLinking={linkAccountMutation.isPending}
            onChoiceChange={(value) =>
              setFormData((prev) => ({
                ...prev,
                paymentChoice: value,
              }))
            }
            onBack={() => setCurrentStep(2)}
            onContinue={handlePaymentChoiceContinue}
            onLinkMercadoPago={handleLinkMercadoPago}
          />
        )}

        {/* Completion */}
        {((currentStep === 3 && formData.userType === 'collaborator') ||
          (currentStep === 4 && formData.userType === 'organizer')) && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold">¡Todo listo para comenzar!</h2>
              <p className="text-muted-foreground">
                Tu perfil se configuró correctamente
              </p>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-4 rounded-lg bg-muted/50">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={formData.avatar} alt="Avatar de perfil" />
                  <AvatarFallback>
                    {formData.displayName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{formData.displayName}</p>
                    <Badge variant="secondary" className="capitalize">
                      {formData.userType}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formData.userType === 'organizer'
                      ? 'Listo para crear y gestionar actividades'
                      : 'Listo para colaborar y promover actividades'}
                  </p>
                </div>
              </div>

              {formData.userType === 'organizer' &&
                formData.organizationName && (
                  <div className="p-4 border rounded-lg space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Organización</Badge>
                      <h4 className="font-medium">
                        {formData.organizationName}
                      </h4>
                    </div>
                    {formData.organizationDescription && (
                      <p className="text-sm text-muted-foreground">
                        {formData.organizationDescription}
                      </p>
                    )}
                    {(formData.organizationSocialLinks?.instagram ||
                      formData.organizationSocialLinks?.facebook) && (
                      <div className="flex gap-2 text-xs text-muted-foreground">
                        {formData.organizationSocialLinks?.instagram && (
                          <span>Instagram</span>
                        )}
                        {formData.organizationSocialLinks?.facebook && (
                          <span>Facebook</span>
                        )}
                      </div>
                    )}
                  </div>
                )}

              {formData.userType === 'collaborator' && (
                <div className="p-4 border rounded-lg bg-muted/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">Próximos pasos</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Ya estás listo para colaborar con organizaciones y promover
                    actividades. Explora el panel para descubrir oportunidades.
                  </p>
                </div>
              )}
            </div>

            <Separator />

            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setCurrentStep(formData.userType === 'organizer' ? 3 : 2)
                }
                disabled={isSubmitting}
              >
                Atrás
              </Button>
              <Button
                onClick={handleFinalSubmit}
                className="min-w-32"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Configurando...' : 'Completar configuración'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {/* Image Crop Modal */}
      {selectedFile && (
        <ImageCropper
          selectedFile={selectedFile}
          dialogOpen={dialogOpen}
          setDialogOpen={setDialogOpen}
          setSelectedFile={setSelectedFile}
          onCrop={handleImageCrop}
          aspect={1} // Square aspect ratio for avatars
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
    </Card>
  );
}
