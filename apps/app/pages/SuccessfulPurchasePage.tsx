import React from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Text } from '../design-system';
import Button from '../components/ui/Button';
import {
  HomeStackParamList,
  ActivitiesStackParamList,
} from '../navigation/types';

type SuccessScreenNavigationProp = StackNavigationProp<
  HomeStackParamList | ActivitiesStackParamList,
  'Success'
>;

export default function SuccessfulPurchasePage() {
  const navigation = useNavigation<SuccessScreenNavigationProp>();
  const theme = useTheme();

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: 'rgba(0, 0, 0, 0.95)' }]}
    >
      {/* Close button */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => {
          // Navigate to Activities tab and reset the stack
          navigation.getParent()?.navigate('ActivitiesStack');
          navigation
            .getParent()
            ?.getParent()
            ?.reset({
              index: 0,
              routes: [
                {
                  name: 'Main',
                  state: {
                    routes: [
                      { name: 'HomeStack' },
                      { name: 'ExploreStack' },
                      {
                        name: 'ActivitiesStack',
                        state: { routes: [{ name: 'Activities' }], index: 0 },
                      },
                      { name: 'ProfileStack' },
                    ],
                    index: 2, // ActivitiesStack index
                  },
                },
              ],
            });
        }}
      >
        <Ionicons name="close" size={24} color={theme.colors.neutral[0]} />
      </TouchableOpacity>
      {/* Main content */}
      <View style={styles.content}>
        <View style={[styles.successIcon]}>
          <Ionicons name="flash" size={40} color="#D5FF2C" />
        </View>
        <Text variant="h2" color="inverse" style={styles.successTitle}>
          COMPRA EXITOSA
        </Text>
        <Text variant="body1" color="inverse" style={styles.successSubtitle}>
          Tu proxima aventura te espera
        </Text>
      </View>
      {/* Bottom actions */}
      <View style={styles.actions}>
        <Button
          title="Ir a mis actividades"
          onPress={() => {
            // Navigate to Activities tab
            navigation.getParent()?.navigate('ActivitiesStack');
            // Reset the Activities stack to clear the navigation history
            navigation
              .getParent()
              ?.getParent()
              ?.reset({
                index: 0,
                routes: [
                  {
                    name: 'Main',
                    state: {
                      routes: [
                        { name: 'HomeStack' },
                        { name: 'ExploreStack' },
                        {
                          name: 'ActivitiesStack',
                          state: { routes: [{ name: 'Activities' }], index: 0 },
                        },
                        { name: 'ProfileStack' },
                      ],
                      index: 2, // ActivitiesStack index
                    },
                  },
                ],
              });
          }}
          variant="primary"
          size="medium"
          fullWidth={true}
          style={styles.primaryButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    padding: 8,
    zIndex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  successIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  plusIcon: {
    fontSize: 30,
    fontWeight: '300',
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  successSubtitle: {
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 20,
    marginBottom: 32,
  },
  actions: {
    paddingHorizontal: 40,
    paddingBottom: 30,
  },
  primaryButton: {
    marginBottom: 0,
  },
});
