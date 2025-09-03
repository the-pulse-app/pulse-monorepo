import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Text } from '../design-system';

export default function ProfilePage() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text variant="h1" color="inverse" style={styles.title}>
          Profile
        </Text>
        <Text variant="body1" color="inverse" style={styles.subtitle}>
          Manage your account and preferences
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    marginBottom: 16,
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.8,
  },
});
