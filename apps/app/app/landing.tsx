import React from 'react';
import { View, StyleSheet } from 'react-native';
import MobileLanding from '../components/layout/MobileLanding';

export default function LandingScreen() {
  return (
    <View style={styles.container}>
      <MobileLanding />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
