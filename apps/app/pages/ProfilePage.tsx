import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Text, colors, spacing } from '../design-system';
import { useAuth } from '../contexts/AuthContext';

export default function ProfilePage() {
  const { session, userProfile } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text variant="h1" color="inverse" style={styles.title}>
          Mi Perfil
        </Text>
        {userProfile ? (
          <View style={styles.profileInfo}>
            <Text variant="h2" color="inverse" style={styles.name}>
              {userProfile.name || 'Usuario'}
            </Text>
            <Text variant="body-medium" color="muted" style={styles.email}>
              {session?.user?.email}
            </Text>
          </View>
        ) : (
          <Text variant="body-medium" color="muted" style={styles.subtitle}>
            Cargando información del perfil...
          </Text>
        )}
      </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
  },
  title: {
    marginBottom: spacing[6],
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  profileInfo: {
    alignItems: 'center',
    gap: spacing[2],
  },
  name: {
    textAlign: 'center',
  },
  email: {
    textAlign: 'center',
  },
});
