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
import {
  activityControllerFindActivityById,
  getActivityControllerFindActivityByIdQueryKey,
} from '@pulse/api-client/react';
import { useQuery } from '@tanstack/react-query';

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
  console.log('🚀 ~ ActivityDetailsPage ~ route:', route);
  const { activityId } = route.params;
  const slideAnim = useRef(new Animated.Value(300)).current; // Start off-screen to the right
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const {
    data: activityData,
    isPending,
    error,
  } = useQuery({
    queryKey: getActivityControllerFindActivityByIdQueryKey(activityId),
    queryFn: () => activityControllerFindActivityById(activityId),
  });
  console.log(
    '🚀 ~ ActivityDetailsPage ~ activityData:',
    activityData?.organizer,
  );

  // const activityData = {
  //   id: '1',
  //   title: 'Social Run',
  //   time: '10:30 PM',
  //   location: 'Palermo, CABA',
  //   price: 'Free',
  //   host: {
  //     name: 'Juana Gomez',
  //     profileImage:
  //       'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
  //     publishedDate: '30 Enero, 2025',
  //   },
  //   description:
  //     'Este sábado nos encontramos bien temprano en Palermo para un social run entre amigos. Arrancamos suave desde los Lagos, disfrutando del aire fresco de la mañana y el verde alrededor. No importa el ritmo ni la distancia: la idea es movernos juntos, charlar un poco mientras corremos y después cerrar con unos mates en la plaza.',
  //   includes: 'Incluye una remera personalizada',
  //   participants: 20,
  //   heroImage:
  //     'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop',
  //   mapThumbnail:
  //     'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=100&h=100&fit=crop',
  // };

  if (isPending || !activityData) {
    return <ActivityDetailsSkeleton />;
  }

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
            source={{ uri: activityData.banner || '' }}
            style={styles.heroImage}
            resizeMode="cover"
          />

          {/* Event Info Card Overlay */}
          <View style={styles.eventCard}>
            <View style={styles.eventInfo}>
              <View style={styles.eventLeft}>
                <Text variant="h1" color="inverse">
                  {activityData.title}
                </Text>
                <Text variant="label-medium" color="muted">
                  {activityData.startDate},{' '}
                  {activityData?.location?.address?.split(',')[2] +
                    ',' +
                    activityData?.location?.address?.split(',')[3] || ''}
                </Text>
                <Text variant="h2" color="brand">
                  {/* {activityData.price} */}
                  Free
                </Text>
              </View>
              <View style={styles.eventRight}>
                {/* <Image
                  source={{ uri: activityData.mapThumbnail }}
                  style={styles.mapThumbnail}
                  resizeMode="cover"
                /> */}
              </View>
            </View>
          </View>
        </View>

        {/* Host Information */}
        <View style={styles.hostSection}>
          <View style={styles.hostInfo}>
            <Image
              source={{ uri: (activityData?.organizer.avatar as string) || '' }}
              style={styles.hostProfileImage}
              resizeMode="cover"
            />
            <View style={styles.hostDetails}>
              <Text variant="h2" color="inverse" style={styles.hostName}>
                {activityData?.organizer.name as string}
              </Text>
              {/* <Text variant="body2" color="muted" style={styles.publishedDate}>
                Publicado el {activityData.organizer.publishedDate}
              </Text> */}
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
            {activityData.description || ''}
          </Text>
          <Text variant="label-large" color="inverse" style={styles.includes}>
            {activityData.includedItems || ''}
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
            {activityData.participants}+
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

function ActivityDetailsSkeleton() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Fixed Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <View style={styles.skeletonHeaderIcon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <View style={styles.skeletonHeaderIcon} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image Skeleton */}
        <View style={styles.heroContainer}>
          <View style={[styles.heroImage, styles.skeleton]} />

          {/* Event Info Card Overlay Skeleton */}
          <View style={styles.eventCard}>
            <View style={styles.eventInfo}>
              <View style={styles.eventLeft}>
                <View style={styles.skeletonTitle} />
                <View style={styles.skeletonSubtitle} />
                <View style={styles.skeletonPrice} />
              </View>
              <View style={styles.eventRight}>
                <View style={[styles.mapThumbnail, styles.skeleton]} />
              </View>
            </View>
          </View>
        </View>

        {/* Host Information Skeleton */}
        <View style={styles.hostSection}>
          <View style={styles.hostInfo}>
            <View style={[styles.hostProfileImage, styles.skeleton]} />
            <View style={styles.hostDetails}>
              <View style={styles.skeletonHostName} />
              <View style={styles.skeletonPublishedDate} />
            </View>
          </View>
          <View style={styles.contactIcons}>
            <View style={styles.skeletonContactButton} />
            <View style={styles.skeletonContactButton} />
          </View>
        </View>

        {/* Event Description Skeleton */}
        <View style={styles.descriptionSection}>
          <View style={styles.skeletonSectionTitle} />
          <View style={styles.skeletonDescriptionLine1} />
          <View style={styles.skeletonDescriptionLine2} />
          <View style={styles.skeletonDescriptionLine3} />
          <View style={styles.skeletonDescriptionLine4} />
          <View style={styles.skeletonIncludes} />
        </View>

        {/* Bottom padding for CTA button */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Call to Action Button Skeleton */}
      <View style={styles.ctaContainer}>
        <View style={[styles.ctaButton, styles.skeletonCTAButton]} />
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
  // Skeleton styles
  skeleton: {
    backgroundColor: colors.neutral[800],
  },
  skeletonHeaderIcon: {
    width: 24,
    height: 24,
    backgroundColor: colors.neutral[600],
    borderRadius: 12,
  },
  skeletonTitle: {
    width: '80%',
    height: 32,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonSubtitle: {
    width: '60%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonPrice: {
    width: '40%',
    height: 24,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
  skeletonHostName: {
    width: '70%',
    height: 20,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[1],
  },
  skeletonPublishedDate: {
    width: '50%',
    height: 14,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
  skeletonContactButton: {
    width: 24,
    height: 24,
    backgroundColor: colors.neutral[600],
    borderRadius: 12,
    marginHorizontal: spacing[2],
  },
  skeletonSectionTitle: {
    width: '60%',
    height: 24,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[4],
  },
  skeletonDescriptionLine1: {
    width: '95%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonDescriptionLine2: {
    width: '90%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonDescriptionLine3: {
    width: '85%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[2],
  },
  skeletonDescriptionLine4: {
    width: '70%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
    marginBottom: spacing[4],
  },
  skeletonIncludes: {
    width: '75%',
    height: 16,
    backgroundColor: colors.neutral[600],
    borderRadius: 4,
  },
  skeletonCTAButton: {
    height: 48,
    backgroundColor: colors.neutral[700],
    borderRadius: borderRadius.lg,
  },
});
