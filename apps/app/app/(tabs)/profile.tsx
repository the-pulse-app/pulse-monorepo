import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Modal, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Text, colors, spacing, borderRadius } from '../../design-system';
import { useAuth } from '../../contexts/AuthContext';
import Onboarding from '../onboarding';
import Button from '../../components/ui/Button';
import { router } from 'expo-router';

export default function Profile() {
  const { userProfile, signOut } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);

  const handleEditPress = () => {
    setShowEditModal(true);
  };

  const handleCloseEdit = () => {
    setShowEditModal(false);
  };

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Quieres cerrar sesión en Pulse?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut();
          } finally {
            router.replace('/landing');
          }
        },
      },
    ]);
  };

  if (!userProfile) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text variant="body1" color="muted" style={styles.loadingText}>
            Cargando información del perfil...
          </Text>
        </View>
      </View>
    );
  }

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
              {userProfile.avatar ? (
                <Image
                  source={{ uri: userProfile.avatar }}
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
                {userProfile.name || 'Pedro Gomez'}
              </Text>
            </View>
          </View>
        </View>

        {/* Menu Options */}
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons
                name="document-text-outline"
                size={24}
                color={colors.neutral[0]}
              />
              <Text variant="body1" color="inverse" style={styles.menuItemText}>
                Datos Personales
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.neutral[400]}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons
                name="notifications-outline"
                size={24}
                color={colors.neutral[0]}
              />
              <Text variant="body1" color="inverse" style={styles.menuItemText}>
                Notificaciones
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.neutral[400]}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons
                name="help-circle-outline"
                size={24}
                color={colors.neutral[0]}
              />
              <Text variant="body1" color="inverse" style={styles.menuItemText}>
                Ayuda
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.neutral[400]}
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
    gap: spacing[1],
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
    borderColor: colors.error[500],
  },
  logoutButtonText: {
    color: colors.error[500],
  },
});
