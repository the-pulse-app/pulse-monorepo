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
import { Ionicons } from '@expo/vector-icons';
import { colors, Text } from '../design-system';
import { Button } from '../components';

const { height } = Dimensions.get('window');

interface ActivityDetailsPageProps {
  onBack?: () => void;
  onShare?: () => void;
  onBookmark?: () => void;
  onCall?: () => void;
  onEmail?: () => void;
  onPurchase?: () => void;
}

export default function ActivityDetailsPage({
  onBack,
  onShare,
  onBookmark,
  onCall,
  onEmail,
  onPurchase,
}: ActivityDetailsPageProps) {
  const slideAnim = useRef(new Animated.Value(300)).current; // Start off-screen to the right
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Slide in animation when component mounts
    console.log('ActivityDetailsPage: Starting slide-in animation');
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      console.log('ActivityDetailsPage: Slide-in animation completed');
    });
  }, [slideAnim, opacityAnim]);

  const handleBack = () => {
    // Slide out animation before calling onBack
    console.log('ActivityDetailsPage: Starting slide-out animation');
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      console.log('ActivityDetailsPage: Slide-out animation completed');
      onBack?.();
    });
  };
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
    <Animated.View
      style={[
        styles.animatedContainer,
        {
          transform: [{ translateX: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={24} color={colors.neutral[0]} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onShare} style={styles.headerButton}>
            <Ionicons
              name="share-outline"
              size={24}
              color={colors.neutral[0]}
            />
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
                  <Text variant="h1" color="inverse" style={styles.eventTitle}>
                    {eventData.title}
                  </Text>
                  <Text
                    variant="body1"
                    color="inverse"
                    style={styles.eventTimeLocation}
                  >
                    {eventData.time}, {eventData.location}
                  </Text>
                  <Text variant="h2" color="primary" style={styles.eventPrice}>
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
                <Text
                  variant="body2"
                  color="muted"
                  style={styles.publishedDate}
                >
                  Publicado el {eventData.host.publishedDate}
                </Text>
              </View>
            </View>
            <View style={styles.contactIcons}>
              <TouchableOpacity onPress={onCall} style={styles.contactButton}>
                <Ionicons
                  name="call-outline"
                  size={24}
                  color={colors.neutral[0]}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={onEmail} style={styles.contactButton}>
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
            <Text variant="body1" color="inverse" style={styles.description}>
              {eventData.description}
            </Text>
            <Text variant="label-large" color="inverse" style={styles.includes}>
              {eventData.includes}
            </Text>
          </View>

          {/* Participants Section */}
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
          </View>

          {/* Bottom padding for CTA button */}
          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Call to Action Button */}
        <View style={styles.ctaContainer}>
          <Button
            title="COMPRA AHORA"
            onPress={onPurchase || (() => {})}
            variant="primary"
            size="large"
            style={styles.ctaButton}
          />
        </View>
      </SafeAreaView>
    </Animated.View>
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
    paddingHorizontal: 20,
    paddingTop: 60, // Account for status bar
    // paddingBottom: 16,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    // backgroundColor: 'rgba(0, 0, 0, 0.3)', // Semi-transparent background
  },
  headerButton: {
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Background for better visibility
    borderRadius: 20,
  },
  heroContainer: {
    height: height * 0.5,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  eventCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 16,
    padding: 20,
  },
  eventInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  eventLeft: {
    flex: 1,
  },
  eventTitle: {
    marginBottom: 8,
  },
  eventTimeLocation: {
    marginBottom: 12,
    opacity: 0.9,
  },
  eventPrice: {
    // fontWeight will be handled by Text variant
  },
  eventRight: {
    marginLeft: 16,
  },
  mapThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  hostSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  hostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hostProfileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  hostDetails: {
    flex: 1,
  },
  hostName: {
    marginBottom: 4,
  },
  publishedDate: {
    // opacity handled by 'muted' color variant
  },
  contactIcons: {
    flexDirection: 'row',
    gap: 16,
  },
  contactButton: {
    padding: 8,
  },
  descriptionSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  description: {
    lineHeight: 24,
    marginBottom: 16,
  },
  includes: {
    // fontWeight handled by Text variant or can use 'label-large' variant
  },
  participantsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  participantAvatars: {
    flexDirection: 'row',
    marginRight: 16,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.neutral[900],
    marginLeft: -8,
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
    borderRadius: 18,
  },
  participantCount: {
    // fontWeight handled by Text variant
  },
  bottomSpacing: {
    height: 100,
  },
  ctaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 34, // Safe area bottom
    paddingTop: 16,
    backgroundColor: colors.neutral[1000],
  },
  ctaButton: {
    width: '100%',
  },
});
