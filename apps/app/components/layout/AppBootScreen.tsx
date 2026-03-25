import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  withSpring,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../../design-system';

const FADE_OUT_DURATION = 450;

interface AppBootScreenProps {
  visible?: boolean;
}

export default function AppBootScreen({ visible = true }: AppBootScreenProps) {
  const screenOpacity = useSharedValue(1);
  const logoEntrance = useSharedValue(0);
  const glowPulse = useSharedValue(0);
  const [removed, setRemoved] = React.useState(false);

  // Entrance animation on mount
  React.useEffect(() => {
    // Logo fades in + slides up with spring
    logoEntrance.value = withDelay(
      150,
      withSpring(1, { damping: 18, stiffness: 90, mass: 0.8 }),
    );
  }, []);

  // Fade-out when loading completes
  React.useEffect(() => {
    if (!visible) {
      screenOpacity.value = withTiming(0, {
        duration: FADE_OUT_DURATION,
        easing: Easing.in(Easing.ease),
      });
      const timeout = setTimeout(() => setRemoved(true), FADE_OUT_DURATION);
      return () => clearTimeout(timeout);
    }
  }, [visible]);

  const screenStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: interpolate(logoEntrance.value, [0, 0.5, 1], [0, 0.6, 1]),
    transform: [
      { translateY: interpolate(logoEntrance.value, [0, 1], [18, 0]) },
      { scale: interpolate(logoEntrance.value, [0, 1], [0.92, 1]) },
    ],
  }));

  if (removed) return null;

  return (
    <Animated.View
      style={[styles.container, screenStyle]}
      pointerEvents={visible ? 'auto' : 'none'}
      accessible
      accessibilityLabel="Loading"
    >
      {/* Logo with entrance animation */}
      <Animated.View style={[styles.logoWrap, logoStyle]}>
        <Svg width={204} height={29} viewBox="0 0 204 29" fill="none">
          <Path
            d="M0 28.8014C0 28.8014 8.17118 29.9725 10.397 26.4558L17.0144 15.9857C18.129 14.2223 20.0653 13.1544 22.1514 13.1544H37.4823C41.6444 13.1544 45.018 9.78076 45.018 5.61865H17.7929C15.84 5.61865 14.0234 6.62009 12.9787 8.27029L0 28.8014Z"
            fill={colors.primary[500]}
          />
          <Path
            d="M60.9245 0.187163C60.9245 0.187163 52.7533 -0.983944 50.5275 2.53272L43.9101 13.0029C42.7955 14.7662 40.8592 15.8342 38.7732 15.8342H23.4422C19.2801 15.8342 15.9065 19.2078 15.9065 23.3699H43.1316C45.0845 23.3699 46.9011 22.3685 47.9458 20.7183L60.9245 0.187163Z"
            fill={colors.primary[500]}
          />
          <Path
            d="M176.772 21.6972L175.571 27.7357H197.885L198.112 27.4363L199.519 21.6972H176.772ZM179.191 12.0588L177.824 17.7413H199.616L199.842 17.4419L201.079 12.0588H179.194H179.191ZM133.098 20.6658C133.062 20.6658 132.892 20.9286 132.835 20.8355C134.073 14.6838 135.816 8.58869 136.961 2.40042H130.417L124.904 27.2101H145.924L147.311 20.6658H133.095H133.098ZM159.801 8.08299H176.246L177.464 2.23075H159.798C154.228 2.23075 149.727 9.16759 152.036 14.1215C154.341 19.0722 163.251 16.4837 167.486 17.2922C169.869 17.7613 169.23 20.4063 167.037 20.6691L149.747 20.6891L148.17 27.047C153.177 26.9173 158.241 27.2334 163.248 27.047C166.435 26.9539 170.018 26.8973 172.38 24.4586C174.536 22.2827 175.867 17.2955 174.423 14.4809C172.247 10.2056 163.058 12.2684 159.159 11.6695C156.514 11.257 157.582 8.19943 159.798 8.08631L159.801 8.08299ZM181.443 2.04443L179.886 8.25266H202.633L204.001 2.04443H181.44H181.443ZM120.685 2.40042C120.293 2.96269 120.123 3.73123 119.917 4.38665C118.716 8.54876 118.153 13.1268 116.936 17.2523C116.503 18.7162 116.054 19.8973 114.63 20.6292C112.417 21.7903 105.59 22.1863 103.471 20.8155C101.558 19.5579 102.403 17.2889 102.759 15.4889C103.661 11.044 105.028 6.67565 105.946 2.23075H99.2325C98.3874 7.36768 96.7206 12.3948 95.8389 17.5317C94.6212 24.6216 97.7519 27.3199 104.652 27.7324C112.341 28.2015 120.669 26.6811 123.274 18.43C124.867 13.3497 125.263 7.51739 126.967 2.3971H120.685V2.40042Z"
            fill={colors.primary[500]}
          />
          <Path
            d="M87.7739 2.21475H69.8446L63.7295 27.2107H70.4434L71.4748 21.3585C79.5562 20.8328 89.8899 23.8138 94.0354 14.7011C96.8867 8.41965 95.4427 2.56742 87.7706 2.21143L87.7739 2.21475ZM84.4902 15.3232L73.0319 15.4929L74.4192 8.77898C78.1688 9.02185 82.3342 8.44295 86.0472 8.77898C90.735 9.21149 88.1865 15.5495 84.4902 15.3232Z"
            fill={colors.primary[500]}
          />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral[1000],
    zIndex: 1000,
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
