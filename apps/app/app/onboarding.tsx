import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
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
  useUploadsControllerUploadDocument,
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

interface SelectOption<T extends string> {
  value: T;
  label: string;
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

const monthOptions = [
  { value: '01', label: 'Enero' },
  { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Mayo' },
  { value: '06', label: 'Junio' },
  { value: '07', label: 'Julio' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
] as const satisfies readonly SelectOption<string>[];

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

const getDaysInMonth = (year: string, month: string) => {
  const normalizedYear = Number(year || new Date().getFullYear());
  const normalizedMonth = Number(month);

  if (!normalizedMonth || normalizedMonth < 1 || normalizedMonth > 12) {
    return 31;
  }

  return new Date(normalizedYear, normalizedMonth, 0).getDate();
};

const getOptionLabel = <T extends string>(
  options: readonly SelectOption<T>[],
  value?: T | null,
) => options.find((option) => option.value === value)?.label ?? '';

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

function SelectField<T extends string>({
  label,
  value,
  placeholder,
  options,
  error,
  disabled = false,
  onSelect,
}: {
  label: string;
  value?: T | null;
  placeholder: string;
  options: readonly SelectOption<T>[];
  error?: string;
  disabled?: boolean;
  onSelect: (value: T) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedLabel = getOptionLabel(options, value);

  return (
    <View style={styles.selectFieldContainer}>
      <Text variant="body2" color="inverse" style={styles.selectLabel}>
        {label}
      </Text>
      <TouchableOpacity
        style={[
          styles.selectTrigger,
          error && styles.selectTriggerError,
          disabled && styles.buttonDisabled,
        ]}
        onPress={() => setIsOpen(true)}
        disabled={disabled}
      >
        <Text variant="body1" color={selectedLabel ? 'inverse' : 'muted'}>
          {selectedLabel || placeholder}
        </Text>
        <Ionicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.neutral[400]}
        />
      </TouchableOpacity>
      {error ? (
        <Text variant="caption" color="error" style={styles.selectError}>
          {error}
        </Text>
      ) : null}

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setIsOpen(false)}>
          <Pressable
            style={styles.modalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text variant="h2" color="inverse">
                {label}
              </Text>
              <TouchableOpacity onPress={() => setIsOpen(false)}>
                <Ionicons name="close" size={20} color={colors.neutral[300]} />
              </TouchableOpacity>
            </View>
            <ScrollView
              style={styles.modalOptionsScroll}
              contentContainerStyle={styles.modalOptionsContent}
              showsVerticalScrollIndicator={false}
            >
              {options.map((option) => {
                const isSelected = option.value === value;

                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.modalOption,
                      isSelected && styles.modalOptionSelected,
                    ]}
                    onPress={() => {
                      onSelect(option.value);
                      setIsOpen(false);
                    }}
                  >
                    <Text
                      variant="body1"
                      color={isSelected ? 'primary' : 'inverse'}
                    >
                      {option.label}
                    </Text>
                    {isSelected ? (
                      <Ionicons
                        name="checkmark"
                        size={18}
                        color={colors.primary[500]}
                      />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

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
  const uploadDocumentMutation = useUploadsControllerUploadDocument();

  const shouldShowEmailFields = false;
  const currentYear = new Date().getFullYear();
  const birthYearOptions = useMemo(
    () =>
      Array.from({ length: 100 }, (_, index) => {
        const year = String(currentYear - index);
        return { value: year, label: year };
      }),
    [currentYear],
  );
  const birthDayOptions = useMemo(() => {
    const totalDays = getDaysInMonth(formData.birthYear, formData.birthMonth);

    return Array.from({ length: totalDays }, (_, index) => {
      const day = String(index + 1).padStart(2, '0');
      return { value: day, label: day };
    });
  }, [formData.birthMonth, formData.birthYear]);
  const isMutating =
    isSubmitting ||
    createProfileMutation.isPending ||
    updateProfileMutation.isPending ||
    isUploadingAvatar ||
    isUploadingCertificate ||
    uploadDocumentMutation.isPending;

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

  const handleBirthMonthChange = (value: string) => {
    const maxDay = getDaysInMonth(formData.birthYear, value);
    const nextDay =
      formData.birthDay && Number(formData.birthDay) > maxDay
        ? String(maxDay).padStart(2, '0')
        : formData.birthDay;

    setFormData((prev) => ({
      ...prev,
      birthMonth: value,
      birthDay: nextDay,
    }));
    if (errors.birthDate) {
      setErrors((prev) => ({ ...prev, birthDate: undefined }));
    }
  };

  const handleBirthYearChange = (value: string) => {
    const maxDay = getDaysInMonth(value, formData.birthMonth);
    const nextDay =
      formData.birthDay && Number(formData.birthDay) > maxDay
        ? String(maxDay).padStart(2, '0')
        : formData.birthDay;

    setFormData((prev) => ({
      ...prev,
      birthYear: value,
      birthDay: nextDay,
    }));
    if (errors.birthDate) {
      setErrors((prev) => ({ ...prev, birthDate: undefined }));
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

  const buildClearedSafetyFormData = (
    currentFormData: OnboardingFormData,
  ): OnboardingFormData => ({
    ...currentFormData,
    emergencyContactName: '',
    emergencyContactRelationship: '',
    emergencyContactPhone: '',
  });

  const validateStep = (
    step: OnboardingStep,
    stepFormData: OnboardingFormData = formData,
  ) => {
    const nextErrors: FormErrors = {};

    if (step === 0) {
      if (stepFormData.firstName.trim().length < 2) {
        nextErrors.firstName = 'El nombre debe tener al menos 2 caracteres';
      }
      if (stepFormData.lastName.trim().length < 2) {
        nextErrors.lastName = 'El apellido debe tener al menos 2 caracteres';
      }
    }

    if (step === 1) {
      if (shouldShowEmailFields) {
        if (!stepFormData.email.trim()) {
          nextErrors.confirmEmail = 'El email es requerido';
        } else if (
          stepFormData.email.trim().toLowerCase() !==
          stepFormData.confirmEmail.trim().toLowerCase()
        ) {
          nextErrors.confirmEmail = 'Los emails no coinciden';
        }
      }

      if (!stepFormData.documentType) {
        nextErrors.documentType = 'Selecciona un tipo de documento';
      }

      if (stepFormData.documentNumber.trim().length < 5) {
        nextErrors.documentNumber = 'Ingresa un número de documento válido';
      }

      if (
        !isValidBirthDate(
          stepFormData.birthYear,
          stepFormData.birthMonth,
          stepFormData.birthDay,
        )
      ) {
        nextErrors.birthDate = 'Ingresa una fecha de nacimiento válida';
      }

      if (!stepFormData.gender) {
        nextErrors.gender = 'Selecciona un género';
      }
    }

    if (step === 2) {
      const emergencyStarted = hasEmergencyContactData(stepFormData);

      if (emergencyStarted) {
        if (stepFormData.emergencyContactName.trim().length < 2) {
          nextErrors.emergencyContactName =
            'Ingresa el nombre del contacto de emergencia';
        }
        if (stepFormData.emergencyContactRelationship.trim().length < 2) {
          nextErrors.emergencyContactRelationship = 'Indica el vínculo';
        }
        if (stepFormData.emergencyContactPhone.trim().length < 6) {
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

  const submitProfile = async ({
    submitFormData = formData,
    submitCertificateAsset = pendingCertificateAsset,
    hasSelectedCertificate = Boolean(selectedCertificate?.uri),
    preserveExistingCertificate = true,
  }: {
    submitFormData?: OnboardingFormData;
    submitCertificateAsset?: CertificateFileState | null;
    hasSelectedCertificate?: boolean;
    preserveExistingCertificate?: boolean;
  } = {}) => {
    if (!validateStep(2, submitFormData)) {
      return;
    }

    setIsSubmitting(true);

    let uploadedMedicalCertificateUrl: string | undefined;
    let uploadedMedicalCertificateOriginalName: string | undefined;
    let uploadedMedicalCertificateMimeType: string | undefined;
    let uploadedMedicalCertificateUploadedAt: string | undefined;

    try {
      if (submitCertificateAsset) {
        setIsUploadingCertificate(true);
        const uploadFile = await createUploadFile(submitCertificateAsset);
        const uploadResult = await uploadDocumentMutation.mutateAsync({
          data: { file: uploadFile },
        });

        uploadedMedicalCertificateUrl =
          uploadResult.publicUrl || uploadResult.path || undefined;
        uploadedMedicalCertificateOriginalName =
          submitCertificateAsset.name || undefined;
        uploadedMedicalCertificateMimeType =
          submitCertificateAsset.mimeType || undefined;
        uploadedMedicalCertificateUploadedAt = new Date().toISOString();
      }

      const submitFullName = getFullName(
        submitFormData.firstName,
        submitFormData.lastName,
      );
      const existingMedicalCertificatePath = preserveExistingCertificate
        ? readString(existingProfile?.medicalCertificatePath) || undefined
        : undefined;
      const existingMedicalCertificateUrl = preserveExistingCertificate
        ? readString(existingProfile?.medicalCertificateUrl) || undefined
        : undefined;
      const existingMedicalCertificateOriginalName = preserveExistingCertificate
        ? readString(existingProfile?.medicalCertificateOriginalName) ||
          undefined
        : undefined;
      const existingMedicalCertificateMimeType = preserveExistingCertificate
        ? readString(existingProfile?.medicalCertificateMimeType) || undefined
        : undefined;
      const existingMedicalCertificateUploadedAt = preserveExistingCertificate
        ? readString(existingProfile?.medicalCertificateUploadedAt) || undefined
        : undefined;
      const basePayload: CreateProfileDto = {
        name: submitFullName,
        firstName: submitFormData.firstName.trim(),
        lastName: submitFormData.lastName.trim(),
        type: submitFormData.type,
        avatar: submitFormData.avatar || undefined,
        documentType: submitFormData.documentType,
        documentNumber: submitFormData.documentNumber.trim(),
        birthDate: formatBirthDate(
          submitFormData.birthYear,
          submitFormData.birthMonth,
          submitFormData.birthDay,
        ),
        gender: submitFormData.gender || undefined,
        emergencyContactName:
          submitFormData.emergencyContactName.trim() || undefined,
        emergencyContactRelationship:
          submitFormData.emergencyContactRelationship.trim() || undefined,
        emergencyContactPhone:
          submitFormData.emergencyContactPhone.trim() || undefined,
        emergencyContactStatus: hasEmergencyContactData(submitFormData)
          ? 'completed'
          : 'pending',
        medicalCertificateStatus:
          uploadedMedicalCertificateUrl ||
          hasSelectedCertificate ||
          existingMedicalCertificateUrl ||
          existingMedicalCertificatePath
            ? 'completed'
            : preserveExistingCertificate
              ? existingProfile?.medicalCertificateStatus || 'pending'
              : 'pending',
        medicalCertificatePath:
          uploadedMedicalCertificateUrl ||
          existingMedicalCertificatePath ||
          undefined,
        medicalCertificateUrl:
          uploadedMedicalCertificateUrl ||
          existingMedicalCertificateUrl ||
          undefined,
        medicalCertificateOriginalName:
          uploadedMedicalCertificateOriginalName ||
          existingMedicalCertificateOriginalName ||
          undefined,
        medicalCertificateMimeType:
          uploadedMedicalCertificateMimeType ||
          existingMedicalCertificateMimeType ||
          undefined,
        medicalCertificateUploadedAt:
          uploadedMedicalCertificateUploadedAt ||
          existingMedicalCertificateUploadedAt ||
          undefined,
      };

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

  const handleSubmit = async () => {
    await submitProfile();
  };

  const handleSkipSafetyStep = async () => {
    const clearedSafetyFormData = buildClearedSafetyFormData(formData);

    setFormData(clearedSafetyFormData);
    setSelectedCertificate(null);
    setPendingCertificateAsset(null);
    setErrors((prev) => ({
      ...prev,
      emergencyContactName: undefined,
      emergencyContactRelationship: undefined,
      emergencyContactPhone: undefined,
      medicalCertificate: undefined,
    }));

    await submitProfile({
      submitFormData: clearedSafetyFormData,
      submitCertificateAsset: null,
      hasSelectedCertificate: false,
      preserveExistingCertificate: false,
    });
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

        {shouldShowEmailFields ? (
          <>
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
          </>
        ) : null}

        <SelectField
          label="Documento de identidad"
          value={formData.documentType}
          placeholder="Selecciona un tipo"
          options={documentTypeOptions}
          error={errors.documentType}
          disabled={isMutating}
          onSelect={(value) => updateFormField('documentType', value)}
        />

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
        <View style={styles.birthDateRow}>
          <View style={styles.birthDateColumn}>
            <SelectField
              label="Día"
              value={formData.birthDay}
              placeholder="Día"
              options={birthDayOptions}
              disabled={isMutating}
              onSelect={(value) => updateFormField('birthDay', value)}
            />
          </View>
          <View style={styles.birthDateColumnWide}>
            <SelectField
              label="Mes"
              value={formData.birthMonth}
              placeholder="Mes"
              options={monthOptions}
              disabled={isMutating}
              onSelect={handleBirthMonthChange}
            />
          </View>
          <View style={styles.birthDateColumn}>
            <SelectField
              label="Año"
              value={formData.birthYear}
              placeholder="Año"
              options={birthYearOptions}
              disabled={isMutating}
              onSelect={handleBirthYearChange}
            />
          </View>
        </View>
        {errors.birthDate ? (
          <Text variant="caption" color="error" style={styles.errorText}>
            {errors.birthDate}
          </Text>
        ) : null}

        <SelectField
          label="Género"
          value={formData.gender}
          placeholder="Selecciona una opción"
          options={genderOptions}
          error={errors.gender}
          disabled={isMutating}
          onSelect={(value) => updateFormField('gender', value)}
        />
      </View>
    </>
  );

  const renderSafetyStep = () => (
    <>
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionHeaderContent}>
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
        </View>
        {!isEditMode ? (
          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkipSafetyStep}
            disabled={isMutating}
          >
            <Text variant="button1" color="brand">
              Omitir por ahora
            </Text>
          </TouchableOpacity>
        ) : null}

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
    minWidth: 0,
  },
  sectionHeaderContent: {
    minWidth: 0,
  },
  skipButton: {
    alignSelf: 'flex-start',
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
  selectFieldContainer: {
    marginBottom: spacing[4],
  },
  selectLabel: {
    marginBottom: spacing[1],
  },
  selectTrigger: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.neutral[700],
    backgroundColor: colors.neutral[800],
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  selectTriggerError: {
    borderColor: colors.error[500],
  },
  selectError: {
    marginTop: spacing[1],
  },
  birthDateRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  birthDateColumn: {
    flex: 1,
  },
  birthDateColumnWide: {
    flex: 1.4,
  },
  errorText: {
    marginTop: -spacing[2],
    marginBottom: spacing[4],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    padding: spacing[5],
  },
  modalCard: {
    maxHeight: '70%',
    borderRadius: 20,
    backgroundColor: colors.neutral[900],
    borderWidth: 1,
    borderColor: colors.neutral[800],
    padding: spacing[4],
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    marginBottom: spacing[3],
  },
  modalOptionsScroll: {
    flexGrow: 0,
  },
  modalOptionsContent: {
    gap: spacing[2],
  },
  modalOption: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.neutral[800],
    backgroundColor: colors.neutral[800],
    paddingHorizontal: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalOptionSelected: {
    borderColor: colors.primary[500],
    backgroundColor: colors.neutral[800],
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
