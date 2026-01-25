import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { useTheme } from '../ThemeProvider';

// Text variant types based on style guide
type TextVariant =
  | 'h0'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body1'
  | 'body2'
  | 'caption'
  | 'button1'
  | 'display-large'
  | 'display-medium'
  | 'display-small'
  | 'label-large'
  | 'label-medium'
  | 'label-small';

type TextColor =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'brand'
  | 'inverse'
  | 'error'
  | 'success'
  | 'warning';

interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: TextColor;
  children: React.ReactNode;
}

export default function Text({
  variant = 'body1',
  color = 'primary',
  children,
  style,
  ...props
}: TextProps) {
  const theme = useTheme();

  // Get typography style based on variant
  let typographyStyle = {};

  if (variant === 'h0' || variant === 'h1' || variant === 'h2' || variant === 'h3') {
    typographyStyle = theme.typography.heading[variant];
  } else if (variant === 'body1' || variant === 'body2') {
    typographyStyle = theme.typography.body[variant];
  } else if (variant === 'caption') {
    typographyStyle = theme.typography.caption.caption;
  } else if (variant === 'button1') {
    typographyStyle = theme.typography.button.button1;
  } else if (variant.startsWith('display-')) {
    const size = variant.split('-')[1] as 'large' | 'medium' | 'small';
    typographyStyle = theme.typography.display[size];
  } else if (variant.startsWith('label-')) {
    const size = variant.split('-')[1] as 'large' | 'medium' | 'small';
    typographyStyle = theme.typography.label[size];
  }

  // Get color style
  const colorStyle = theme.components.text[color];

  return (
    <RNText style={[colorStyle, typographyStyle, style]} {...props}>
      {children}
    </RNText>
  );
}
