import React from 'react';
import { View, StyleSheet } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Button from '../components/ui/Button';
import { useTheme, Text, colors } from '../design-system';

const DEFAULT_BG_VIDEO =
  'https://videos.pexels.com/video-files/3125907/3125907-uhd_2560_1440_25fps.mp4';

export default function Landing() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const player = useVideoPlayer(DEFAULT_BG_VIDEO, (player) => {
    player.loop = true;
    player.muted = true;
    player.playbackRate = 1;
  });

  // Handle autoplay with useEffect for better web compatibility
  React.useEffect(() => {
    const startVideo = async () => {
      try {
        await player.play();
      } catch (error) {
        console.log(
          'Autoplay failed, will attempt on user interaction:',
          error,
        );
      }
    };

    // Add a delay to ensure the video element is ready
    const timer = setTimeout(() => {
      startVideo();
    }, 500);

    return () => clearTimeout(timer);
  }, [player]);

  const handleEmpezar = () => {
    router.push('/sign-in');
  };

  const handleExplorar = () => {
    router.replace('/(tabs)/home');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <VideoView
        player={player}
        style={styles.videoBackground}
        contentFit="cover"
        allowsFullscreen={false}
        allowsPictureInPicture={false}
        showsTimecodes={false}
        requiresLinearPlayback={false}
        nativeControls={false}
      />
      <View style={styles.overlay} />

      <View style={styles.scrollContainer}>
        {/* Hero Section */}
        <View style={[styles.heroSection]}>
          <View style={styles.heroContent}>
            {/* <Text
              variant="h2"
              color="inverse"
              style={[styles.heroTitle, { marginBottom: theme.spacing[2] }]}
            >
              Bienvenido a Pulse
            </Text> */}
            <Text
              variant="body1"
              color="inverse"
              style={[
                styles.heroSubtitle,
                {
                  marginBottom: theme.spacing[5],
                  paddingHorizontal: theme.spacing[4],
                },
              ]}
            >
              Conecta, descubre y explora un mundo de posibilidades
            </Text>

            {/* Main Action Buttons */}
            <View style={[styles.buttonContainer, { gap: theme.spacing[2] }]}>
              <Button
                title="Empezar"
                onPress={handleEmpezar}
                variant="primary"
                size="medium"
                // icon={<Ionicons name="arrow-forward" size={20} color="#fff" />}
                style={{ width: '100%' }}
              />
              <Button
                title="Explorar Pulse"
                onPress={handleExplorar}
                variant="ghost"
                size="medium"
                // icon={
                //   <Ionicons name="compass-outline" size={20} color="#fff" />
                // }
                style={{ width: '100%' }}
              />
            </View>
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
    position: 'relative',
    height: '100%',
    overflow: 'hidden',
  },
  videoBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay.black.softer,
  },
  splashContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  splashGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  logoFloat: {
    position: 'absolute',
    top: '5%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  logoWrapper: {
    position: 'absolute',
    top: '12%',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  // logo: {
  //   width: 50,
  //   height: 50,
  //   resizeMode: "contain",
  //   opacity: 0.9,
  // },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.overlay.black.intense,
  },
  menuButton: {
    padding: 8,
  },
  scrollContainer: {
    flex: 1,
    zIndex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroSection: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  heroContent: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'flex-end',
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 20,
  },
  heroTitle: {
    textAlign: 'left',
  },
  heroSubtitle: {
    textAlign: 'center',
    opacity: 0.9,
  },
  fullWidthButton: {
    width: '100%',
  },
});
