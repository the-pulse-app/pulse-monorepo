import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Landing } from '../components';

interface LandingPageProps {
  onEmpezar?: () => void;
  onExplorar?: () => void;
}

export default function LandingPage({
  onEmpezar,
  onExplorar,
}: LandingPageProps) {
  const handleEmpezar = () => {
    console.log('Empezar pressed');
    onEmpezar?.();
    // Add navigation logic here
  };

  const handleExplorar = () => {
    console.log('Explorar Pulse pressed');
    onExplorar?.();
    // Add navigation logic here
  };

  return (
    <View style={styles.container}>
      <Landing
        onEmpezar={handleEmpezar}
        onExplorar={handleExplorar}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
