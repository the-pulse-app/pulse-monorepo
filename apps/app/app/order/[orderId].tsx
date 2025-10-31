import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors, spacing, Text } from '../../design-system';

export default function OrderDetails() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text variant="h1" color="inverse" style={styles.title}>
          Order Details
        </Text>

        <Text variant="body1" color="secondary" style={styles.subtitle}>
          Order ID: {orderId}
        </Text>

        <View style={styles.placeholderCard}>
          <Text variant="h3" color="inverse" style={styles.placeholderTitle}>
            Coming Soon
          </Text>
          <Text variant="body1" color="secondary" style={styles.placeholderText}>
            Detailed order information, including:
          </Text>

          <View style={styles.featuresList}>
            <Text variant="body2" color="secondary" style={styles.featureItem}>
              • Order timeline and status
            </Text>
            <Text variant="body2" color="secondary" style={styles.featureItem}>
              • Purchased items and quantities
            </Text>
            <Text variant="body2" color="secondary" style={styles.featureItem}>
              • Payment information
            </Text>
            <Text variant="body2" color="secondary" style={styles.featureItem}>
              • Activity schedule details
            </Text>
            <Text variant="body2" color="secondary" style={styles.featureItem}>
              • Contact information
            </Text>
          </View>
        </View>
      </View>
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
    paddingTop: spacing[14],
    paddingHorizontal: spacing[3],
  },
  title: {
    marginBottom: spacing[1],
  },
  subtitle: {
    marginBottom: spacing[6],
    opacity: 0.8,
  },
  placeholderCard: {
    backgroundColor: colors.neutral[1000],
    borderRadius: 16,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.neutral[800],
  },
  placeholderTitle: {
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  placeholderText: {
    textAlign: 'center',
    marginBottom: spacing[4],
    opacity: 0.8,
  },
  featuresList: {
    gap: spacing[2],
  },
  featureItem: {
    opacity: 0.7,
  },
});