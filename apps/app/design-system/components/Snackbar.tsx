import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../ThemeProvider';
import Text from './Text';
import { spacing } from '../tokens/spacing';

const { width: screenWidth } = Dimensions.get('window');

export interface SnackbarProps {
  /** Whether the snackbar is visible */
  visible: boolean;
  /** The message to display */
  message: string;
  /** The type of snackbar */
  type?: 'success' | 'error' | 'warning' | 'info';
  /** Duration in milliseconds to auto-hide (0 to disable auto-hide) */
  duration?: number;
  /** Action button configuration */
  action?: {
    label: string;
    onPress: () => void;
  };
  /** Callback when snackbar is dismissed */
  onDismiss?: () => void;
  /** Whether to show close button */
  showCloseButton?: boolean;
  /** Position of the snackbar */
  position?: 'top' | 'bottom';
}

const Snackbar: React.FC<SnackbarProps> = ({
  visible,
  message,
  type = 'info',
  duration = 4000,
  action,
  onDismiss,
  showCloseButton = true,
  position = 'bottom',
}) => {
  const theme = useTheme();
  const translateY = useRef(new Animated.Value(position === 'bottom' ? 100 : -100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<NodeJS.Timeout>();

  const getSnackbarStyles = () => {
    switch (type) {
      case 'success':
        return {
          backgroundColor: theme.colors.success[600],
          iconColor: theme.colors.success[50],
          textColor: theme.colors.success[50],
          icon: 'checkmark-circle' as keyof typeof Ionicons.glyphMap,
        };
      case 'error':
        return {
          backgroundColor: theme.colors.error[600],
          iconColor: theme.colors.error[50],
          textColor: theme.colors.error[50],
          icon: 'alert-circle' as keyof typeof Ionicons.glyphMap,
        };
      case 'warning':
        return {
          backgroundColor: theme.colors.warning[600],
          iconColor: theme.colors.warning[50],
          textColor: theme.colors.warning[50],
          icon: 'warning' as keyof typeof Ionicons.glyphMap,
        };
      case 'info':
      default:
        return {
          backgroundColor: theme.colors.info[600],
          iconColor: theme.colors.info[50],
          textColor: theme.colors.info[50],
          icon: 'information-circle' as keyof typeof Ionicons.glyphMap,
        };
    }
  };

  const { backgroundColor, iconColor, textColor, icon } = getSnackbarStyles();

  useEffect(() => {
    if (visible) {
      // Show animation
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto-hide after duration
      if (duration > 0) {
        timeoutRef.current = setTimeout(() => {
          handleDismiss();
        }, duration);
      }
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: position === 'bottom' ? 100 : -100,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [visible, duration, position]);

  const handleDismiss = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    onDismiss?.();
  };

  const handleActionPress = () => {
    action?.onPress();
    handleDismiss();
  };

  if (!visible && opacity._value === 0) {
    return null;
  }

  return (
    <SafeAreaView
      style={[
        styles.container,
        { zIndex: theme.zIndex.toast },
        position === 'top' ? styles.top : styles.bottom,
      ]}
      pointerEvents="box-none"
    >
      <Animated.View
        style={[
          styles.snackbar,
          { backgroundColor },
          {
            transform: [{ translateY }],
            opacity,
          },
        ]}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>

        {/* Message */}
        <Text
          variant="body2"
          style={[styles.message, { color: textColor }]}
          numberOfLines={2}
        >
          {message}
        </Text>

        {/* Action Button */}
        {action && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleActionPress}
            activeOpacity={0.7}
          >
            <Text
              variant="body2"
              style={[styles.actionText, { color: textColor }]}
            >
              {action.label}
            </Text>
          </TouchableOpacity>
        )}

        {/* Close Button */}
        {showCloseButton && (
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleDismiss}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={16} color={iconColor} />
          </TouchableOpacity>
        )}
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: spacing[4],
  },
  top: {
    top: 0,
  },
  bottom: {
    bottom: 0,
  },
  snackbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    maxWidth: screenWidth - spacing[8],
    minHeight: 48,
    width: '100%',
  },
  iconContainer: {
    marginRight: spacing[3],
  },
  message: {
    flex: 1,
    fontWeight: '500',
    lineHeight: 18,
  },
  actionButton: {
    marginLeft: spacing[3],
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
  },
  actionText: {
    fontWeight: '600',
    textTransform: 'uppercase',
    fontSize: 12,
  },
  closeButton: {
    marginLeft: spacing[2],
    padding: spacing[1],
  },
});

export default Snackbar;