import React from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
  Image,
  Animated,
  Easing,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Video, ResizeMode } from 'expo-av';
import Button from '../ui/Button';
import { useTheme, Text } from '../../design-system';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface MobileLandingProps {
  onEmpezar: () => void;
  onExplorar: () => void;
  videoUri?: string;
}

const DEFAULT_BG_VIDEO =
  'https://videos.pexels.com/video-files/3125907/3125907-uhd_2560_1440_25fps.mp4';
const LOGO_SIZE = 150;
const TOP_OFFSET = 20;

export default function MobileLanding({
  onEmpezar,
  onExplorar,
  videoUri,
}: MobileLandingProps) {
  const theme = useTheme();
  const [splashVisible, setSplashVisible] = React.useState(true);
  const gradientOpacity = React.useRef(new Animated.Value(1)).current;
  const logoScale = React.useRef(new Animated.Value(0.8)).current;
  const logoOpacity = React.useRef(new Animated.Value(0)).current;
  const startOffset = React.useMemo(
    () => Dimensions.get('window').height / 2 - LOGO_SIZE / 2 - TOP_OFFSET,
    [],
  );
  const logoTranslateY = React.useRef(new Animated.Value(startOffset)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.parallel([
        Animated.timing(gradientOpacity, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(logoTranslateY, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => setSplashVisible(false));
    });
  }, [gradientOpacity, logoOpacity, logoScale, logoTranslateY]);

  return (
    <SafeAreaView style={styles.container}>
      <Video
        source={{
          uri: videoUri || DEFAULT_BG_VIDEO,
        }}
        style={styles.videoBackground}
        isLooping
        isMuted
        shouldPlay
        resizeMode={ResizeMode.COVER}
        onError={(error) => console.log('Video error:', error)}
      />
      <View style={styles.overlay} />

      {/* Animated logo that moves to the top and stays visible */}
      <Animated.View
        pointerEvents="none"
        style={[styles.logoFloat, { opacity: logoOpacity }]}
      >
        <Animated.Image
          source={require('../../assets/logo.png')}
          style={{
            width: LOGO_SIZE,
            height: LOGO_SIZE,
            resizeMode: 'contain',
            transform: [{ translateY: logoTranslateY }, { scale: logoScale }],
          }}
        />
      </Animated.View>
      {/* Splash gradient overlay (fades out) */}
      <Animated.View
        pointerEvents={splashVisible ? 'auto' : 'none'}
        style={[styles.splashContainer, { opacity: gradientOpacity }]}
      >
        <LinearGradient
          colors={[theme.colors.primary[500], theme.colors.neutral[900]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.splashGradient}
        />
      </Animated.View>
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
              variant="body-large"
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
                onPress={onEmpezar}
                variant="primary"
                size="medium"
                // icon={<Ionicons name="arrow-forward" size={20} color="#fff" />}
                style={{ width: '100%' }}
              />
              <Button
                title="Explorar Pulse"
                onPress={onExplorar}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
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
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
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
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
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
