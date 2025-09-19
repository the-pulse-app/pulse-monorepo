import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Session } from '@supabase/supabase-js';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../ui/Button';
import { Text } from '../../design-system';

interface AccountProps {
  session: Session;
}

export default function Account({ session }: AccountProps) {
  const { signOut } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="h2">Welcome!</Text>
        <Text variant="body1" style={styles.email}>
          {session.user.email}
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="Sign Out" onPress={signOut} variant="secondary" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  email: {
    marginTop: 8,
    opacity: 0.7,
  },
  actions: {
    width: '100%',
  },
});
