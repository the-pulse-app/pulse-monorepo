import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { colors, spacing, Text, TextInput } from '../design-system';
import {
  CreateProfileDto,
  CreateProfileDtoDocumentType,
  CreateProfileDtoGender,
  CreateProfileDtoType,
  ProfileSerializer,
} from '@pulse/api-client';
import {
  getProfileControllerGetMyProfileQueryKey,
  useProfileControllerCreate,
  useProfileControllerUpdateMyProfile,
  useProfileControllerUploadMyMedicalCertificate,
  useUploadsControllerUploadImage,
} from '@pulse/api-client/react';
import { useAuth } from '../contexts/AuthContext';

type OnboardingStep = 0 | 1 | 2;

interface OnboardingScreenProps {
  isEditMode?: boolean;
  existingProfile?: ProfileSerializer | null;
  onClose?: () => void;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  confirmEmail?: string;
  documentType?: string;
  documentNumber?: string;
  birthDate?: string;
  gender?: string;
  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone?: string;
  medicalCertificate?: string;
}

interface UploadableAsset {
  uri: string;
  mimeType?: string | null;
  name?: string | null;
  file?: File;
  size?: number | null;
}

interface CertificateFileState {
  uri: string;
  name: string;
  mimeType: string;
  size?: number | null;
  file?: File;
}

interface OnboardingFormData {
  firstName: string;
  lastName: string;
  type: CreateProfileDtoType;
  avatar: string;
  email: string;
  confirmEmail: string;
  documentType: CreateProfileDtoDocumentType;
  documentNumber: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  gender: CreateProfileDtoGender | null;
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;
}

const profileTypes = [
  {
    value: 'customer' as const,
    label: 'Participante',
    description: 'Quiero participar en actividades',
    icon: 'person' as const,
  },
];

const stepLabels = ['Identidad', 'Datos personales', 'Seguridad'];

const documentTypeOptions = [
  { value: CreateProfileDtoDocumentType.dni, label: 'DNI' },
  { value: CreateProfileDtoDocumentType.passport, label: 'Pasaporte' },
  { value: CreateProfileDtoDocumentType.other, label: 'Otro' },
];

const genderOptions = [
  { value: CreateProfileDtoGender.male, label: 'Hombre' },
  { value: CreateProfileDtoGender.female, label: 'Mujer' },
  { value: CreateProfileDtoGender.other, label: 'Otro' },
];

const readString = (value: unknown) => (typeof value === 'string' ? value : '');
const readProfileType = (
  value: ProfileSerializer['type'] | undefined,
): CreateProfileDtoType =>
  value === 'ambassador' || value === 'customer' ? value : 'customer';

const splitFullName = (profile?: ProfileSerializer | null) => {
  const firstName = readString(profile?.firstName).trim();
  const lastName = readString(profile?.lastName).trim();

  if (firstName || lastName) {
    return {
      firstName: firstName ?? '',
      lastName: lastName ?? '',
    };
  }

  const fallbackName = readString(profile?.name).trim();
  if (!fallbackName) {
    return { firstName: '', lastName: '' };
  }

  const [first, ...rest] = fallbackName.split(/\s+/);
  return {
    firstName: first ?? '',
    lastName: rest.join(' '),
  };
};

const splitBirthDate = (birthDate?: string) => {
  if (!birthDate) {
    return { birthDay: '', birthMonth: '', birthYear: '' };
  }

  const date = new Date(birthDate);
  if (Number.isNaN(date.getTime())) {
    return { birthDay: '', birthMonth: '', birthYear: '' };
  }

  return {
    birthDay: String(date.getUTCDate()).padStart(2, '0'),
    birthMonth: String(date.getUTCMonth() + 1).padStart(2, '0'),
    birthYear: String(date.getUTCFullYear()),
  };
};

const getFullName = (firstName: string, lastName: string) =>
  [firstName.trim(), lastName.trim()].filter(Boolean).join(' ').trim();

