import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Text, colors, spacing, borderRadius } from '../../design-system';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import Onboarding from '../onboarding';

export default function Profile() {
  const { session, userProfile, signOut } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [showEditModal, setShowEditModal] = useState(false);

  const handleEditPress = () => {
    setShowEditModal(true);
  };

  const handleCloseEdit = () => {
    setShowEditModal(false);
  };

  if (!userProfile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text variant="body1" color="muted" style={styles.loadingText}>
            Cargando información del perfil...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.content, { paddingTop: insets.top }]}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          {/* Profile Picture */}
          <View style={styles.avatarContainer}>
            {userProfile.avatar ? (
              <Image
                source={{ uri: userProfile.avatar }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color={colors.neutral[400]} />
              </View>
            )}
          </View>

          {/* Profile Info */}
          <View style={styles.profileInfo}>
            <Text variant="h1" color="inverse" style={styles.name}>
              {userProfile.name || 'Usuario'}
            </Text>

            {/* Edit Button */}
            <TouchableOpacity
              style={styles.editButton}
              onPress={handleEditPress}
            >
              <Text variant="body1" color="brand" style={styles.editButtonText}>
                EDITAR
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Additional Profile Content */}
        <View style={styles.profileContent}>
          <Text variant="body1" color="muted" style={styles.email}>
            {session?.user?.email}
          </Text>

          <View style={styles.typeContainer}>
            <Text variant="caption" color="muted" style={styles.typeLabel}>
              Tipo de perfil:
            </Text>
            <Text variant="body1" color="inverse" style={styles.typeValue}>
              {userProfile.type === 'customer'
                ? 'Participante'
                : userProfile.type === 'ambassador'
                  ? 'Embajador'
                  : userProfile.type}
            </Text>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={async () => {
              try {
                await signOut();
                router.replace('/');
              } catch {
                /* ignore */
              }
            }}
          >
            <Ionicons
              name="log-out-outline"
              size={20}
              color={colors.error[500]}
            />
            <Text variant="body1" color="error" style={styles.logoutText}>
              Cerrar Sesión
            </Text>
          </TouchableOpacity>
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
    </SafeAreaView>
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
    alignItems: 'center',
    paddingVertical: spacing[8],
  },
  avatarContainer: {
    marginBottom: spacing[6],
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
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.neutral[700],
  },
  profileInfo: {
    alignItems: 'center',
    gap: spacing[4],
  },
  name: {
    textAlign: 'center',
    fontSize: 28,
    fontWeight: 'bold',
  },
  editButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary[500],
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[2],
    minWidth: 100,
  },
  editButtonText: {
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  profileContent: {
    alignItems: 'center',
    gap: spacing[4],
  },
  email: {
    textAlign: 'center',
  },
  typeContainer: {
    alignItems: 'center',
    gap: spacing[1],
  },
  typeLabel: {
    textAlign: 'center',
  },
  typeValue: {
    textAlign: 'center',
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.error[500],
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    marginTop: spacing[6],
    minWidth: 140,
  },
  logoutText: {
    fontWeight: '600',
    color: colors.error[500],
  },
});
