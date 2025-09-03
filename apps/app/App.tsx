import React from 'react';
import { ThemeProvider } from './design-system';
import { RootNavigator } from './navigation';

export default function App() {
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}