const hasEmergencyContactData = (formData: OnboardingFormData) =>
  Boolean(
    formData.emergencyContactName.trim() ||
      formData.emergencyContactRelationship.trim() ||
      formData.emergencyContactPhone.trim(),
  );

const formatBirthDate = (
  birthYear: string,
  birthMonth: string,
  birthDay: string,
) => `${birthYear}-${birthMonth.padStart(2, '0')}-${birthDay.padStart(2, '0')}`;

const isValidBirthDate = (
  birthYear: string,
  birthMonth: string,
  birthDay: string,
) => {
  if (birthYear.length !== 4 || birthMonth.length < 1 || birthDay.length < 1) {
    return false;
  }

  const date = new Date(formatBirthDate(birthYear, birthMonth, birthDay));
  return (
    !Number.isNaN(date.getTime()) &&
    date.getUTCFullYear() === Number(birthYear) &&
    date.getUTCMonth() + 1 === Number(birthMonth) &&
    date.getUTCDate() === Number(birthDay)
  );
};

const validateImageFile = (asset: UploadableAsset): string | null => {
  const maxSize = 5 * 1024 * 1024;
  if (asset.size && asset.size > maxSize) {
    return 'La imagen es demasiado grande. El tamaño máximo es 5MB.';
  }

  const mimeType = asset.mimeType?.toLowerCase();
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (mimeType && !allowedTypes.includes(mimeType)) {
    return 'Formato de imagen no válido. Usa JPG, PNG o WebP.';
  }

  return null;
};

const validateCertificateFile = (asset: UploadableAsset): string | null => {
  const maxSize = 10 * 1024 * 1024;
  if (asset.size && asset.size > maxSize) {
    return 'El certificado es demasiado grande. El tamaño máximo es 10MB.';
  }

  const mimeType = asset.mimeType?.toLowerCase();
  if (
    mimeType &&
    ![
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ].includes(mimeType)
  ) {
    return 'Formato inválido. Usa PDF, JPG, PNG o WebP.';
  }

  return null;
};

const createUploadFile = async (asset: UploadableAsset): Promise<Blob> => {
  const mimeType =
    asset.mimeType ||
    (asset.name?.toLowerCase().endsWith('.pdf')
      ? 'application/pdf'
      : 'image/jpeg');
  const fileName = asset.name || `upload-${Date.now()}`;

  if (Platform.OS === 'web') {
    if (asset.file) {
      return asset.file;
    }

    const response = await fetch(asset.uri);
    const blob = await response.blob();
    return new File([blob], fileName, { type: mimeType });
  }

  return {
    uri: asset.uri,
    type: mimeType,
    name: fileName,
  } as unknown as Blob;
};

