import React from "react";
import { Text as RNText, TextProps as RNTextProps } from "react-native";
import { useTheme } from "../ThemeProvider";

// Text variant types
type TextVariant =
  | "display-large"
  | "display-medium"
  | "display-small"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "body-large"
  | "body-medium"
  | "body-small"
  | "label-large"
  | "label-medium"
  | "label-small"
  | "caption-large"
  | "caption-medium"
  | "button-large"
  | "button-medium"
  | "button-small";

type TextColor =
  | "primary"
  | "secondary"
  | "muted"
  | "inverse"
  | "error"
  | "success"
  | "warning";

interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: TextColor;
  children: React.ReactNode;
}

export default function Text({
  variant = "body-medium",
  color = "primary",
  children,
  style,
  ...props
}: TextProps) {
  const theme = useTheme();

  // Get typography style based on variant
  let typographyStyle = {};

  if (variant.startsWith("display-")) {
    const size = variant.split("-")[1] as "large" | "medium" | "small";
    typographyStyle = theme.typography.display[size];
  } else if (variant.startsWith("h")) {
    typographyStyle =
      theme.typography.heading[
        variant as keyof typeof theme.typography.heading
      ];
  } else if (variant.startsWith("body-")) {
    const size = variant.split("-")[1] as "large" | "medium" | "small";
    typographyStyle = theme.typography.body[size];
  } else if (variant.startsWith("label-")) {
    const size = variant.split("-")[1] as "large" | "medium" | "small";
    typographyStyle = theme.typography.label[size];
  } else if (variant.startsWith("caption-")) {
    const size = variant.split("-")[1] as "large" | "medium";
    typographyStyle = theme.typography.caption[size];
  } else if (variant.startsWith("button-")) {
    const size = variant.split("-")[1] as "large" | "medium" | "small";
    typographyStyle = theme.typography.button[size];
  }

  // Get color style
  const colorStyle = theme.components.text[color];

  return (
    <RNText style={[colorStyle, typographyStyle, style]} {...props}>
      {children}
    </RNText>
  );
}
