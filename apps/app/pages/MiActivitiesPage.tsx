import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, spacing, Text } from '../design-system';
import { ActivityCard } from '../components/cards';
import { ActivitiesStackParamList } from '../navigation/types';

type ActivitiesScreenNavigationProp = StackNavigationProp<
  ActivitiesStackParamList,
  'Activities'
>;

export default function MiActivitiesPage() {
  const navigation = useNavigation<ActivitiesScreenNavigationProp>();

  const handleActivityPress = (activityId: string) => {
    navigation.navigate('ActivityDetails', { activityId });
  };
  const myActivities = [
    {
      id: '1',
      title: 'TREKKING X LOS ANDES',
      location: 'BARILOCHE',
      date: {
        day: '17',
        month: 'SEP',
      },
      fullDate: 'SEPTIEMBRE 2025',
      image:
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=300&fit=crop',
    },
    {
      id: '2',
      title: '21KM',
      location: 'BUENOS AIRES',
      date: {
        day: '20',
        month: 'OCT',
      },
      fullDate: 'OCTUBRE 2025',
      image:
        'https://plus.unsplash.com/premium_photo-1664304823165-888f56fc101b?q=80&w=1531&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text variant="h1" color="inverse" style={styles.title}>
            Mis proximas aventuras
          </Text>
        </View>

        {/* Activities List */}
        <View style={styles.activitiesContainer}>
          {myActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onPress={() => handleActivityPress(activity.id)}
            />
          ))}
        </View>

        {/* Bottom padding for tab bar */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing[3],
    paddingBottom: spacing[2],
  },
  title: {
    marginBottom: 4,
  },
  activitiesContainer: {
    paddingHorizontal: spacing[3],
  },
  bottomPadding: {
    height: 100, // Space for tab bar
  },
});
