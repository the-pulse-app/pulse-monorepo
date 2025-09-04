import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Landing } from '../components';
import { RootStackParamList } from '../navigation/types';

type LandingScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Landing'
>;

export default function LandingPage() {
  const navigation = useNavigation<LandingScreenNavigationProp>();

  const handleEmpezar = () => {
    console.log('Empezar pressed');
    navigation.navigate('Main');
  };

  const handleExplorar = () => {
    console.log('Explorar Pulse pressed');
    navigation.navigate('Main');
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
