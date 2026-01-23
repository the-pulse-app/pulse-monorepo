import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme, Text } from '../../design-system';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'transparent'
  | 'inverted'
  | 'invertedOutline';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const theme = useTheme();

  const getButtonStyle = () => {
    const baseStyle = theme.components.button.variants[variant];
    const sizeStyle = theme.components.button.sizes[size];

    return [
      styles.button,
      baseStyle,
      sizeStyle,
      fullWidth && styles.fullWidth,
      disabled && styles.disabled,
      style,
    ];
  };

  const getTextVariant = () => {
    return `button-${size}` as const;
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      <Text
        variant={'button1'}
        color={
          variant === 'primary'
            ? 'primary'
            : variant.startsWith('inverted')
              ? 'primary'
              : 'inverse'
        }
        style={textStyle}
      >
        {loading ? 'Cargando...' : title}
      </Text>
      {icon && !loading && icon}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 120,
  },
  fullWidth: {
    width: '100%',
    minWidth: undefined,
  },
  disabled: {
    opacity: 0.5,
  },
});
