import React, { createContext, useContext, ReactNode } from 'react';
import defaultTheme from './themes/default';

// Theme type
export type Theme = typeof defaultTheme;

// Theme context
const ThemeContext = createContext<Theme>(defaultTheme);

// Theme provider props
interface ThemeProviderProps {
  children: ReactNode;
  theme?: Theme;
}

// Theme provider component
export function ThemeProvider({
  children,
  theme = defaultTheme,
}: ThemeProviderProps) {
  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

// Hook to use theme
export function useTheme(): Theme {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('`useTheme` tiene que usarse dentro de un `ThemeProvider`');
  }
  return context;
}

// Higher-order component for theme consumption
export function withTheme<P extends object>(
  Component: React.ComponentType<P & { theme: Theme }>,
) {
  return function ThemedComponent(props: P) {
    const theme = useTheme();
    return <Component {...props} theme={theme} />;
  };
}

export default ThemeProvider;
