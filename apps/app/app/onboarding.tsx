import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { colors, spacing, Text, TextInput } from '../design-system';
import { profileControllerCreate } from '@pulse/api-client/react';
import { useAuth } from '../contexts/AuthContext';
import { useMutation } from '@tanstack/react-query';

interface OnboardingFormData {
  name: string;
  type: any;
  avatar?: string;
}

interface OnboardingScreenProps {
  isEditMode?: boolean;
  existingProfile?: any;
  onClose?: () => void;
}

interface FormErrors {
  name?: string;
}

const profileTypes = [
  {
    value: 'customer',
    label: 'Participante',
    description: 'Quiero participar en actividades',
    icon: 'person' as const,
  },
  {
    value: 'ambassador',
    label: 'Embajador',
    description: 'Quiero promocionar actividades',
    icon: 'megaphone' as const,
  },
];

export default function OnboardingScreen({
  isEditMode = false,
  existingProfile = null,
  onClose,
}: OnboardingScreenProps = {}) {
  const { signOut, session } = useAuth();
  const insets = useSafeAreaInsets();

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

  const createProfileMutation = useMutation({
    mutationFn: (data: any) => profileControllerCreate(data),
  });

  const handleImagePicker = async () => {
    try {
      // Request permissions
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permisos requeridos',
          'Necesitamos acceso a tu galería para seleccionar una foto de perfil.',
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1], // Square aspect ratio
        quality: 0.8,
        base64: false,
      });
      console.log('🚀 ~ handleImagePicker ~ result:', result);

      if (!result.canceled && result.assets[0]) {
        console.log(
          '🚀 ~ handleImagePicker ~ result.assets[0]:',
          result.assets[0],
        );
        const asset = result.assets[0];
        setSelectedImage(asset.uri);

        // Upload image immediately
        try {
          setIsUploading(true);

          // Create FormData for React Native
          const formData = new FormData();
          formData.append('file', {
            uri: asset.uri,
            type: asset.mimeType || 'image/jpeg',
            name: asset.fileName || 'avatar.jpg',
          } as any);

          // Use fetch directly instead of the generated client for file uploads
          const headers: Record<string, string> = {};

          // Add authorization header if we have a session
          if (session?.access_token) {
            headers['Authorization'] = `Bearer ${session.access_token}`;
          }

          const uploadResponse = await fetch(
            `${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/uploads/image`,
            {
              method: 'POST',
              body: formData,
              headers,
            },
          );

          if (!uploadResponse.ok) {
            throw new Error(`Upload failed: ${uploadResponse.status}`);
          }

          const uploadResult = await uploadResponse.json();

          setFormData((prev) => ({
            ...prev,
            avatar: uploadResult.publicUrl || '',
          }));
        } catch (error) {
          console.error('Image upload error:', error);
          Alert.alert(
            'Error',
            'No se pudo subir la imagen. Inténtalo de nuevo.',
          );
          setSelectedImage(null);
        } finally {
          setIsUploading(false);
        }
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'No se pudo abrir el selector de imágenes.');
    }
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

    try {
      setIsSubmitting(true);

      const profileData = {
        name: formData.name.trim(),
        type: formData.type,
        avatar: formData.avatar,
      };

      if (isEditMode) {
        // TODO: Add update profile API call here
        console.log('Update profile:', profileData);
        onClose?.();
      } else {
        await createProfileMutation.mutateAsync(profileData);
        // Redirect to home after successful profile creation
        // router.replace('/(tabs)/home');
      }
    } catch (error) {
      console.error('Profile creation error:', error);
      Alert.alert(
        'Error',
        'No se pudo crear tu perfil. Por favor inténtalo de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar sesión', onPress: signOut, style: 'destructive' },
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
          ) : (
            <TouchableOpacity
              style={styles.signOutButton}
              onPress={handleSignOut}
            >
              <Ionicons
                name="log-out-outline"
                size={24}
                color={colors.neutral[400]}
              />
            </TouchableOpacity>
          )}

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
            (!formData.name.trim() ||
              formData.name.trim().length < 2 ||
              isSubmitting ||
              isUploading) &&
              styles.continueButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={
            !formData.name.trim() ||
            formData.name.trim().length < 2 ||
            isSubmitting ||
            isUploading
          }
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={colors.neutral[900]} />
          ) : (
            <Text variant="button1" color="inverse">
              {isEditMode ? 'Guardar Cambios' : 'Continuar'}
            </Text>
          )}
        </TouchableOpacity>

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
    backgroundColor: colors.neutral[700],
  },
  bottomPadding: {
    height: spacing[8], // 32px
  },
});
