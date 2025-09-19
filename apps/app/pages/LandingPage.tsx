import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Landing } from '../components';
import { router } from 'expo-router';

export default function LandingPage() {
  const handleEmpezar = () => {
    console.log('Empezar pressed');
    router.push('/main');
  };

  const handleExplorar = () => {
    console.log('Explorar Pulse pressed');
    router.push('/main');
  };

  return (
    <View style={styles.container}>
      <Landing onEmpezar={handleEmpezar} onExplorar={handleExplorar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
