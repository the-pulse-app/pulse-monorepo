import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { colors, Text, spacing, shadows, borderRadius } from '../design-system';
import { Button } from '../components';
import {
  HomeStackParamList,
  ActivitiesStackParamList,
} from '../navigation/types';

const { height } = Dimensions.get('window');

type ActivityDetailsScreenNavigationProp = StackNavigationProp<
  HomeStackParamList | ActivitiesStackParamList,
  'ActivityDetails'
>;

type ActivityDetailsScreenRouteProp = RouteProp<
  HomeStackParamList | ActivitiesStackParamList,
  'ActivityDetails'
>;

export default function ActivityDetailsPage() {
  const navigation = useNavigation<ActivityDetailsScreenNavigationProp>();
  const route = useRoute<ActivityDetailsScreenRouteProp>();
  const { activityId } = route.params;
  const slideAnim = useRef(new Animated.Value(300)).current; // Start off-screen to the right
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const eventData = {
    id: '1',
    title: 'Social Run',
    time: '10:30 PM',
    location: 'Palermo, CABA',
    price: 'Free',
    host: {
      name: 'Juana Gomez',
      profileImage:
        'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
      publishedDate: '30 Enero, 2025',
    },
    description:
      'Este sábado nos encontramos bien temprano en Palermo para un social run entre amigos. Arrancamos suave desde los Lagos, disfrutando del aire fresco de la mañana y el verde alrededor. No importa el ritmo ni la distancia: la idea es movernos juntos, charlar un poco mientras corremos y después cerrar con unos mates en la plaza.',
    includes: 'Incluye una remera personalizada',
    participants: 20,
    heroImage:
      'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop',
    mapThumbnail:
      'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=100&h=100&fit=crop',
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
        >
          <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {}} style={styles.headerButton}>
          <Ionicons name="share-outline" size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Fixed Header */}

        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: eventData.heroImage }}
            style={styles.heroImage}
            resizeMode="cover"
          />

          {/* Event Info Card Overlay */}
          <View style={styles.eventCard}>
            <View style={styles.eventInfo}>
              <View style={styles.eventLeft}>
                <Text variant="h1" color="inverse">
                  {eventData.title}
                </Text>
                <Text variant="label-medium" color="muted">
                  {eventData.time}, {eventData.location}
                </Text>
                <Text variant="h2" color="brand">
                  {eventData.price}
                </Text>
              </View>
              <View style={styles.eventRight}>
                <Image
                  source={{ uri: eventData.mapThumbnail }}
                  style={styles.mapThumbnail}
                  resizeMode="cover"
                />
              </View>
            </View>
          </View>
        </View>

        {/* Host Information */}
        <View style={styles.hostSection}>
          <View style={styles.hostInfo}>
            <Image
              source={{ uri: eventData.host.profileImage }}
              style={styles.hostProfileImage}
              resizeMode="cover"
            />
            <View style={styles.hostDetails}>
              <Text variant="h2" color="inverse" style={styles.hostName}>
                {eventData.host.name}
              </Text>
              <Text variant="body2" color="muted" style={styles.publishedDate}>
                Publicado el {eventData.host.publishedDate}
              </Text>
            </View>
          </View>
          <View style={styles.contactIcons}>
            <TouchableOpacity onPress={() => {}} style={styles.contactButton}>
              <Ionicons
                name="call-outline"
                size={24}
                color={colors.neutral[0]}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {}} style={styles.contactButton}>
              <Ionicons
                name="mail-outline"
                size={24}
                color={colors.neutral[0]}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Event Description */}
        <View style={styles.descriptionSection}>
          <Text variant="h2" color="inverse" style={styles.sectionTitle}>
            Acerca de este evento
          </Text>
          <Text
            variant="label-large"
            color="inverse"
            style={styles.description}
          >
            {eventData.description}
          </Text>
          <Text variant="label-large" color="inverse" style={styles.includes}>
            {eventData.includes}
          </Text>
        </View>

        {/* Participants Section
        <View style={styles.participantsSection}>
          <View style={styles.participantAvatars}>
            <View style={[styles.avatar, styles.avatar1]}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face',
                }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            </View>
            <View style={[styles.avatar, styles.avatar2]}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face',
                }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            </View>
            <View style={[styles.avatar, styles.avatar3]}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
                }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            </View>
          </View>
          <Text variant="h2" color="inverse" style={styles.participantCount}>
            {eventData.participants}+
          </Text>
        </View> */}

        {/* Bottom padding for CTA button */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Call to Action Button */}
      <View style={styles.ctaContainer}>
        <Button
          title="COMPRA AHORA"
          onPress={() => navigation.navigate('Checkout', { activityId })}
          variant="primary"
          size="large"
          style={styles.ctaButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  animatedContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.neutral[1000],
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[14], // Account for status bar
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerButton: {
    padding: spacing[2],
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: borderRadius.full,
    top: 10,
  },
  heroContainer: {
    position: 'relative',
    height: height * 0.5,
    // height: '100%',
  },
  heroImage: {
    width: '100%',
    height: '82%',
    // height: '82%',
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius['3xl'],
  },
  eventCard: {
    position: 'absolute',
    bottom: spacing[12],
    left: spacing[7],
    right: spacing[7],
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 38,
    // padding: spacing[5],
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    ...shadows.md,
  },
  eventInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventLeft: {
    flex: 1,
  },
  eventRight: {
    marginLeft: spacing[4],
  },
  mapThumbnail: {
    width: spacing[14],
    height: spacing[14],
    borderRadius: borderRadius.lg,
  },
  hostSection: {
    marginTop: -spacing[8],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    // paddingVertical: spacing[5],
    paddingBottom: spacing[5],
  },
  hostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hostProfileImage: {
    width: spacing[12],
    height: spacing[12],
    borderRadius: borderRadius.full,
    marginRight: spacing[3],
  },
  hostDetails: {
    flex: 1,
  },
  hostName: {
    marginBottom: spacing[1],
  },
  publishedDate: {
    // opacity handled by 'muted' color variant
  },
  contactIcons: {
    flexDirection: 'row',
    gap: spacing[4],
  },
  contactButton: {
    padding: spacing[2],
  },
  descriptionSection: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
  },
  sectionTitle: {
    marginBottom: spacing[4],
  },
  description: {
    lineHeight: spacing[6],
    marginBottom: spacing[4],
  },
  includes: {
    // fontWeight handled by Text variant or can use 'label-large' variant
  },
  participantsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
  },
  participantAvatars: {
    flexDirection: 'row',
    marginRight: spacing[4],
  },
  avatar: {
    width: spacing[10],
    height: spacing[10],
    borderRadius: borderRadius.full,
    borderWidth: 2,
    borderColor: colors.neutral[900],
    marginLeft: -spacing[2],
  },
  avatar1: {
    marginLeft: 0,
  },
  avatar2: {
    zIndex: 1,
  },
  avatar3: {
    zIndex: 2,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: borderRadius.xl,
  },
  participantCount: {
    // fontWeight handled by Text variant
  },
  bottomSpacing: {
    height: spacing[24],
  },
  ctaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8], // Safe area bottom
    paddingTop: spacing[4],
    backgroundColor: colors.neutral[1000],
    ...shadows.lg,
  },
  ctaButton: {
    width: '100%',
  },
});