export default function Onboarding({
  isEditMode = false,
  existingProfile = null,
  onClose,
}: OnboardingScreenProps = {}) {
  const router = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const redirectTo =
    typeof redirect === 'string' ? decodeURIComponent(redirect) : undefined;
  const safeRedirect =
    redirectTo && redirectTo.startsWith('/') ? redirectTo : undefined;
  const { signOut, user } = useAuth();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const nameParts = splitFullName(existingProfile);
  const birthDateParts = splitBirthDate(readString(existingProfile?.birthDate));
  const initialEmail = user?.email ?? '';
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(0);
  const [formData, setFormData] = useState<OnboardingFormData>({
    firstName: nameParts.firstName,
    lastName: nameParts.lastName,
    type: readProfileType(existingProfile?.type),
    avatar: readString(existingProfile?.avatar),
    email: initialEmail,
    confirmEmail: initialEmail,
    documentType:
      existingProfile?.documentType || CreateProfileDtoDocumentType.dni,
    documentNumber: readString(existingProfile?.documentNumber),
    birthDay: birthDateParts.birthDay,
    birthMonth: birthDateParts.birthMonth,
    birthYear: birthDateParts.birthYear,
    gender: existingProfile?.gender || null,
    emergencyContactName: readString(existingProfile?.emergencyContactName),
    emergencyContactRelationship: readString(
      existingProfile?.emergencyContactRelationship,
    ),
    emergencyContactPhone: readString(existingProfile?.emergencyContactPhone),
  });
  const [selectedImage, setSelectedImage] = useState<string | null>(
    readString(existingProfile?.avatar) || null,
  );
  const [selectedCertificate, setSelectedCertificate] =
    useState<CertificateFileState | null>(
      readString(existingProfile?.medicalCertificateOriginalName)
        ? {
            uri: readString(existingProfile?.medicalCertificateUrl),
            name: readString(existingProfile?.medicalCertificateOriginalName),
            mimeType:
              readString(existingProfile?.medicalCertificateMimeType) ||
              'application/pdf',
            size: null,
          }
        : null,
    );
  const [pendingCertificateAsset, setPendingCertificateAsset] =
    useState<CertificateFileState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCertificate, setIsUploadingCertificate] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const createProfileMutation = useProfileControllerCreate();
  const updateProfileMutation = useProfileControllerUpdateMyProfile();
  const uploadImageMutation = useUploadsControllerUploadImage();
  const uploadMedicalCertificateMutation =
    useProfileControllerUploadMyMedicalCertificate();

  const fullName = useMemo(
    () => getFullName(formData.firstName, formData.lastName),
    [formData.firstName, formData.lastName],
  );
  const isMutating =
    isSubmitting ||
    createProfileMutation.isPending ||
    updateProfileMutation.isPending ||
    isUploadingAvatar ||
    isUploadingCertificate ||
    uploadMedicalCertificateMutation.isPending;

  useEffect(() => {
    if (!user?.email) {
      return;
    }

    setFormData((prev) => {
      if (prev.email) {
        return prev;
      }

      return {
        ...prev,
        email: user.email || '',
        confirmEmail: user.email || '',
      };
    });
  }, [user?.email]);

  const updateFormField = <K extends keyof OnboardingFormData>(
    key: K,
    value: OnboardingFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const persistProfileInCache = (profile: ProfileSerializer) => {
    queryClient.setQueryData(
      getProfileControllerGetMyProfileQueryKey(),
      profile,
    );
    queryClient.invalidateQueries({
      queryKey: getProfileControllerGetMyProfileQueryKey(),
    });
  };

  const handleImagePicker = async () => {
    if (isUploadingAvatar) {
      return;
    }

    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: false,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      const asset = result.assets[0];
      const validationError = validateImageFile({
        uri: asset.uri,
        mimeType: asset.mimeType,
        name: asset.fileName,
        size: asset.fileSize,
        file: (asset as ImagePicker.ImagePickerAsset & { file?: File }).file,
      });

      if (validationError) {
        Alert.alert('Archivo inválido', validationError);
        return;
      }

      setSelectedImage(asset.uri);
      setIsUploadingAvatar(true);

      const uploadFile = await createUploadFile({
        uri: asset.uri,
        mimeType: asset.mimeType,
        name: asset.fileName || `avatar-${Date.now()}.jpg`,
        size: asset.fileSize,
        file: (asset as ImagePicker.ImagePickerAsset & { file?: File }).file,
      });

      const uploadResult = await uploadImageMutation.mutateAsync({
        data: { file: uploadFile },
      });

      setFormData((prev) => ({
        ...prev,
        avatar: uploadResult.publicUrl || '',
      }));
    } catch {
      Alert.alert('Error', 'No se pudo subir la imagen. Intenta de nuevo.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleCertificatePicker = async () => {
    if (isUploadingCertificate) {
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      const asset = result.assets[0];
      const validationError = validateCertificateFile({
        uri: asset.uri,
        mimeType: asset.mimeType,
        name: asset.name,
        size: asset.size,
        file: (asset as DocumentPicker.DocumentPickerAsset & { file?: File })
          .file,
      });

      if (validationError) {
        setErrors((prev) => ({
          ...prev,
          medicalCertificate: validationError,
        }));
        return;
      }

      setPendingCertificateAsset({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType || 'application/pdf',
        size: asset.size,
        file: (asset as DocumentPicker.DocumentPickerAsset & { file?: File })
          .file,
      });
      setSelectedCertificate({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType || 'application/pdf',
        size: asset.size,
        file: (asset as DocumentPicker.DocumentPickerAsset & { file?: File })
          .file,
      });
      setErrors((prev) => ({ ...prev, medicalCertificate: undefined }));
    } catch {
      Alert.alert(
        'Error',
        'No se pudo seleccionar el certificado. Intenta de nuevo.',
      );
    }
  };

  const clearSafetyStep = () => {
    setFormData((prev) => ({
      ...prev,
      emergencyContactName: '',
      emergencyContactRelationship: '',
      emergencyContactPhone: '',
    }));
    setSelectedCertificate(null);
    setPendingCertificateAsset(null);
    setErrors((prev) => ({
      ...prev,
      emergencyContactName: undefined,
      emergencyContactRelationship: undefined,
      emergencyContactPhone: undefined,
      medicalCertificate: undefined,
    }));
  };

  const validateStep = (step: OnboardingStep) => {
    const nextErrors: FormErrors = {};

    if (step === 0) {
      if (formData.firstName.trim().length < 2) {
        nextErrors.firstName = 'El nombre debe tener al menos 2 caracteres';
      }
      if (formData.lastName.trim().length < 2) {
        nextErrors.lastName = 'El apellido debe tener al menos 2 caracteres';
      }
    }

    if (step === 1) {
      if (!formData.email.trim()) {
        nextErrors.confirmEmail = 'El email es requerido';
      } else if (
        formData.email.trim().toLowerCase() !==
        formData.confirmEmail.trim().toLowerCase()
      ) {
        nextErrors.confirmEmail = 'Los emails no coinciden';
      }

      if (!formData.documentType) {
        nextErrors.documentType = 'Selecciona un tipo de documento';
      }

      if (formData.documentNumber.trim().length < 5) {
        nextErrors.documentNumber = 'Ingresa un número de documento válido';
      }

      if (
        !isValidBirthDate(
          formData.birthYear,
          formData.birthMonth,
          formData.birthDay,
        )
      ) {
        nextErrors.birthDate = 'Ingresa una fecha de nacimiento válida';
      }

      if (!formData.gender) {
        nextErrors.gender = 'Selecciona un género';
      }
    }

    if (step === 2) {
      const emergencyStarted = hasEmergencyContactData(formData);

      if (emergencyStarted) {
        if (formData.emergencyContactName.trim().length < 2) {
          nextErrors.emergencyContactName =
            'Ingresa el nombre del contacto de emergencia';
        }
        if (formData.emergencyContactRelationship.trim().length < 2) {
          nextErrors.emergencyContactRelationship = 'Indica el vínculo';
        }
        if (formData.emergencyContactPhone.trim().length < 6) {
          nextErrors.emergencyContactPhone = 'Ingresa un teléfono válido';
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goToNextStep = () => {
    if (!validateStep(currentStep)) {
      return;
    }

    setCurrentStep((prev) => Math.min(prev + 1, 2) as OnboardingStep);
  };

  const goToPreviousStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0) as OnboardingStep);
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) {
      return;
    }

    setIsSubmitting(true);

    const basePayload: CreateProfileDto = {
      name: fullName,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      type: formData.type,
      avatar: formData.avatar || undefined,
      documentType: formData.documentType,
      documentNumber: formData.documentNumber.trim(),
      birthDate: formatBirthDate(
        formData.birthYear,
        formData.birthMonth,
        formData.birthDay,
      ),
      gender: formData.gender || undefined,
      emergencyContactName: formData.emergencyContactName.trim() || undefined,
      emergencyContactRelationship:
        formData.emergencyContactRelationship.trim() || undefined,
      emergencyContactPhone: formData.emergencyContactPhone.trim() || undefined,
      emergencyContactStatus: hasEmergencyContactData(formData)
        ? 'completed'
        : 'pending',
      medicalCertificateStatus: pendingCertificateAsset
        ? 'pending'
        : existingProfile?.medicalCertificateStatus || 'pending',
      medicalCertificatePath: undefined,
      medicalCertificateUrl: undefined,
      medicalCertificateOriginalName: undefined,
      medicalCertificateMimeType: undefined,
      medicalCertificateUploadedAt: undefined,
    };

    try {
      let profile: ProfileSerializer;

      if (isEditMode) {
        profile = await updateProfileMutation.mutateAsync({
          data: basePayload,
        });
      } else {
        profile = await createProfileMutation.mutateAsync({
          data: basePayload,
        });
      }

      persistProfileInCache(profile);

      if (pendingCertificateAsset) {
        setIsUploadingCertificate(true);
        const uploadFile = await createUploadFile(pendingCertificateAsset);
        const certificateResponse =
          await uploadMedicalCertificateMutation.mutateAsync({
            data: { file: uploadFile },
          });
        profile = certificateResponse.profile;
        persistProfileInCache(profile);
      }

      if (isEditMode) {
        onClose?.();
      } else {
        router.replace((safeRedirect ?? '/(tabs)/home') as any);
      }
    } catch {
      Alert.alert(
        'Error',
        isEditMode
          ? 'No se pudo actualizar tu perfil. Intenta de nuevo.'
          : 'No se pudo completar tu perfil. Intenta de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
      setIsUploadingCertificate(false);
    }
  };

  const handleSignOut = async () => {
    if (Platform.OS === 'web') {
      await signOut();
      router.replace('/landing');
      return;
    }

    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          onPress: async () => {
            await signOut();
            router.replace('/landing');
          },
          style: 'destructive',
        },
      ],
    );
  };

  const renderStepIndicator = () => (
    <View style={styles.stepsContainer}>
      {stepLabels.map((label, index) => {
        const isActive = currentStep === index;
        const isDone = currentStep > index;

        return (
          <View key={label} style={styles.stepItem}>
            <View
              style={[
                styles.stepCircle,
                isActive && styles.stepCircleActive,
                isDone && styles.stepCircleDone,
              ]}
            >
              <Text
                variant="caption"
                color={isActive || isDone ? 'primary' : 'muted'}
              >
                {index + 1}
              </Text>
            </View>
            <Text
              variant="caption"
              color={isActive ? 'inverse' : 'muted'}
              style={styles.stepLabel}
            >
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );

  const renderIdentityStep = () => (
    <>
      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          Foto de perfil
        </Text>

        <TouchableOpacity
          style={styles.avatarContainer}
          onPress={handleImagePicker}
          disabled={isUploadingAvatar}
        >
          {isUploadingAvatar ? (
            <View style={styles.avatarPlaceholder}>
              <ActivityIndicator size="large" color={colors.primary[500]} />
              <Text
                variant="caption"
                color="inverse"
                style={styles.uploadingText}
              >
                Subiendo...
              </Text>
            </View>
          ) : selectedImage ? (
            <Image source={{ uri: selectedImage }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="camera" size={32} color={colors.neutral[400]} />
              <Text variant="caption" color="inverse" style={styles.avatarText}>
                Toca para agregar foto
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          ¿Cómo te llamás?
        </Text>

        <TextInput
          label="Nombre"
          value={formData.firstName}
          onChangeText={(text) => updateFormField('firstName', text)}
          error={errors.firstName}
          autoCapitalize="words"
          autoCorrect={false}
          editable={!isMutating}
        />
        <TextInput
          label="Apellido"
          value={formData.lastName}
          onChangeText={(text) => updateFormField('lastName', text)}
          error={errors.lastName}
          autoCapitalize="words"
          autoCorrect={false}
          editable={!isMutating}
        />
      </View>

      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          ¿Qué te interesa hacer?
        </Text>

        <View style={styles.typeContainer}>
          {profileTypes.map((type) => (
            <TouchableOpacity
              key={type.value}
              style={[
                styles.typeOption,
                formData.type === type.value && styles.typeOptionSelected,
              ]}
              onPress={() => updateFormField('type', type.value)}
            >
              <View style={styles.typeIconContainer}>
                <Ionicons
                  name={type.icon}
                  size={24}
                  color={
                    formData.type === type.value
                      ? colors.primary[500]
                      : colors.neutral[400]
                  }
                />
              </View>
              <View style={styles.typeTextContainer}>
                <Text
                  variant="body1"
                  color={formData.type === type.value ? 'brand' : 'inverse'}
                >
                  {type.label}
                </Text>
                <Text
                  variant="caption"
                  color={formData.type === type.value ? 'brand' : 'muted'}
                >
                  {type.description}
                </Text>
              </View>
              {formData.type === type.value ? (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={colors.primary[500]}
                />
              ) : null}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </>
  );

  const renderPersonalInfoStep = () => (
    <>
      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          Datos de inscripción
        </Text>

        <TextInput
          label="Email"
          value={formData.email}
          editable={false}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          label="Repetir email"
          value={formData.confirmEmail}
          onChangeText={(text) => updateFormField('confirmEmail', text)}
          error={errors.confirmEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          editable={!isMutating}
        />

        <Text variant="body2" color="inverse" style={styles.inlineLabel}>
          Documento de identidad
        </Text>
        <View style={styles.chipRow}>
          {documentTypeOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.chip,
                formData.documentType === option.value && styles.chipSelected,
              ]}
              onPress={() => updateFormField('documentType', option.value)}
            >
              <Text
                variant="body2"
                color={
                  formData.documentType === option.value ? 'primary' : 'muted'
                }
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.documentType ? (
          <Text variant="caption" color="error" style={styles.errorText}>
            {errors.documentType}
          </Text>
        ) : null}

        <TextInput
          label="Número de documento"
          value={formData.documentNumber}
          onChangeText={(text) => updateFormField('documentNumber', text)}
          error={errors.documentNumber}
          keyboardType="numeric"
          editable={!isMutating}
        />

        <Text variant="body2" color="inverse" style={styles.inlineLabel}>
          Fecha de nacimiento
        </Text>
        <View style={styles.inlineInputs}>
          <View style={styles.inlineInput}>
            <TextInput
              label="Día"
              value={formData.birthDay}
              onChangeText={(text) =>
                updateFormField(
                  'birthDay',
                  text.replace(/[^0-9]/g, '').slice(0, 2),
                )
              }
              keyboardType="numeric"
              editable={!isMutating}
            />
          </View>
          <View style={styles.inlineInput}>
            <TextInput
              label="Mes"
              value={formData.birthMonth}
              onChangeText={(text) =>
                updateFormField(
                  'birthMonth',
                  text.replace(/[^0-9]/g, '').slice(0, 2),
                )
              }
              keyboardType="numeric"
              editable={!isMutating}
            />
          </View>
          <View style={styles.inlineInput}>
            <TextInput
              label="Año"
              value={formData.birthYear}
              onChangeText={(text) =>
                updateFormField(
                  'birthYear',
                  text.replace(/[^0-9]/g, '').slice(0, 4),
                )
              }
              keyboardType="numeric"
              editable={!isMutating}
            />
          </View>
        </View>
        {errors.birthDate ? (
          <Text variant="caption" color="error" style={styles.errorText}>
            {errors.birthDate}
          </Text>
        ) : null}

        <Text variant="body2" color="inverse" style={styles.inlineLabel}>
          Género
        </Text>
        <View style={styles.chipRow}>
          {genderOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.chip,
                formData.gender === option.value && styles.chipSelected,
              ]}
              onPress={() => updateFormField('gender', option.value)}
            >
              <Text
                variant="body2"
                color={formData.gender === option.value ? 'primary' : 'muted'}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.gender ? (
          <Text variant="caption" color="error" style={styles.errorText}>
            {errors.gender}
          </Text>
        ) : null}
      </View>
    </>
  );

  const renderSafetyStep = () => (
    <>
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text variant="h2" color="inverse" style={styles.sectionTitle}>
              Seguridad
            </Text>
            <Text
              variant="body2"
              color="muted"
              style={styles.sectionDescription}
            >
              Este paso es opcional. Podés completarlo ahora o más adelante.
            </Text>
          </View>
          <TouchableOpacity onPress={clearSafetyStep} disabled={isMutating}>
            <Text variant="button1" color="brand">
              Omitir por ahora
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          label="Nombre del contacto de emergencia"
          value={formData.emergencyContactName}
          onChangeText={(text) => updateFormField('emergencyContactName', text)}
          error={errors.emergencyContactName}
          autoCapitalize="words"
          editable={!isMutating}
        />
        <TextInput
          label="Vínculo"
          value={formData.emergencyContactRelationship}
          onChangeText={(text) =>
            updateFormField('emergencyContactRelationship', text)
          }
          error={errors.emergencyContactRelationship}
          autoCapitalize="words"
          editable={!isMutating}
        />
        <TextInput
          label="Teléfono"
          value={formData.emergencyContactPhone}
          onChangeText={(text) =>
            updateFormField('emergencyContactPhone', text)
          }
          error={errors.emergencyContactPhone}
          keyboardType="phone-pad"
          editable={!isMutating}
        />
      </View>

      <View style={styles.section}>
        <Text variant="h2" color="inverse" style={styles.sectionTitle}>
          Certificado médico
        </Text>
        <Text variant="body2" color="muted" style={styles.sectionDescription}>
          Subí el certificado que habilita actividades de riesgo. Aceptamos PDF,
          JPG, PNG o WebP.
        </Text>

        <TouchableOpacity
          style={styles.uploadCard}
          onPress={handleCertificatePicker}
          disabled={isMutating}
        >
          <Ionicons
            name="document-attach"
            size={24}
            color={colors.primary[500]}
          />
          <View style={styles.uploadTextContainer}>
            <Text variant="body1" color="inverse">
              {selectedCertificate?.name || 'Seleccionar certificado'}
            </Text>
            <Text variant="caption" color="muted">
              {pendingCertificateAsset
                ? 'Se cargará al guardar'
                : selectedCertificate?.name
                  ? 'Archivo guardado'
                  : 'Máximo 10MB'}
            </Text>
          </View>
        </TouchableOpacity>
        {errors.medicalCertificate ? (
          <Text variant="caption" color="error" style={styles.errorText}>
            {errors.medicalCertificate}
          </Text>
        ) : null}
      </View>
    </>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          {isEditMode ? (
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.neutral[400]} />
            </TouchableOpacity>
          ) : null}

          <Text variant="h1" color="inverse" style={styles.title}>
            {isEditMode ? 'Editar Perfil' : 'Completa tu perfil'}
          </Text>
          <Text variant="body1" color="inverse" style={styles.subtitle}>
            {isEditMode
              ? 'Actualiza tu información personal y de seguridad.'
              : 'Necesitamos unos datos más para que puedas usar Pulse.'}
          </Text>
        </View>

        {renderStepIndicator()}

        {currentStep === 0 ? renderIdentityStep() : null}
        {currentStep === 1 ? renderPersonalInfoStep() : null}
        {currentStep === 2 ? renderSafetyStep() : null}

        <View style={styles.actions}>
          {currentStep > 0 ? (
            <TouchableOpacity
              style={[
                styles.secondaryButton,
                isMutating && styles.buttonDisabled,
              ]}
              onPress={goToPreviousStep}
              disabled={isMutating}
            >
              <Text variant="button1" color="inverse">
                Volver
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.actionSpacer} />
          )}

          <TouchableOpacity
            style={[styles.primaryButton, isMutating && styles.buttonDisabled]}
            onPress={currentStep === 2 ? handleSubmit : goToNextStep}
            disabled={isMutating}
          >
            {isMutating ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.neutral[900]} />
                <Text variant="button1" color="primary">
                  {currentStep === 2 ? 'Guardando...' : 'Continuando...'}
                </Text>
              </View>
            ) : (
              <Text variant="button1" color="primary">
                {currentStep === 2
                  ? isEditMode
                    ? 'Guardar cambios'
                    : 'Finalizar'
                  : 'Continuar'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {!isEditMode ? (
          <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
            <Text variant="button1" color="inverse">
              Cerrar sesión
            </Text>
          </TouchableOpacity>
        ) : null}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[6],
  },
  header: {
    paddingTop: spacing[8],
    paddingBottom: spacing[5],
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: spacing[8],
    right: 0,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  subtitle: {
    textAlign: 'center',
    color: colors.neutral[300],
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing[2],
    marginBottom: spacing[6],
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing[2],
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutral[800],
    borderWidth: 1,
    borderColor: colors.neutral[700],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[400],
  },
  stepCircleDone: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[500],
  },
  stepLabel: {
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing[6],
    padding: spacing[5],
    backgroundColor: colors.neutral[900],
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  sectionTitle: {
    marginBottom: spacing[2],
  },
  sectionDescription: {
    lineHeight: 20,
  },
  avatarContainer: {
    alignSelf: 'center',
    marginTop: spacing[2],
  },
  avatar: {
    width: 128,
    height: 128,
    borderRadius: 64,
  },
  avatarPlaceholder: {
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: colors.neutral[800],
    borderWidth: 1,
    borderColor: colors.neutral[700],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[3],
  },
  avatarText: {
    marginTop: spacing[2],
    textAlign: 'center',
  },
  uploadingText: {
    marginTop: spacing[2],
  },
  typeContainer: {
    gap: spacing[3],
    marginTop: spacing[2],
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.neutral[700],
    backgroundColor: colors.neutral[800],
    gap: spacing[3],
  },
  typeOptionSelected: {
    borderColor: colors.primary[500],
    backgroundColor: colors.neutral[700],
  },
  typeIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral[900],
  },
  typeTextContainer: {
    flex: 1,
    gap: spacing[1],
  },
  inlineLabel: {
    marginBottom: spacing[2],
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  chip: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.neutral[700],
    backgroundColor: colors.neutral[800],
  },
  chipSelected: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[500],
  },
  inlineInputs: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  inlineInput: {
    flex: 1,
  },
  errorText: {
    marginTop: -spacing[2],
    marginBottom: spacing[4],
  },
  uploadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    borderWidth: 1,
    borderColor: colors.neutral[700],
    borderRadius: 16,
    backgroundColor: colors.neutral[800],
    padding: spacing[4],
  },
  uploadTextContainer: {
    flex: 1,
    gap: spacing[1],
  },
  actions: {
    flexDirection: 'row',
    gap: spacing[3],
    marginTop: spacing[2],
  },
  actionSpacer: {
    flex: 1,
  },
  primaryButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  secondaryButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.neutral[700],
    backgroundColor: colors.neutral[900],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  logoutButton: {
    marginTop: spacing[5],
    alignItems: 'center',
    paddingVertical: spacing[4],
  },
  bottomPadding: {
    height: spacing[8],
  },
});
