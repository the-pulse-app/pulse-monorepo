import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Text, colors, spacing, borderRadius } from '../../design-system';
import { useAuth } from '../../contexts/AuthContext';
import Onboarding from '../onboarding';
import Button from '../../components/ui/Button';
import { router } from 'expo-router';
import { useProfileControllerDeleteUser } from '@pulse/api-client/react';

const readString = (value: unknown) => (typeof value === 'string' ? value : '');

export default function Profile() {
  const { userProfile, signOut } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const deleteUserMutation = useProfileControllerDeleteUser();

  const handleEditPress = () => {
    setShowEditModal(true);
  };

  const handleCloseEdit = () => {
    setShowEditModal(false);
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (confirm('¿Querés cerrar sesión en Pulse?')) {
        performLogout();
      }
    } else {
      setShowLogoutConfirm(true);
    }
  };

  const performLogout = async () => {
    try {
      await signOut();
    } finally {
      router.replace('/(tabs)/home');
    }
  };

  const handleLogoutConfirm = () => {
    setShowLogoutConfirm(false);
    performLogout();
  };

  const handleLogoutCancel = () => {
    setShowLogoutConfirm(false);
  };

  const handleDeleteAccount = () => {
    if (Platform.OS === 'web') {
      if (
        confirm(
          '¿Estás seguro de que querés eliminar tu cuenta? Esta acción no se puede deshacer.',
        )
      ) {
        performDeleteAccount();
      }
    } else {
      setShowDeleteConfirm(true);
    }
  };

  const performDeleteAccount = async () => {
    try {
      await deleteUserMutation.mutateAsync();
      await signOut();
      router.replace('/(tabs)/home');
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  const handleDeleteConfirm = () => {
    setShowDeleteConfirm(false);
    performDeleteAccount();
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
  };

  if (!userProfile) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text variant="body1" color="muted" style={styles.loadingText}>
            Cargando información del perfil...
          </Text>
        </View>
        <View style={styles.logoutContainer}>
          <Button
            title="Cerrar sesión"
            variant="outline"
            size="medium"
            fullWidth
            onPress={handleLogout}
            style={styles.logoutButton}
            textStyle={styles.logoutButtonText}
          />
        </View>
      </View>
    );
  }

  const displayName =
    [readString(userProfile.firstName), readString(userProfile.lastName)]
      .filter(Boolean)
      .join(' ') ||
    readString(userProfile.name) ||
    'Pedro Gomez';
  const birthDate = readString(userProfile.birthDate);
  const formattedBirthDate = birthDate
    ? new Date(birthDate).toLocaleDateString('es-AR')
    : 'Pendiente';
  const formattedGender =
    userProfile.gender === 'male'
      ? 'Hombre'
      : userProfile.gender === 'female'
        ? 'Mujer'
        : userProfile.gender === 'other'
          ? 'Otro'
          : 'Pendiente';
  const formattedDocumentType =
    userProfile.documentType === 'dni'
      ? 'DNI'
      : userProfile.documentType === 'passport'
        ? 'Pasaporte'
        : userProfile.documentType === 'other'
          ? 'Otro'
          : 'Pendiente';
  const safetyStatus =
    userProfile.medicalCertificateStatus === 'completed' ||
    userProfile.emergencyContactStatus === 'completed'
      ? 'Completo'
      : 'Pendiente';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          {/* Edit Button - Top Right */}
          <TouchableOpacity style={styles.editButton} onPress={handleEditPress}>
            <Text variant="body1" color="inverse" style={styles.editButtonText}>
              EDITAR
            </Text>
          </TouchableOpacity>

          {/* Profile Content - Image Left, Name Right */}
          <View style={styles.profileContent}>
            {/* Profile Picture */}
            <View style={styles.avatarContainer}>
              {readString(userProfile.avatar) ? (
                <Image
                  source={{ uri: readString(userProfile.avatar) }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons
                    name="person"
                    size={40}
                    color={colors.neutral[400]}
                  />
                </View>
              )}
            </View>

            {/* Profile Info */}
            <View style={styles.profileInfo}>
              <Text variant="h1" color="inverse" style={styles.name}>
                {displayName}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.menuContainer}>
          <View style={styles.infoCard}>
            <Text variant="body1" color="inverse" style={styles.cardTitle}>
              Datos personales
            </Text>
            <View style={styles.infoRow}>
              <Text variant="body2" color="muted">
                Documento
              </Text>
              <Text variant="body2" color="inverse">
                {formattedDocumentType}{' '}
                {readString(userProfile.documentNumber) || 'Pendiente'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="body2" color="muted">
                Nacimiento
              </Text>
              <Text variant="body2" color="inverse">
                {formattedBirthDate}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="body2" color="muted">
                Género
              </Text>
              <Text variant="body2" color="inverse">
                {formattedGender}
              </Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text variant="body1" color="inverse" style={styles.cardTitle}>
              Seguridad
            </Text>
            <View style={styles.infoRow}>
              <Text variant="body2" color="muted">
                Estado
              </Text>
              <Text variant="body2" color="inverse">
                {safetyStatus}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="body2" color="muted">
                Contacto
              </Text>
              <Text variant="body2" color="inverse">
                {readString(userProfile.emergencyContactName) || 'Pendiente'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="body2" color="muted">
                Certificado
              </Text>
              <Text variant="body2" color="inverse">
                {readString(userProfile.medicalCertificateOriginalName) ||
                  'No cargado'}
              </Text>
            </View>
          </View>
        </View>

        {/* Delete Account Section */}
        <View style={styles.deleteContainer}>
          <TouchableOpacity
            style={[styles.menuItem, styles.deleteMenuItem]}
            onPress={handleDeleteAccount}
          >
            <View style={styles.menuItemLeft}>
              <Ionicons
                name="trash-outline"
                size={24}
                color={colors.error[500]}
              />
              <Text
                variant="body1"
                style={[styles.menuItemText, styles.deleteMenuItemText]}
              >
                Eliminar cuenta
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.error[500]}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.logoutContainer}>
          <Button
            title="Cerrar sesión"
            variant="outline"
            size="medium"
            fullWidth
            onPress={handleLogout}
            style={styles.logoutButton}
            textStyle={styles.logoutButtonText}
          />
        </View>
      </View>

      {/* Edit Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={handleCloseEdit}
      >
        <Onboarding
          isEditMode={true}
          existingProfile={userProfile}
          onClose={handleCloseEdit}
        />
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={handleLogoutCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.logoutModal}>
            <Text variant="h2" color="inverse" style={styles.logoutModalTitle}>
              Cerrar sesión
            </Text>
            <Text
              variant="body1"
              color="inverse"
              style={styles.logoutModalText}
            >
              ¿Querés cerrar sesión en Pulse?
            </Text>
            <View style={styles.logoutModalButtons}>
              <Button
                title="Cancelar"
                variant="outline"
                size="small"
                onPress={handleLogoutCancel}
                style={styles.logoutModalButton}
              />
              <Button
                title="Cerrar sesión"
                variant="primary"
                size="small"
                onPress={handleLogoutConfirm}
                style={{
                  ...styles.logoutModalButton,
                  ...styles.logoutModalConfirmButton,
                }}
                textStyle={styles.logoutModalConfirmText}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal
        visible={showDeleteConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={handleDeleteCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModal}>
            <Ionicons
              name="warning"
              size={48}
              color={colors.error[500]}
              style={styles.deleteModalIcon}
            />
            <Text variant="h2" color="inverse" style={styles.deleteModalTitle}>
              Eliminar cuenta
            </Text>
            <Text
              variant="body1"
              color="inverse"
              style={styles.deleteModalText}
            >
              ¿Estás seguro de que querés eliminar tu cuenta permanentemente?
              Esta acción no se puede deshacer y perderás todos tus datos.
            </Text>
            <View style={styles.deleteModalButtons}>
              <Button
                title="Cancelar"
                variant="outline"
                size="small"
                onPress={handleDeleteCancel}
                style={styles.deleteModalButton}
              />
              <Button
                title="Eliminar cuenta"
                variant="primary"
                size="small"
                onPress={handleDeleteConfirm}
                style={{
                  ...styles.deleteModalButton,
                  ...styles.deleteModalConfirmButton,
                }}
                textStyle={styles.deleteModalConfirmText}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[12], // Add top padding to replace SafeAreaView insets
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
  },
  loadingText: {
    textAlign: 'center',
  },
  profileHeader: {
    paddingVertical: spacing[6],
    paddingBottom: spacing[6],
  },
  editButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.neutral[0],
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    zIndex: 1,
  },
  editButtonText: {
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.5,
    color: colors.neutral[0],
    fontSize: 12,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginTop: spacing[6],
  },
  avatarContainer: {
    // No margin needed since we're using flexDirection: 'row'
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.neutral[800],
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.neutral[800],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.neutral[700],
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.neutral[0],
  },
  badgeContainer: {
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    gap: spacing[2],
  },
  badgeText: {
    color: colors.neutral[1000],
    fontWeight: '600',
    fontSize: 14,
  },
  menuContainer: {
    gap: spacing[3],
  },
  infoCard: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius.lg,
    padding: spacing[5],
    gap: spacing[3],
  },
  cardTitle: {
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[4],
    marginBottom: spacing[2],
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.neutral[0],
  },
  logoutContainer: {
    marginTop: spacing[6],
  },
  logoutButton: {
    borderColor: colors.neutral[500],
  },
  logoutButtonText: {
    color: colors.neutral[100],
  },
  // Logout Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
  },
  logoutModal: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius.lg,
    padding: spacing[6],
    width: '100%',
    maxWidth: 400,
  },
  logoutModalTitle: {
    textAlign: 'center',
    marginBottom: spacing[3],
  },
  logoutModalText: {
    textAlign: 'center',
    marginBottom: spacing[6],
    opacity: 0.8,
  },
  logoutModalButtons: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  logoutModalButton: {
    flex: 1,
  },
  logoutModalConfirmButton: {
    backgroundColor: colors.neutral[100],
    borderColor: colors.neutral[500],
  },
  logoutModalConfirmText: {
    color: colors.neutral[1000],
  },
  // Delete Account Styles
  deleteContainer: {
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  deleteMenuItem: {
    borderColor: colors.error[500],
    borderWidth: 1,
  },
  deleteMenuItemText: {
    color: colors.error[500],
  },
  // Delete Modal Styles
  deleteModal: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius.lg,
    padding: spacing[6],
    width: '100%',
    maxWidth: 400,
  },
  deleteModalIcon: {
    alignSelf: 'center',
    marginBottom: spacing[4],
  },
  deleteModalTitle: {
    textAlign: 'center',
    marginBottom: spacing[3],
  },
  deleteModalText: {
    textAlign: 'center',
    marginBottom: spacing[6],
    opacity: 0.8,
    lineHeight: 24,
  },
  deleteModalButtons: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  deleteModalButton: {
    flex: 1,
  },
  deleteModalConfirmButton: {
    backgroundColor: colors.error[500],
    borderColor: colors.error[500],
  },
  deleteModalConfirmText: {
    color: colors.neutral[0],
  },
});
