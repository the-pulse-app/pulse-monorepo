import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, Text, TextInput } from '../design-system';
import {
  getProfileControllerGetMyProfileQueryKey,
  useProfileControllerCreate,
  useProfileControllerUpdateMyProfile,
  useUploadsControllerUploadImage,
} from '@pulse/api-client/react';
import type { CreateProfileDto, CreateProfileDtoType } from '@pulse/api-client';
import { useAuth } from '../contexts/AuthContext';
import { useQueryClient } from '@tanstack/react-query';

interface OnboardingFormData {
  name: string;
  type: CreateProfileDtoType;
  avatar?: string;
}

interface UserProfile {
  id?: string;
  name?: string;
  type?: CreateProfileDtoType;
  avatar?: string;
}

interface OnboardingScreenProps {
  isEditMode?: boolean;
  existingProfile?: UserProfile | null;
  onClose?: () => void;
}

interface FormErrors {
  name?: string;
}

const profileTypes = [
  {
    value: 'customer' as const,
    label: 'Participante',
    description: 'Quiero participar en actividades',
    icon: 'person' as const,
  },
] satisfies {
  value: CreateProfileDtoType;
  label: string;
  description: string;
  icon: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap;
}[];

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
  const { signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<OnboardingFormData>({
    name: existingProfile?.name || '',
    type: existingProfile?.type || 'customer',
    avatar: existingProfile?.avatar || '',
  });
  const [selectedImage, setSelectedImage] = useState<string | null>(
    existingProfile?.avatar || null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const createProfileMutation = useProfileControllerCreate({
    mutation: {
      onSuccess: (profile) => {
        queryClient.setQueryData(
          getProfileControllerGetMyProfileQueryKey(),
          profile,
        );
        queryClient.invalidateQueries({
          queryKey: getProfileControllerGetMyProfileQueryKey(),
        });
        if (!isEditMode) {
          router.replace((safeRedirect ?? '/(tabs)/home') as any);
        }
      },
    },
  });

  const updateProfileMutation = useProfileControllerUpdateMyProfile({
    mutation: {
      onSuccess: (profile) => {
        queryClient.setQueryData(
          getProfileControllerGetMyProfileQueryKey(),
          profile,
        );
        queryClient.invalidateQueries({
          queryKey: getProfileControllerGetMyProfileQueryKey(),
        });
      },
    },
  });
  const uploadImageMutation = useUploadsControllerUploadImage();

  const trimmedName = formData.name.trim();
  const isNameValid = trimmedName.length >= 2;
  const isSubmitBusy =
    isSubmitting ||
    createProfileMutation.isPending ||
    updateProfileMutation.isPending;
  const isContinueDisabled = !isNameValid || isUploading || isSubmitBusy;
  const shouldUseDisabledColors = !isNameValid || isUploading;

  const validateImageFile = (
    asset: ImagePicker.ImagePickerAsset,
  ): string | null => {
    const maxSize = 5 * 1024 * 1024;
    if (asset.fileSize && asset.fileSize > maxSize) {
      return 'La imagen es demasiado grande. El tamaño máximo es 5MB.';
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (
      asset.mimeType &&
      !allowedTypes.includes(asset.mimeType.toLowerCase())
    ) {
      return 'Formato de imagen no válido. Usa JPG, PNG o WebP.';
    }

    if (asset.width && asset.height) {
      const maxDimension = 2048;
      if (asset.width > maxDimension || asset.height > maxDimension) {
        return `Las dimensiones de la imagen son demasiado grandes. Máximo ${maxDimension}x${maxDimension} píxeles.`;
      }
    }

    return null;
  };

  const handleImagePicker = async () => {
    if (isUploading) {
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
        aspect: [1, 1], // Square aspect ratio
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];

        const validationError = validateImageFile(asset);
        if (validationError) {
          return;
        }

        setSelectedImage(asset.uri);

        try {
          setIsUploading(true);

          const fileObject: {
            uri: string;
            type: string;
            name: string;
          } = {
            uri: asset.uri,
            type: asset.mimeType || 'image/jpeg',
            name: asset.fileName || `avatar-${Date.now()}.jpg`,
          };

          let uploadFile: Blob;
          if (Platform.OS === 'web') {
            const webFile = (
              asset as ImagePicker.ImagePickerAsset & { file?: File }
            ).file;
            if (webFile) {
              uploadFile = webFile;
            } else {
              const response = await fetch(asset.uri);
              const blob = await response.blob();
              uploadFile = new File([blob], fileObject.name, {
                type: fileObject.type,
              });
            }
          } else {
            uploadFile = fileObject as unknown as Blob;
          }

          const uploadResult = await uploadImageMutation.mutateAsync({
            data: {
              file: uploadFile,
            },
          });

          setFormData((prev) => ({
            ...prev,
            avatar: uploadResult.publicUrl || '',
          }));
        } catch (error) {
          Alert.alert('Error', 'No se pudo subir la imagen. Intenta de nuevo.');
        } finally {
          setIsUploading(false);
        }
      }
    } catch (error) {}
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'El nombre debe tener al menos 2 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    const profileData: CreateProfileDto = {
      name: trimmedName,
      type: formData.type,
      avatar: formData.avatar,
    };

    try {
      if (isEditMode) {
        await updateProfileMutation.mutateAsync({
          data: {
            name: profileData.name,
            avatar: profileData.avatar,
          },
        });
        onClose?.();
      } else {
        await createProfileMutation.mutateAsync({ data: profileData });
      }
    } catch (error) {
      Alert.alert(
        'Error',
        isEditMode
          ? 'No se pudo actualizar tu perfil. Intenta de nuevo.'
          : 'No se pudo crear tu perfil. Intenta de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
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

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          {isEditMode ? (
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.neutral[400]} />
            </TouchableOpacity>
          ) : null}

          <Text variant="h1" color="inverse" style={styles.title}>
            {isEditMode ? 'Editar Perfil' : '¡Bienvenido a Pulse!'}
          </Text>
          <Text variant="body1" color="inverse" style={styles.subtitle}>
            {isEditMode
              ? 'Actualiza tu información de perfil'
              : 'Completa tu perfil para comenzar tu aventura'}
          </Text>
        </View>

        {/* Profile Picture Section */}
        <View style={styles.section}>
          <Text variant="h2" color="inverse" style={styles.sectionTitle}>
            Foto de perfil
          </Text>

          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={handleImagePicker}
            disabled={isUploading}
          >
            {isUploading ? (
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
                <Text
                  variant="caption"
                  color="inverse"
                  style={styles.avatarText}
                >
                  Toca para agregar foto
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Name Section */}
        <View style={styles.section}>
          <Text variant="h2" color="inverse" style={styles.sectionTitle}>
            Tu nombre
          </Text>

          <TextInput
            label="Nombre completo"
            value={formData.name}
            onChangeText={(text) => {
              setFormData((prev) => ({ ...prev, name: text }));
              // Clear error when user starts typing
              if (errors.name) {
                setErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            error={errors.name}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            editable={!isSubmitting && !isUploading}
          />
        </View>

        {/* Profile Type Section */}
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
                onPress={() =>
                  setFormData((prev) => ({ ...prev, type: type.value }))
                }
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
                    style={styles.typeLabel}
                  >
                    {type.label}
                  </Text>
                  <Text
                    variant="caption"
                    color={formData.type === type.value ? 'brand' : 'muted'}
                    style={styles.typeDescription}
                  >
                    {type.description}
                  </Text>
                </View>
                {formData.type === type.value && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.primary[500]}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            shouldUseDisabledColors && styles.continueButtonDisabled,
            isSubmitBusy && styles.continueButtonBusy,
          ]}
          onPress={handleSubmit}
          disabled={isContinueDisabled}
        >
          {isSubmitBusy ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={colors.neutral[900]} />
              <Text
                variant="button1"
                color="primary"
                style={styles.loadingText}
              >
                {isEditMode ? 'Guardando...' : 'Creando perfil...'}
              </Text>
            </View>
          ) : (
            <Text
              variant="button1"
              color={shouldUseDisabledColors ? 'muted' : 'primary'}
            >
              {isEditMode ? 'Guardar Cambios' : 'Continuar'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Logout Button at Bottom */}
        {!isEditMode && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
            <Text variant="button1" color="inverse">
              Cerrar sesión
            </Text>
          </TouchableOpacity>
        )}

        {/* Bottom padding */}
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
    paddingHorizontal: spacing[6], // 24px
  },
  header: {
    paddingTop: spacing[8], // 32px
    paddingBottom: spacing[6], // 24px
    alignItems: 'center',
    position: 'relative',
  },
  signOutButton: {
    position: 'absolute',
    top: spacing[8], // 32px
    right: 0,
    padding: spacing[3], // 12px
  },
  closeButton: {
    position: 'absolute',
    top: spacing[8], // 32px
    right: 0,
    padding: spacing[3], // 12px
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing[3], // 12px
  },
  subtitle: {
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing[8], // 32px
  },
  sectionTitle: {
    marginBottom: spacing[4], // 16px
  },
  avatarContainer: {
    alignSelf: 'center',
    marginBottom: spacing[4], // 16px
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.neutral[800],
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.neutral[800],
    borderWidth: 2,
    borderColor: colors.neutral[700],
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    marginTop: spacing[1], // 4px
    textAlign: 'center',
  },
  uploadingText: {
    marginTop: spacing[1], // 4px
  },
  typeContainer: {
    gap: spacing[3], // 12px
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[800],
    borderRadius: 12,
    padding: spacing[4], // 16px
    borderWidth: 1,
    borderColor: colors.neutral[700],
  },
  typeOptionSelected: {
    borderColor: colors.primary[500],
    backgroundColor: colors.neutral[800], // Use available color instead of primary[950]
  },
  typeIconContainer: {
    marginRight: spacing[4], // 16px
  },
  typeTextContainer: {
    flex: 1,
  },
  typeLabel: {
    marginBottom: spacing[0.5], // 2px
  },
  typeDescription: {
    lineHeight: 16,
  },
  continueButton: {
    backgroundColor: colors.primary[500],
    borderRadius: 12,
    paddingVertical: spacing[4], // 16px
    alignItems: 'center',
    marginTop: spacing[6], // 24px
  },
  continueButtonDisabled: {
    backgroundColor: colors.neutral[800],
    borderWidth: 1,
    borderColor: colors.neutral[700],
  },
  continueButtonBusy: {
    opacity: 0.85,
  },
  bottomPadding: {
    height: spacing[8], // 32px
  },
  logoutButton: {
    backgroundColor: colors.error[600],
    borderRadius: 12,
    paddingVertical: spacing[4], // 16px
    alignItems: 'center',
    marginTop: spacing[4], // 16px
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginLeft: spacing[2], // 8px
  },
});
