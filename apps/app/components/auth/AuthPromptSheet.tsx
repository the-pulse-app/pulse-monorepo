import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  PanResponder,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Text,
  colors,
  spacing,
  borderRadius,
  shadows,
} from '../../design-system';
import Button from '../ui/Button';

interface AuthPromptSheetProps {
  visible: boolean;
  onClose: () => void;
  redirectTo?: string;
}

const { height: screenHeight } = Dimensions.get('window');

export default function AuthPromptSheet({
  visible,
  onClose,
  redirectTo,
}: AuthPromptSheetProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = React.useRef(new Animated.Value(screenHeight)).current;
  const backdropOpacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      // Reset values to initial state before animating in
      slideAnim.setValue(screenHeight);
      backdropOpacity.setValue(0);

      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 4,
          friction: 8,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (!visible) {
      // Animate sheet down and backdrop out
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: screenHeight,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, backdropOpacity, screenHeight]);

  const panResponder = React.useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gestureState) =>
          Math.abs(gestureState.dy) > 6,
        onPanResponderMove: (_evt, gestureState) => {
          if (gestureState.dy > 0) {
            slideAnim.setValue(gestureState.dy);
            backdropOpacity.setValue(
              Math.max(0, 1 - gestureState.dy / (screenHeight * 0.6)),
            );
          }
        },
        onPanResponderRelease: (_evt, gestureState) => {
          const shouldClose =
            gestureState.dy > screenHeight * 0.18 || gestureState.vy > 0.9;

          if (shouldClose) {
            Animated.parallel([
              Animated.timing(slideAnim, {
                toValue: screenHeight,
                duration: 200,
                useNativeDriver: true,
              }),
              Animated.timing(backdropOpacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
              }),
            ]).start(() => {
              onClose();
            });
          } else {
            Animated.parallel([
              Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 4,
                friction: 8,
              }),
              Animated.timing(backdropOpacity, {
                toValue: 1,
                duration: 150,
                useNativeDriver: true,
              }),
            ]).start();
          }
        },
      }),
    [backdropOpacity, onClose, screenHeight, slideAnim],
  );

  const redirectParam = redirectTo
    ? `?redirect=${encodeURIComponent(redirectTo)}`
    : '';

  const handleSignIn = () => {
    onClose();
    router.push(`/sign-in${redirectParam}` as any);
  };

  const handleSignUp = () => {
    onClose();
    const separator = redirectTo ? '&' : '?';
    const signUpRedirectParam = redirectTo
      ? `${separator}redirect=${encodeURIComponent(redirectTo)}`
      : '';
    router.push(`/sign-in?mode=sign-up${signUpRedirectParam}` as any);
  };

  const handleBackdropPress = () => {
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Backdrop */}
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdropOpacity,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.backdropTouchable}
            onPress={handleBackdropPress}
            activeOpacity={1}
          />
        </Animated.View>

        {/* Sheet */}
        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: insets.bottom + spacing[6],
              transform: [{ translateY: slideAnim }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          {/* Handle */}
          <View style={styles.handle} />

          {/* Content */}
          <View style={styles.content}>
            <Text variant="h1" color="primary" style={styles.title}>
              ¡Únete a Pulse!
            </Text>
            <Text variant="body2" color="muted" style={styles.subtitle}>
              Inicia sesión o crea una cuenta para acceder a todas las funciones
            </Text>

            <View style={styles.buttonContainer}>
              <Button
                title="Iniciar sesión"
                onPress={handleSignIn}
                variant="primary"
                size="large"
                style={styles.button}
              />
              <Button
                title="Crear cuenta"
                onPress={handleSignUp}
                variant="invertedOutline"
                size="large"
                style={styles.button}
              />
            </View>

            {/* <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text variant="body1" color="muted">
                Cancelar
              </Text>
            </TouchableOpacity> */}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay.black.soft,
  },
  backdropTouchable: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.neutral[0],
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[4],
    ...shadows.xl,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.neutral[300],
    borderRadius: borderRadius.full,
    alignSelf: 'center',
    marginBottom: spacing[6],
  },
  content: {
    alignItems: 'flex-start',
  },
  title: {
    textAlign: 'left',
    marginBottom: spacing[2],
  },
  subtitle: {
    textAlign: 'left',
    marginBottom: spacing[8],
    paddingHorizontal: 0,
  },
  buttonContainer: {
    width: '100%',
    gap: spacing[3],
  },
  button: {
    width: '100%',
  },
  cancelButton: {
    marginTop: spacing[6],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
});
